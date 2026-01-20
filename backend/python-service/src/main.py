from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, validator
from typing import Optional, List
import logging
import os

from src.config.settings import settings
from src.services.aws_rekognition_service import AWSRekognitionService
from src.services.face_recognition_service import OpenCVFaceRecognitionService

# Configure logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Face Recognition Service",
    description="Face recognition microservice for employee attendance system",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(",") if hasattr(settings, 'CORS_ORIGINS') else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
aws_service = None
opencv_service = None

try:
    if settings.USE_AWS_REKOGNITION:
        aws_service = AWSRekognitionService()
        logger.info("AWS Rekognition service initialized")
    else:
        logger.info("AWS Rekognition disabled - using OpenCV")
    
    opencv_service = OpenCVFaceRecognitionService()
    logger.info("OpenCV face recognition service initialized")
except Exception as e:
    logger.error(f"Failed to initialize services: {e}")
    raise

# Pydantic models
class RegisterFaceRequest(BaseModel):
    employeeId: str = Field(..., min_length=1, description="Unique employee identifier")
    faceImage: str = Field(..., min_length=50, description="Base64 encoded face image")
    faceImageUrl: Optional[str] = Field(None, description="Optional image URL")
    
    @validator('employeeId')
    def validate_employee_id(cls, v):
        if not v.strip():
            raise ValueError("Employee ID cannot be empty")
        return v.strip()

class VerifyFaceRequest(BaseModel):
    employeeId: str = Field(..., min_length=1, description="Unique employee identifier")
    faceImage: str = Field(..., min_length=50, description="Base64 encoded face image")

class FaceResponse(BaseModel):
    success: bool
    message: str
    data: Optional[dict] = None

class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    error_code: Optional[str] = None

# Routes
@app.get("/")
async def root():
    return {
        "service": "Face Recognition Service",
        "version": "1.0.0",
        "status": "running",
        "using_aws": settings.USE_AWS_REKOGNITION,
        "mode": "AWS Rekognition" if settings.USE_AWS_REKOGNITION else "OpenCV"
    }

@app.get("/health", response_model=dict)
async def health_check():
    health_status = {
        "status": "healthy",
        "service": "face-recognition",
        "aws_rekognition": settings.USE_AWS_REKOGNITION,
        "opencv_available": opencv_service is not None,
        "aws_available": aws_service is not None
    }
    
    if not opencv_service:
        health_status["status"] = "degraded"
    
    return health_status

@app.post("/register-face", response_model=FaceResponse)
async def register_face(request: RegisterFaceRequest):
    """Register a new face for an employee"""
    try:
        logger.info(f"Registering face for employee: {request.employeeId}")
        
        # Validate base64 image
        if not request.faceImage.startswith("data:image") and "base64," not in request.faceImage and len(request.faceImage) < 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid base64 image format"
            )
        
        if settings.USE_AWS_REKOGNITION and aws_service:
            success, face_id, error = aws_service.register_face(
                request.employeeId, 
                request.faceImage
            )
        else:
            success, face_id, error = opencv_service.register_face(
                request.employeeId, 
                request.faceImage
            )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error or "Failed to register face"
            )
        
        return FaceResponse(
            success=True,
            message="Face registered successfully",
            data={
                "faceEncodingId": face_id,
                "employeeId": request.employeeId
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error registering face: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@app.post("/verify-face", response_model=FaceResponse)
async def verify_face(request: VerifyFaceRequest):
    """Verify a face against registered face"""
    try:
        logger.info(f"Verifying face for employee: {request.employeeId}")
        
        # Validate base64 image
        if not request.faceImage.startswith("data:image") and "base64," not in request.faceImage and len(request.faceImage) < 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid base64 image format"
            )
        
        tolerance = float(settings.FACE_MATCH_THRESHOLD)
        
        if settings.USE_AWS_REKOGNITION and aws_service:
            verified, confidence, error = aws_service.verify_face(
                request.employeeId, 
                request.faceImage
            )
        else:
            verified, confidence, error = opencv_service.verify_face(
                request.employeeId, 
                request.faceImage,
                tolerance=tolerance
            )
        
        if error and not verified:
            return FaceResponse(
                success=False,
                message=error,
                data={
                    "verified": False,
                    "confidence": 0.0,
                    "employeeId": request.employeeId
                }
            )
        
        return FaceResponse(
            success=verified,
            message="Face verified successfully" if verified else "Face verification failed",
            data={
                "verified": verified,
                "confidence": round(confidence, 4),
                "employeeId": request.employeeId
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying face: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@app.delete("/delete-face/{employee_id}", response_model=FaceResponse)
async def delete_face(employee_id: str):
    """Delete a registered face"""
    try:
        if not employee_id or not employee_id.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Employee ID is required"
            )
        
        logger.info(f"Deleting face for employee: {employee_id}")
        
        if settings.USE_AWS_REKOGNITION and aws_service:
            success, error = aws_service.delete_face(employee_id)
        else:
            success, error = opencv_service.delete_face(employee_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=error or "Face not found"
            )
        
        return FaceResponse(
            success=True,
            message="Face deleted successfully",
            data={"employeeId": employee_id}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting face: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@app.get("/registered-faces")
async def get_registered_faces():
    """Get list of all registered faces (OpenCV only)"""
    if settings.USE_AWS_REKOGNITION:
        return {
            "message": "This endpoint is only available when using OpenCV",
            "total": 0,
            "faces": []
        }
    
    try:
        faces = opencv_service.list_registered_faces()
        return {
            "total": len(faces),
            "faces": faces
        }
    except Exception as e:
        logger.error(f"Error listing registered faces: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve registered faces"
        )

@app.post("/batch-register")
async def batch_register_faces(requests: List[RegisterFaceRequest]):
    """Register multiple faces in batch"""
    results = []
    
    for request in requests:
        try:
            logger.info(f"Batch registering face for employee: {request.employeeId}")
            
            if settings.USE_AWS_REKOGNITION and aws_service:
                success, face_id, error = aws_service.register_face(
                    request.employeeId, 
                    request.faceImage
                )
            else:
                success, face_id, error = opencv_service.register_face(
                    request.employeeId, 
                    request.faceImage
                )
            
            results.append({
                "employeeId": request.employeeId,
                "success": success,
                "faceId": face_id,
                "error": error
            })
        except Exception as e:
            logger.error(f"Error in batch registration for {request.employeeId}: {e}")
            results.append({
                "employeeId": request.employeeId,
                "success": False,
                "faceId": None,
                "error": str(e)
            })
    
    successful = sum(1 for r in results if r["success"])
    return {
        "total": len(results),
        "successful": successful,
        "failed": len(results) - successful,
        "results": results
    }

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "message": "Internal server error",
            "error_code": "INTERNAL_ERROR"
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app", 
        host=settings.HOST, 
        port=settings.PORT, 
        reload=settings.DEBUG
    )