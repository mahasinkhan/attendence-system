"""
Test API endpoints for Face Recognition Microservice
Tests all FastAPI routes and their responses
"""

import pytest
import base64
import tempfile
import os
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock

# Import the FastAPI app
from main import app

# Create test client
client = TestClient(app)


class TestRootEndpoint:
    """Test root endpoint"""
    
    def test_root_returns_200(self):
        """Test that root endpoint returns 200 status"""
        response = client.get("/")
        assert response.status_code == 200
    
    def test_root_response_structure(self):
        """Test that root response has required fields"""
        response = client.get("/")
        data = response.json()
        
        assert "service" in data
        assert "version" in data
        assert "status" in data
        assert "using_aws" in data
        assert data["status"] == "running"


class TestHealthCheckEndpoint:
    """Test health check endpoint"""
    
    def test_health_check_returns_200(self):
        """Test that health check returns 200 status"""
        response = client.get("/health")
        assert response.status_code == 200
    
    def test_health_check_response_structure(self):
        """Test that health check response has required fields"""
        response = client.get("/health")
        data = response.json()
        
        assert "status" in data
        assert "service" in data
        assert "aws_rekognition" in data
        assert "opencv_available" in data
        assert data["service"] == "face-recognition"
    
    def test_health_status_is_healthy(self):
        """Test that service reports as healthy"""
        response = client.get("/health")
        data = response.json()
        
        assert data["status"] in ["healthy", "degraded"]


class TestRegisterFaceEndpoint:
    """Test face registration endpoint"""
    
    @staticmethod
    def get_valid_base64_image():
        """Get a valid base64 encoded test image"""
        # Minimal valid JPEG (5x5 pixels)
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        return f"data:image/jpeg;base64,{jpeg_base64}"
    
    def test_register_face_missing_employee_id(self):
        """Test that endpoint rejects missing employee ID"""
        response = client.post(
            "/register-face",
            json={
                "faceImage": self.get_valid_base64_image()
            }
        )
        assert response.status_code == 422  # Validation error
    
    def test_register_face_missing_image(self):
        """Test that endpoint rejects missing image"""
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001"
            }
        )
        assert response.status_code == 422  # Validation error
    
    def test_register_face_invalid_image_format(self):
        """Test that endpoint rejects invalid base64 image"""
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001",
                "faceImage": "invalid_base64_image"
            }
        )
        assert response.status_code == 400
        data = response.json()
        assert "success" in data
        assert data["success"] is False
    
    def test_register_face_empty_employee_id(self):
        """Test that endpoint rejects empty employee ID"""
        response = client.post(
            "/register-face",
            json={
                "employeeId": "",
                "faceImage": self.get_valid_base64_image()
            }
        )
        assert response.status_code == 422  # Validation error
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_register_face_success(self, mock_register):
        """Test successful face registration"""
        mock_register.return_value = (True, "face_id_123", None)
        
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001",
                "faceImage": self.get_valid_base64_image()
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["message"] == "Face registered successfully"
        assert data["data"]["employeeId"] == "EMP001"
        assert data["data"]["faceEncodingId"] == "face_id_123"
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_register_face_no_face_detected(self, mock_register):
        """Test registration when no face is detected"""
        mock_register.return_value = (False, None, "No face detected in the image")
        
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001",
                "faceImage": self.get_valid_base64_image()
            }
        )
        
        assert response.status_code == 400
        data = response.json()
        assert data["success"] is False
        assert "No face detected" in data["detail"]


class TestVerifyFaceEndpoint:
    """Test face verification endpoint"""
    
    @staticmethod
    def get_valid_base64_image():
        """Get a valid base64 encoded test image"""
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        return f"data:image/jpeg;base64,{jpeg_base64}"
    
    def test_verify_face_missing_employee_id(self):
        """Test that endpoint rejects missing employee ID"""
        response = client.post(
            "/verify-face",
            json={
                "faceImage": self.get_valid_base64_image()
            }
        )
        assert response.status_code == 422
    
    def test_verify_face_missing_image(self):
        """Test that endpoint rejects missing image"""
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP001"
            }
        )
        assert response.status_code == 422
    
    def test_verify_face_invalid_image_format(self):
        """Test that endpoint rejects invalid base64 image"""
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP001",
                "faceImage": "invalid_base64_image"
            }
        )
        assert response.status_code == 400
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.verify_face')
    def test_verify_face_success(self, mock_verify):
        """Test successful face verification"""
        mock_verify.return_value = (True, 0.95, None)
        
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP001",
                "faceImage": self.get_valid_base64_image()
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["verified"] is True
        assert data["data"]["confidence"] == 0.95
        assert data["data"]["employeeId"] == "EMP001"
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.verify_face')
    def test_verify_face_not_matching(self, mock_verify):
        """Test verification when face doesn't match"""
        mock_verify.return_value = (False, 0.45, "Face does not match registered employee")
        
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP001",
                "faceImage": self.get_valid_base64_image()
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is False
        assert data["data"]["verified"] is False
        assert data["data"]["confidence"] == 0.45
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.verify_face')
    def test_verify_face_no_registered_face(self, mock_verify):
        """Test verification when no face is registered"""
        mock_verify.return_value = (False, 0.0, "No registered face found for this employee")
        
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP_UNKNOWN",
                "faceImage": self.get_valid_base64_image()
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is False


class TestDeleteFaceEndpoint:
    """Test face deletion endpoint"""
    
    def test_delete_face_missing_employee_id(self):
        """Test that endpoint requires employee ID"""
        response = client.delete("/delete-face/")
        assert response.status_code == 404  # Not found - no ID provided
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.delete_face')
    def test_delete_face_success(self, mock_delete):
        """Test successful face deletion"""
        mock_delete.return_value = (True, None)
        
        response = client.delete("/delete-face/EMP001")
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["message"] == "Face deleted successfully"
        assert data["data"]["employeeId"] == "EMP001"
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.delete_face')
    def test_delete_face_not_found(self, mock_delete):
        """Test deletion when face not found"""
        mock_delete.return_value = (False, "No registered face found for this employee")
        
        response = client.delete("/delete-face/EMP_UNKNOWN")
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False


class TestBatchRegisterEndpoint:
    """Test batch face registration endpoint"""
    
    @staticmethod
    def get_valid_base64_image():
        """Get a valid base64 encoded test image"""
        jpeg_base64 = base64.b64encode(
            base64.b64decode(
                "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABmA/9k="
            )
        ).decode()
        return f"data:image/jpeg;base64,{jpeg_base64}"
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_batch_register_success(self, mock_register):
        """Test successful batch registration"""
        mock_register.side_effect = [
            (True, "face_id_1", None),
            (True, "face_id_2", None),
            (True, "face_id_3", None),
        ]
        
        response = client.post(
            "/batch-register",
            json=[
                {"employeeId": "EMP001", "faceImage": self.get_valid_base64_image()},
                {"employeeId": "EMP002", "faceImage": self.get_valid_base64_image()},
                {"employeeId": "EMP003", "faceImage": self.get_valid_base64_image()},
            ]
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 3
        assert data["successful"] == 3
        assert data["failed"] == 0
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_batch_register_partial_failure(self, mock_register):
        """Test batch registration with partial failures"""
        mock_register.side_effect = [
            (True, "face_id_1", None),
            (False, None, "No face detected in the image"),
            (True, "face_id_3", None),
        ]
        
        response = client.post(
            "/batch-register",
            json=[
                {"employeeId": "EMP001", "faceImage": self.get_valid_base64_image()},
                {"employeeId": "EMP002", "faceImage": self.get_valid_base64_image()},
                {"employeeId": "EMP003", "faceImage": self.get_valid_base64_image()},
            ]
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 3
        assert data["successful"] == 2
        assert data["failed"] == 1


class TestListRegisteredFacesEndpoint:
    """Test list registered faces endpoint"""
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.list_registered_faces')
    def test_list_registered_faces(self, mock_list):
        """Test listing registered faces"""
        mock_list.return_value = ["EMP001", "EMP002", "EMP003"]
        
        response = client.get("/registered-faces")
        
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 3
        assert "faces" in data
        assert len(data["faces"]) == 3
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.list_registered_faces')
    def test_list_registered_faces_empty(self, mock_list):
        """Test listing when no faces are registered"""
        mock_list.return_value = []
        
        response = client.get("/registered-faces")
        
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert data["faces"] == []


class TestErrorHandling:
    """Test error handling and edge cases"""
    
    def test_invalid_endpoint_returns_404(self):
        """Test that invalid endpoints return 404"""
        response = client.get("/invalid-endpoint")
        assert response.status_code == 404
    
    def test_invalid_method_returns_405(self):
        """Test that invalid HTTP methods return 405"""
        response = client.post("/health")  # GET endpoint
        assert response.status_code == 405
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_service_exception_returns_500(self, mock_register):
        """Test that service exceptions return 500"""
        mock_register.side_effect = Exception("Unexpected error")
        
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001",
                "faceImage": "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            }
        )
        
        assert response.status_code == 500
    
    def test_request_timeout_handling(self):
        """Test handling of slow requests"""
        # This is a placeholder for timeout testing
        # Actual timeout testing requires more complex setup
        pass


class TestResponseModels:
    """Test response model validation"""
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.register_face')
    def test_register_response_model(self, mock_register):
        """Test that register response matches model"""
        mock_register.return_value = (True, "face_id_123", None)
        
        response = client.post(
            "/register-face",
            json={
                "employeeId": "EMP001",
                "faceImage": "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            }
        )
        
        data = response.json()
        assert "success" in data
        assert "message" in data
        assert isinstance(data["success"], bool)
        assert isinstance(data["message"], str)
    
    @patch('src.services.face_recognition_service.OpenCVFaceRecognitionService.verify_face')
    def test_verify_response_model(self, mock_verify):
        """Test that verify response matches model"""
        mock_verify.return_value = (True, 0.95, None)
        
        response = client.post(
            "/verify-face",
            json={
                "employeeId": "EMP001",
                "faceImage": "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            }
        )
        
        data = response.json()
        assert "success" in data
        assert "message" in data
        assert "data" in data
        assert "verified" in data["data"]
        assert "confidence" in data["data"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])