import boto3
import base64
from typing import Dict, Optional, Tuple
from src.config.settings import settings
import logging

logger = logging.getLogger(__name__)

class AWSRekognitionService:
    def __init__(self):
        self.client = boto3.client(
            'rekognition',
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        self.collection_id = settings.AWS_REKOGNITION_COLLECTION_ID
        self._ensure_collection_exists()
    
    def _ensure_collection_exists(self):
        """Create collection if it doesn't exist"""
        try:
            self.client.describe_collection(CollectionId=self.collection_id)
            logger.info(f"Collection {self.collection_id} already exists")
        except self.client.exceptions.ResourceNotFoundException:
            try:
                self.client.create_collection(CollectionId=self.collection_id)
                logger.info(f"Created collection: {self.collection_id}")
            except Exception as e:
                logger.error(f"Failed to create collection: {e}")
    
    def _decode_base64_image(self, base64_str: str) -> bytes:
        """Decode base64 image string to bytes"""
        if "base64," in base64_str:
            base64_str = base64_str.split("base64,")[1]
        return base64.b64decode(base64_str)
    
    def register_face(
        self, 
        employee_id: str, 
        face_image: str
    ) -> Tuple[bool, Optional[str], Optional[str]]:
        """
        Register a face in AWS Rekognition collection
        
        Args:
            employee_id: Unique employee identifier
            face_image: Base64 encoded image string
            
        Returns:
            Tuple of (success, face_id, error_message)
        """
        try:
            # Decode image
            image_bytes = self._decode_base64_image(face_image)
            
            # Index face in collection
            response = self.client.index_faces(
                CollectionId=self.collection_id,
                Image={'Bytes': image_bytes},
                ExternalImageId=employee_id,
                MaxFaces=1,
                QualityFilter="AUTO",
                DetectionAttributes=['ALL']
            )
            
            if not response['FaceRecords']:
                return False, None, "No face detected in the image"
            
            face_id = response['FaceRecords'][0]['Face']['FaceId']
            logger.info(f"Face registered for employee {employee_id}: {face_id}")
            
            return True, face_id, None
            
        except self.client.exceptions.InvalidParameterException as e:
            error_msg = f"Invalid image: {str(e)}"
            logger.error(error_msg)
            return False, None, error_msg
            
        except Exception as e:
            error_msg = f"Failed to register face: {str(e)}"
            logger.error(error_msg)
            return False, None, error_msg
    
    def verify_face(
        self, 
        employee_id: str, 
        face_image: str
    ) -> Tuple[bool, float, Optional[str]]:
        """
        Verify a face against registered face
        
        Args:
            employee_id: Employee identifier
            face_image: Base64 encoded image string
            
        Returns:
            Tuple of (verified, confidence, error_message)
        """
        try:
            # Decode image
            image_bytes = self._decode_base64_image(face_image)
            
            # Search for face in collection
            response = self.client.search_faces_by_image(
                CollectionId=self.collection_id,
                Image={'Bytes': image_bytes},
                MaxFaces=1,
                FaceMatchThreshold=settings.FACE_MATCH_THRESHOLD * 100
            )
            
            if not response['FaceMatches']:
                return False, 0.0, "No matching face found"
            
            # Check if matched face belongs to the employee
            match = response['FaceMatches'][0]
            matched_employee_id = match['Face'].get('ExternalImageId', '')
            similarity = match['Similarity']
            
            if matched_employee_id == employee_id:
                logger.info(f"Face verified for employee {employee_id} with {similarity}% confidence")
                return True, similarity / 100, None
            else:
                return False, 0.0, "Face does not match registered employee"
                
        except self.client.exceptions.InvalidParameterException as e:
            error_msg = f"Invalid image: {str(e)}"
            logger.error(error_msg)
            return False, 0.0, error_msg
            
        except Exception as e:
            error_msg = f"Failed to verify face: {str(e)}"
            logger.error(error_msg)
            return False, 0.0, error_msg
    
    def delete_face(self, employee_id: str) -> Tuple[bool, Optional[str]]:
        """
        Delete registered face from collection
        
        Args:
            employee_id: Employee identifier
            
        Returns:
            Tuple of (success, error_message)
        """
        try:
            # List faces with this external ID
            response = self.client.list_faces(
                CollectionId=self.collection_id,
                MaxResults=100
            )
            
            # Find face IDs for this employee
            face_ids = [
                face['FaceId'] 
                for face in response['Faces'] 
                if face.get('ExternalImageId') == employee_id
            ]
            
            if not face_ids:
                return False, "No registered face found for this employee"
            
            # Delete faces
            self.client.delete_faces(
                CollectionId=self.collection_id,
                FaceIds=face_ids
            )
            
            logger.info(f"Deleted {len(face_ids)} face(s) for employee {employee_id}")
            return True, None
            
        except Exception as e:
            error_msg = f"Failed to delete face: {str(e)}"
            logger.error(error_msg)
            return False, error_msg