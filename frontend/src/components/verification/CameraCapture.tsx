import { useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RotateCcw, Check } from 'lucide-react';
import { useCamera } from '@/hooks/useCamera';

interface CameraCaptureProps {
  onCapture: (image: string) => void;
  onReset?: () => void;
}

const CameraCapture = ({ onCapture, onReset }: CameraCaptureProps) => {
  const { webcamRef, capturedImage, error, captureImage, resetCapture, setError } = useCamera();
  const [isCameraReady, setIsCameraReady] = useState(false);

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: 'user',
  };

  const handleCapture = () => {
    const image = captureImage();
    if (image) {
      onCapture(image);
    }
  };

  const handleReset = () => {
    resetCapture();
    if (onReset) {
      onReset();
    }
  };

  const handleUserMedia = () => {
    setIsCameraReady(true);
    setError(null);
  };

  const handleUserMediaError = (err: string | DOMException) => {
    console.error('Camera error:', err);
    setError('Failed to access camera. Please check permissions.');
    setIsCameraReady(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Camera Preview */}
        <div className="relative bg-gray-900 aspect-video">
          {!capturedImage ? (
            <>
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                onUserMedia={handleUserMedia}
                onUserMediaError={handleUserMediaError}
                className="w-full h-full object-cover"
              />
              
              {/* Camera overlay */}
              <div className="absolute inset-0 border-4 border-blue-500 opacity-20 pointer-events-none" />
              
              {/* Face guide overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-80 border-4 border-white rounded-full opacity-30" />
              </div>

              {/* Camera status */}
              {!isCameraReady && !error && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75">
                  <div className="text-center text-white">
                    <Camera className="w-12 h-12 mx-auto mb-2 animate-pulse" />
                    <p>Initializing camera...</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="relative w-full h-full">
              <img
                src={capturedImage}
                alt="Captured"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span className="text-sm font-medium">Captured</span>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Instructions */}
        <div className="p-6 bg-gray-50 border-t">
          {!capturedImage ? (
            <>
              <h3 className="font-semibold text-gray-900 mb-2">
                Face Verification Instructions
              </h3>
              <ul className="text-sm text-gray-600 space-y-1 mb-4">
                <li>• Position your face in the center of the frame</li>
                <li>• Ensure good lighting without shadows</li>
                <li>• Look directly at the camera</li>
                <li>• Remove sunglasses or face masks</li>
              </ul>
            </>
          ) : (
            <div className="text-center">
              <p className="text-green-600 font-medium mb-2">
                ✓ Image captured successfully
              </p>
              <p className="text-sm text-gray-600">
                Click "Retake" to capture a new photo or proceed to verification
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-6 bg-white border-t flex gap-3">
          {!capturedImage ? (
            <button
              onClick={handleCapture}
              disabled={!isCameraReady}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Camera className="w-5 h-5" />
              Capture Photo
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              <RotateCcw className="w-5 h-5" />
              Retake Photo
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraCapture;