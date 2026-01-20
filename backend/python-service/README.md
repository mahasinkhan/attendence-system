# Face Recognition Service (Python)

## 🎯 Purpose

Microservice for face recognition using AWS Rekognition or OpenCV/dlib for employee verification.

## 🚀 Features

- Face registration with employee ID
- Face verification for attendance
- Support for AWS Rekognition (production)
- Support for OpenCV/dlib (development/offline)
- Base64 image processing
- RESTful API with FastAPI

## 📦 Tech Stack

- **Framework**: FastAPI
- **Face Recognition**: 
  - AWS Rekognition (Cloud)
  - OpenCV + dlib (Local)
- **Server**: Uvicorn

## 🛠️ Setup Instructions

### Prerequisites

- Python >= 3.8
- pip
- (Optional) AWS Account for Rekognition

### Installation

1. **Create Virtual Environment**
```bash
python -m venv venv

# Activate on Windows
venv\Scripts\activate

# Activate on Linux/Mac
source venv/bin/activate
```

2. **Install Dependencies**
```bash
pip install -r requirements.txt
```

**Note**: Installing `dlib` can be tricky. If you face issues:

**On Ubuntu/Debian:**
```bash
sudo apt-get install cmake
sudo apt-get install libopenblas-dev liblapack-dev
pip install dlib
```

**On Windows:**
- Download pre-built wheel from: https://github.com/z-mahmud22/Dlib_Windows_Python3.x
- Install: `pip install dlib-19.24.0-cp310-cp310-win_amd64.whl`

**On macOS:**
```bash
brew install cmake
pip install dlib
```

3. **Configure Environment**
```bash
cp .env.example .env
```

Edit `.env`:
- Set AWS credentials (if using AWS Rekognition)
- Set `USE_AWS_REKOGNITION=False` for local OpenCV mode

4. **Run Server**
```bash
# Development
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn src.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📚 API Documentation

### Base URL
```
http://localhost:8000
```

### Health Check
```http
GET /health
```

### Register Face
```http
POST /register-face
Content-Type: application/json

{
  "employeeId": "EMP001",
  "faceImage": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Face registered successfully",
  "data": {
    "faceEncodingId": "abc123...",
    "employeeId": "EMP001"
  }
}
```

### Verify Face
```http
POST /verify-face
Content-Type: application/json

{
  "employeeId": "EMP001",
  "faceImage": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Face verified successfully",
  "data": {
    "verified": true,
    "confidence": 0.9856,
    "employeeId": "EMP001"
  }
}
```

### Delete Face
```http
DELETE /delete-face/{employee_id}
```

### List Registered Faces (OpenCV only)
```http
GET /registered-faces
```

## 🔧 Configuration

### AWS Rekognition Mode
Set in `.env`:
```bash
USE_AWS_REKOGNITION=True
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REKOGNITION_COLLECTION_ID=employee-faces
```

### OpenCV Local Mode
Set in `.env`:
```bash
USE_AWS_REKOGNITION=False
```

Face encodings will be stored in `temp/face_encodings.pkl`

## 📊 Image Requirements

- **Format**: JPEG, PNG
- **Size**: Recommended 640x480 or higher
- **Face**: Clear, frontal view
- **Lighting**: Good lighting, no shadows
- **Expression**: Neutral expression preferred
- **One face per image**

## 🚨 Troubleshooting

### dlib Installation Issues
If `pip install dlib` fails:
1. Install CMake first
2. Install build tools for your OS
3. Try pre-compiled wheels (Windows)

### Face Not Detected
- Ensure good lighting
- Face should be clearly visible
- Image quality should be high
- Only one face in the image

### AWS Rekognition Errors
- Check AWS credentials
- Verify collection exists
- Check IAM permissions
- Ensure image format is correct

### Low Confidence Scores
- Adjust `FACE_MATCH_THRESHOLD` in `.env`
- Default is 0.6 (60%)
- Lower = stricter matching
- Higher = more lenient matching

## 📁 Project Structure

```
src/
├── config/
│   └── settings.py          # Configuration
├── services/
│   ├── aws_rekognition_service.py   # AWS service
│   └── face_recognition_service.py  # OpenCV service
└── main.py                  # FastAPI app
```

## 🔄 Switching Between Services

**Use AWS Rekognition (Production):**
```bash
USE_AWS_REKOGNITION=True
```

**Use OpenCV (Development/Offline):**
```bash
USE_AWS_REKOGNITION=False
```

## 🧪 Testing

```bash
# Test with curl
curl -X POST http://localhost:8000/register-face \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "EMP001",
    "faceImage": "base64_image_here"
  }'
```

## 📝 Notes

- **AWS Rekognition**: Costs money, but more accurate and scalable
- **OpenCV**: Free, works offline, good for development
- Face encodings are cached for performance
- Use HTTPS in production for security

## 📄 License

MIT