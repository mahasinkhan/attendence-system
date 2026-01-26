import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';

interface UseCameraReturn {
  webcamRef: React.RefObject<Webcam>;
  isCapturing: boolean;
  capturedImage: string | null;
  error: string | null;
  captureImage: () => string | null;
  resetCapture: () => void;
  setError: (error: string | null) => void;
}

export const useCamera = (): UseCameraReturn => {
  const webcamRef = useRef<Webcam>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const captureImage = useCallback(() => {
    setError(null);
    setIsCapturing(true);

    try {
      const imageSrc = webcamRef.current?.getScreenshot();

      if (!imageSrc) {
        setError('Failed to capture image. Please try again.');
        setIsCapturing(false);
        return null;
      }

      setCapturedImage(imageSrc);
      setIsCapturing(false);
      return imageSrc;
    } catch (err) {
      setError('Error capturing image. Please check camera permissions.');
      setIsCapturing(false);
      return null;
    }
  }, []);

  const resetCapture = useCallback(() => {
    setCapturedImage(null);
    setError(null);
  }, []);

  return {
    webcamRef,
    isCapturing,
    capturedImage,
    error,
    captureImage,
    resetCapture,
    setError,
  };
};