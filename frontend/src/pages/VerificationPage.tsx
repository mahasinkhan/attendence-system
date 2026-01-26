import { useState } from 'react';
import { useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { CheckCircle2, Loader2 } from 'lucide-react';
import CameraCapture from '@/components/verification/CameraCapture';
import LocationVerification from '@/components/verification/LocationVerification';
import { attendanceApi } from '@/api/attendance.api';
import { Location } from '@/types';

type VerificationStep = 'camera' | 'location' | 'processing';

const VerificationPage = () => {
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();
  const state = routerLocation.state as { employeeId: string; action: 'login' | 'logout' };

  const [step, setStep] = useState<VerificationStep>('camera');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageCapture = (image: string) => {
    setCapturedImage(image);
    setStep('location');
  };

  const handleLocationCaptured = (loc: Location) => {
    setLocation(loc);
  };

  const handleResetImage = () => {
    setCapturedImage(null);
    setStep('camera');
  };

  const handleSubmit = async () => {
    if (!capturedImage || !location) {
      toast.error('Please complete all verification steps');
      return;
    }

    setIsProcessing(true);
    setStep('processing');

    try {
      if (state?.action === 'logout') {
        await attendanceApi.markLogout(state.employeeId);
        toast.success('Logout marked successfully!');
      } else {
        await attendanceApi.markLogin(state?.employeeId, capturedImage, location);
        toast.success('Login marked successfully!');
      }

      navigate('/employee/dashboard');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Verification failed';
      toast.error(errorMessage);
      setIsProcessing(false);
      setStep('camera');
      setCapturedImage(null);
      setLocation(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {state?.action === 'logout' ? 'Logout' : 'Login'} Verification
          </h1>
          <p className="text-gray-600">
            Complete face and location verification to mark attendance
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {/* Step 1: Camera */}
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  capturedImage
                    ? 'bg-green-500 text-white'
                    : step === 'camera'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {capturedImage ? <CheckCircle2 className="w-6 h-6" /> : '1'}
              </div>
              <span className="ml-2 text-sm font-medium">Face</span>
            </div>

            <div className="w-16 h-1 bg-gray-300" />

            {/* Step 2: Location */}
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  location
                    ? 'bg-green-500 text-white'
                    : step === 'location'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {location ? <CheckCircle2 className="w-6 h-6" /> : '2'}
              </div>
              <span className="ml-2 text-sm font-medium">Location</span>
            </div>

            <div className="w-16 h-1 bg-gray-300" />

            {/* Step 3: Processing */}
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step === 'processing'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                3
              </div>
              <span className="ml-2 text-sm font-medium">Verify</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="animate-fade-in">
          {step === 'camera' && (
            <CameraCapture onCapture={handleImageCapture} onReset={handleResetImage} />
          )}

          {step === 'location' && (
            <div className="space-y-6">
              <LocationVerification onLocationCaptured={handleLocationCaptured} />
              
              {location && (
                <div className="flex justify-center gap-4">
                  <button
                    onClick={handleResetImage}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Back to Camera
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isProcessing}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    Complete Verification
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 'processing' && (
            <div className="bg-white rounded-2xl shadow-lg p-12">
              <div className="text-center">
                <Loader2 className="w-16 h-16 animate-spin text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Verifying...
                </h3>
                <p className="text-gray-600">
                  Please wait while we verify your face and location
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerificationPage;