import face_recognition
import numpy as np
import base64
import cv2
from typing import Dict, Optional, Tuple, List
import pickle
import os
import logging

logger = logging.getLogger(__name__)

class OpenCVFaceRecognitionService:
    def __init__(self, storage_path: str = "temp/face_encodings.pkl"):
        self.storage_path = storage_path
        self.face_encodings_db: Dict[str, np.ndarray] = {}
        self._load_encodings()
    
    def _load_encodings(self):
        """Load saved face encodings from file"""
        if os.path.exists(self.storage_path):
            try:
                with open(self.storage_path, 'rb') as f:
                    self.face_encodings_db = pickle.load(f)
                logger.info(f"Loaded {len(self.face_encodings_db)} face encodings")
            except Exception as e:
                logger.error(f"Failed to load encodings: {e}")
                self.face_encodings_db = {}
        else:
            # Create directory if it doesn't exist
            os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
    
    def _save_encodings(self):
        """Save face encodings to file"""
        try:
            with open(self.storage_path, 'wb') as f:
                pickle.dump(self.face_encodings_db, f)
            logger.info(f"Saved {len(self.face_encodings_db)} face encodings")
        except Exception as e:
            logger.error(f"Failed to save encodings: {e}")
    
    def _decode_base64_image(self, base64_str: str) -> np.ndarray:
        """Decode base64 image to numpy array"""
        if "base64," in base64_str:
            base64_str = base64_str.split("base64,")[1]
        
        img_data = base64.b64decode(base64_str)
        nparr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Convert BGR to RGB (face_recognition uses RGB)
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        return img_rgb
    
    def register_face(
        self, 
        employee_id: str, 
        face_image: str
    ) -> Tuple[bool, Optional[str], Optional[str]]:
        """
        Register a face using OpenCV/dlib
        
        Args:
            employee_id: Unique employee identifier
            face_image: Base64 encoded image string
            
        Returns:
            Tuple of (success, encoding_id, error_message)
        """
        try:
            # Decode image
            img = self._decode_base64_image(face_image)
            
            # Find face locations
            face_locations = face_recognition.face_locations(img)
            
            if not face_locations:
                return False, None, "No face detected in the image"
            
            if len(face_locations) > 1:
                return False, None, "Multiple faces detected. Please ensure only one face is visible"
            
            # Get face encoding
            face_encodings = face_recognition.face_encodings(img, face_locations)
            
            if not face_encodings:
                return False, None, "Could not encode face"
            
            # Store encoding
            self.face_encodings_db[employee_id] = face_encodings[0]
            self._save_encodings()
            
            logger.info(f"Face registered for employee {employee_id}")
            return True, employee_id, None
            
        except Exception as e:
            error_msg = f"Failed to register face: {str(e)}"
            logger.error(error_msg)
            return False, None, error_msg
    
    def verify_face(
        self, 
        employee_id: str, 
        face_image: str,
        tolerance: float = 0.6
    ) -> Tuple[bool, float, Optional[str]]:
        """
        Verify a face against registered face
        
        Args:
            employee_id: Employee identifier
            face_image: Base64 encoded image string
            tolerance: Face matching tolerance (lower is more strict)
            
        Returns:
            Tuple of (verified, confidence, error_message)
        """
        try:
            # Check if employee has registered face
            if employee_id not in self.face_encodings_db:
                return False, 0.0, "No registered face found for this employee"
            
            # Decode image
            img = self._decode_base64_image(face_image)
            
            # Find face locations
            face_locations = face_recognition.face_locations(img)
            
            if not face_locations:
                return False, 0.0, "No face detected in the image"
            
            # Get face encoding
            face_encodings = face_recognition.face_encodings(img, face_locations)
            
            if not face_encodings:
                return False, 0.0, "Could not encode face"
            
            # Compare with stored encoding
            registered_encoding = self.face_encodings_db[employee_id]
            matches = face_recognition.compare_faces(
                [registered_encoding], 
                face_encodings[0], 
                tolerance=tolerance
            )
            
            # Calculate face distance (lower is better match)
            face_distance = face_recognition.face_distance(
                [registered_encoding], 
                face_encodings[0]
            )[0]
            
            # Convert distance to confidence (0-1 scale)
            confidence = 1 - face_distance
            
            if matches[0]:
                logger.info(f"Face verified for employee {employee_id} with {confidence:.2%} confidence")
                return True, confidence, None
            else:
                return False, confidence, "Face does not match registered employee"
                
        except Exception as e:
            error_msg = f"Failed to verify face: {str(e)}"
            logger.error(error_msg)
            return False, 0.0, error_msg
    
    def delete_face(self, employee_id: str) -> Tuple[bool, Optional[str]]:
        """
        Delete registered face
        
        Args:
            employee_id: Employee identifier
            
        Returns:
            Tuple of (success, error_message)
        """
        try:
            if employee_id in self.face_encodings_db:
                del self.face_encodings_db[employee_id]
                self._save_encodings()
                logger.info(f"Deleted face for employee {employee_id}")
                return True, None
            else:
                return False, "No registered face found for this employee"
                
        except Exception as e:
            error_msg = f"Failed to delete face: {str(e)}"
            logger.error(error_msg)
            return False, error_msg
    
    def list_registered_faces(self) -> List[str]:
        """Get list of all registered employee IDs"""
        return list(self.face_encodings_db.keys())