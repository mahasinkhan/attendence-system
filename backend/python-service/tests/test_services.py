"""
Unit tests for face recognition services
Tests OpenCV face recognition service and AWS Rekognition service
"""

import pytest
import base64
import tempfile
import os
import shutil
import numpy as np
from unittest.mock import patch, MagicMock, call

# Test OpenCV Service
class TestOpenCVFaceRecognitionService:
    """Test OpenCV face recognition service"""
    
    @pytest.fixture
    def temp_storage(self):
        """Create temporary storage for test"""
        temp_dir = tempfile.mkdtemp()
        yield os.path.join(temp_dir, "test_encodings.pkl")
        # Cleanup
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)
    
    @pytest.fixture
    def service(self, temp_storage):
        """Create OpenCV service instance with temporary storage"""
        from src.services.face_recognition_service import OpenCVFaceRecognitionService
        return OpenCVFaceRecognitionService(storage_path=temp_storage)
    
    @staticmethod
    def get_valid_base64_image():
        """Get a valid base64 encoded test image"""
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        return f"data:image/jpeg;base64,{jpeg_base64}"
    
    def test_service_initialization(self, service):
        """Test that service initializes properly"""
        assert service is not None
        assert hasattr(service, 'register_face')
        assert hasattr(service, 'verify_face')
        assert hasattr(service, 'delete_face')
        assert hasattr(service, 'list_registered_faces')
    
    def test_encodings_storage_path_created(self, temp_storage):
        """Test that storage directory is created"""
        from src.services.face_recognition_service import OpenCVFaceRecognitionService
        service = OpenCVFaceRecognitionService(storage_path=temp_storage)
        
        assert os.path.exists(os.path.dirname(temp_storage))
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_register_face_no_face_detected(self, mock_encodings, mock_locations, service):
        """Test registration when no face is detected"""
        mock_locations.return_value = []
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is False
        assert face_id is None
        assert error is not None
        assert "No face detected" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_register_face_multiple_faces_detected(self, mock_encodings, mock_locations, service):
        """Test registration when multiple faces are detected"""
        mock_locations.return_value = [(10, 100, 100, 50), (120, 200, 200, 150)]
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is False
        assert face_id is None
        assert error is not None
        assert "Multiple faces" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_register_face_success(self, mock_encodings, mock_locations, service):
        """Test successful face registration"""
        mock_locations.return_value = [(10, 100, 100, 50)]
        mock_face_encoding = np.random.rand(128)
        mock_encodings.return_value = [mock_face_encoding]
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is True
        assert face_id == "EMP001"
        assert error is None
        assert "EMP001" in service.face_encodings_db
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_register_face_no_encoding_found(self, mock_encodings, mock_locations, service):
        """Test registration when no face encoding is found"""
        mock_locations.return_value = [(10, 100, 100, 50)]
        mock_encodings.return_value = []
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is False
        assert face_id is None
        assert error is not None
        assert "Could not encode face" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_verify_face_no_face_detected(self, mock_encodings, mock_locations, service):
        """Test verification when no face is detected"""
        # First register a face
        mock_face_encoding = np.random.rand(128)
        service.face_encodings_db["EMP001"] = mock_face_encoding
        
        # Reset mocks for verify
        mock_locations.return_value = []
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert verified is False
        assert confidence == 0.0
        assert error is not None
        assert "No face detected" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    @patch('src.services.face_recognition_service.face_recognition.compare_faces')
    @patch('src.services.face_recognition_service.face_recognition.face_distance')
    def test_verify_face_no_registered_face(self, mock_distance, mock_compare, mock_encodings, 
                                           mock_locations, service):
        """Test verification when no face is registered"""
        mock_locations.return_value = [(10, 100, 100, 50)]
        mock_face_encoding = np.random.rand(128)
        mock_encodings.return_value = [mock_face_encoding]
        
        verified, confidence, error = service.verify_face(
            "EMP_UNKNOWN",
            self.get_valid_base64_image()
        )
        
        assert verified is False
        assert confidence == 0.0
        assert error is not None
        assert "No registered face" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    @patch('src.services.face_recognition_service.face_recognition.compare_faces')
    @patch('src.services.face_recognition_service.face_recognition.face_distance')
    def test_verify_face_success(self, mock_distance, mock_compare, mock_encodings, 
                                mock_locations, service):
        """Test successful face verification"""
        # Register a face first
        registered_encoding = np.random.rand(128)
        service.face_encodings_db["EMP001"] = registered_encoding
        
        # Setup verify response
        mock_locations.return_value = [(10, 100, 100, 50)]
        test_encoding = np.random.rand(128)
        mock_encodings.return_value = [test_encoding]
        mock_compare.return_value = [True]
        mock_distance.return_value = np.array([0.1])  # Good match
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image(),
            tolerance=0.6
        )
        
        assert verified is True
        assert error is None
        assert confidence > 0.8  # 1 - 0.1 distance
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    @patch('src.services.face_recognition_service.face_recognition.compare_faces')
    @patch('src.services.face_recognition_service.face_recognition.face_distance')
    def test_verify_face_not_matching(self, mock_distance, mock_compare, mock_encodings, 
                                     mock_locations, service):
        """Test verification when faces don't match"""
        # Register a face first
        registered_encoding = np.random.rand(128)
        service.face_encodings_db["EMP001"] = registered_encoding
        
        # Setup verify response
        mock_locations.return_value = [(10, 100, 100, 50)]
        test_encoding = np.random.rand(128)
        mock_encodings.return_value = [test_encoding]
        mock_compare.return_value = [False]
        mock_distance.return_value = np.array([0.8])  # Poor match
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image(),
            tolerance=0.6
        )
        
        assert verified is False
        assert error is not None
        assert "does not match" in error
        assert confidence < 0.3  # 1 - 0.8 distance
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_delete_face_success(self, mock_encodings, mock_locations, service):
        """Test successful face deletion"""
        # Register a face first
        registered_encoding = np.random.rand(128)
        service.face_encodings_db["EMP001"] = registered_encoding
        
        assert "EMP001" in service.face_encodings_db
        
        # Delete face
        success, error = service.delete_face("EMP001")
        
        assert success is True
        assert error is None
        assert "EMP001" not in service.face_encodings_db
    
    def test_delete_face_not_found(self, service):
        """Test deletion when face not found"""
        success, error = service.delete_face("EMP_UNKNOWN")
        
        assert success is False
        assert error is not None
        assert "No registered face" in error
    
    @patch('src.services.face_recognition_service.face_recognition.face_locations')
    @patch('src.services.face_recognition_service.face_recognition.face_encodings')
    def test_list_registered_faces(self, mock_encodings, mock_locations, service):
        """Test listing registered faces"""
        # Register multiple faces
        for i in range(3):
            registered_encoding = np.random.rand(128)
            service.face_encodings_db[f"EMP00{i}"] = registered_encoding
        
        faces = service.list_registered_faces()
        
        assert len(faces) == 3
        assert "EMP000" in faces
        assert "EMP001" in faces
        assert "EMP002" in faces
    
    def test_list_registered_faces_empty(self, service):
        """Test listing when no faces are registered"""
        faces = service.list_registered_faces()
        
        assert len(faces) == 0
    
    def test_decode_base64_image_with_data_uri(self, service):
        """Test decoding base64 image with data URI prefix"""
        base64_img = self.get_valid_base64_image()
        
        result = service._decode_base64_image(base64_img)
        
        assert result is not None
        assert isinstance(result, np.ndarray)
    
    def test_decode_base64_image_without_prefix(self, service):
        """Test decoding base64 image without prefix"""
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        
        result = service._decode_base64_image(jpeg_base64)
        
        assert result is not None
        assert isinstance(result, np.ndarray)


# Test AWS Rekognition Service
class TestAWSRekognitionService:
    """Test AWS Rekognition service"""
    
    @pytest.fixture
    def mock_boto3(self):
        """Mock boto3 client"""
        with patch('src.services.aws_rekognition_service.boto3') as mock:
            yield mock
    
    @pytest.fixture
    def service(self, mock_boto3):
        """Create AWS service instance with mocked client"""
        with patch('src.services.aws_rekognition_service.settings') as mock_settings:
            mock_settings.AWS_REGION = "us-east-1"
            mock_settings.AWS_ACCESS_KEY_ID = "test_key"
            mock_settings.AWS_SECRET_ACCESS_KEY = "test_secret"
            mock_settings.AWS_REKOGNITION_COLLECTION_ID = "test-collection"
            mock_settings.FACE_MATCH_THRESHOLD = 0.6
            
            mock_client = MagicMock()
            mock_boto3.client.return_value = mock_client
            
            from src.services.aws_rekognition_service import AWSRekognitionService
            return AWSRekognitionService()
    
    @staticmethod
    def get_valid_base64_image():
        """Get a valid base64 encoded test image"""
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        return f"data:image/jpeg;base64,{jpeg_base64}"
    
    def test_service_initialization(self, service):
        """Test that AWS service initializes properly"""
        assert service is not None
        assert hasattr(service, 'register_face')
        assert hasattr(service, 'verify_face')
        assert hasattr(service, 'delete_face')
        assert service.collection_id == "test-collection"
    
    def test_register_face_no_face_detected(self, service):
        """Test registration when no face is detected"""
        service.client.index_faces.return_value = {
            'FaceRecords': []
        }
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is False
        assert face_id is None
        assert error is not None
        assert "No face detected" in error
    
    def test_register_face_success(self, service):
        """Test successful face registration"""
        service.client.index_faces.return_value = {
            'FaceRecords': [
                {
                    'Face': {
                        'FaceId': 'test_face_id_123'
                    }
                }
            ]
        }
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is True
        assert face_id == "test_face_id_123"
        assert error is None
    
    def test_register_face_invalid_image(self, service):
        """Test registration with invalid image"""
        exception = service.client.exceptions.InvalidParameterException()
        service.client.index_faces.side_effect = exception
        
        success, face_id, error = service.register_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert success is False
        assert face_id is None
        assert error is not None
    
    def test_verify_face_no_matching_face(self, service):
        """Test verification when no face matches"""
        service.client.search_faces_by_image.return_value = {
            'FaceMatches': []
        }
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert verified is False
        assert confidence == 0.0
        assert error is not None
        assert "No matching face found" in error
    
    def test_verify_face_success(self, service):
        """Test successful face verification"""
        service.client.search_faces_by_image.return_value = {
            'FaceMatches': [
                {
                    'Face': {
                        'ExternalImageId': 'EMP001'
                    },
                    'Similarity': 95.5
                }
            ]
        }
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert verified is True
        assert error is None
        assert confidence == pytest.approx(0.955, rel=0.01)
    
    def test_verify_face_wrong_employee(self, service):
        """Test verification when matched face is different employee"""
        service.client.search_faces_by_image.return_value = {
            'FaceMatches': [
                {
                    'Face': {
                        'ExternalImageId': 'EMP002'  # Different employee
                    },
                    'Similarity': 95.5
                }
            ]
        }
        
        verified, confidence, error = service.verify_face(
            "EMP001",
            self.get_valid_base64_image()
        )
        
        assert verified is False
        assert error is not None
        assert "does not match" in error
    
    def test_delete_face_success(self, service):
        """Test successful face deletion"""
        service.client.list_faces.return_value = {
            'Faces': [
                {
                    'FaceId': 'face_id_1',
                    'ExternalImageId': 'EMP001'
                },
                {
                    'FaceId': 'face_id_2',
                    'ExternalImageId': 'EMP002'
                }
            ]
        }
        
        success, error = service.delete_face("EMP001")
        
        assert success is True
        assert error is None
        service.client.delete_faces.assert_called_once()
    
    def test_delete_face_not_found(self, service):
        """Test deletion when face not found"""
        service.client.list_faces.return_value = {
            'Faces': []
        }
        
        success, error = service.delete_face("EMP_UNKNOWN")
        
        assert success is False
        assert error is not None
        assert "No registered face" in error
    
    def test_decode_base64_image(self, service):
        """Test base64 image decoding"""
        base64_img = self.get_valid_base64_image()
        
        result = service._decode_base64_image(base64_img)
        
        assert isinstance(result, bytes)
        assert len(result) > 0


class TestServiceComparison:
    """Compare OpenCV and AWS services"""
    
    def test_opencv_service_has_list_method(self):
        """Test that OpenCV service has list_registered_faces"""
        from src.services.face_recognition_service import OpenCVFaceRecognitionService
        service = OpenCVFaceRecognitionService()
        
        assert hasattr(service, 'list_registered_faces')
    
    @patch('src.services.aws_rekognition_service.boto3')
    def test_aws_service_no_list_method(self, mock_boto3):
        """Test that AWS service doesn't have list_registered_faces"""
        with patch('src.services.aws_rekognition_service.settings'):
            mock_client = MagicMock()
            mock_boto3.client.return_value = mock_client
            
            from src.services.aws_rekognition_service import AWSRekognitionService
            service = AWSRekognitionService()
            
            assert not hasattr(service, 'list_registered_faces')
    
    def test_both_services_have_core_methods(self):
        """Test that both services implement core methods"""
        from src.services.face_recognition_service import OpenCVFaceRecognitionService
        
        opencv_service = OpenCVFaceRecognitionService()
        
        core_methods = ['register_face', 'verify_face', 'delete_face']
        
        for method in core_methods:
            assert hasattr(opencv_service, method), f"OpenCV missing {method}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])