import { useEffect } from 'react';
import { MapPin, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useLocation } from '@/hooks/useLocation';
import { Location } from '@/types';

interface LocationVerificationProps {
  onLocationCaptured: (location: Location) => void;
  autoCapture?: boolean;
}

const LocationVerification = ({ 
  onLocationCaptured, 
  autoCapture = true 
}: LocationVerificationProps) => {
  const { location, isLoading, error, getCurrentLocation } = useLocation();

  useEffect(() => {
    if (autoCapture) {
      handleGetLocation();
    }
  }, [autoCapture]);

  useEffect(() => {
    if (location) {
      onLocationCaptured(location);
    }
  }, [location, onLocationCaptured]);

  const handleGetLocation = async () => {
    await getCurrentLocation();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-teal-500 p-6 text-white">
          <div className="flex items-center gap-3">
            <MapPin className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Location Verification</h2>
              <p className="text-green-50 text-sm">
                Verify your location to mark attendance
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 font-medium">Getting your location...</p>
              <p className="text-sm text-gray-500 mt-2">
                This may take a few seconds
              </p>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="text-center py-8">
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-medium mb-2">Location Access Failed</p>
              <p className="text-sm text-gray-600 mb-6">{error}</p>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-800 font-medium mb-2">
                  How to enable location:
                </p>
                <ul className="text-xs text-red-700 text-left space-y-1">
                  <li>1. Click the lock icon in your browser's address bar</li>
                  <li>2. Enable location permissions for this site</li>
                  <li>3. Refresh the page and try again</li>
                </ul>
              </div>

              <button
                onClick={handleGetLocation}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Success State */}
          {location && !isLoading && (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <p className="text-green-600 font-medium mb-2">
                ✓ Location Captured Successfully
              </p>
              
              <div className="bg-gray-50 rounded-lg p-6 mt-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">Latitude</p>
                    <p className="font-mono font-semibold text-gray-900">
                      {location.latitude.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Longitude</p>
                    <p className="font-mono font-semibold text-gray-900">
                      {location.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-4">
                Your location will be verified against the office geo-fence
              </p>
            </div>
          )}

          {/* Initial State */}
          {!location && !isLoading && !error && !autoCapture && (
            <div className="text-center py-8">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-2">
                Location Required
              </p>
              <p className="text-sm text-gray-500 mb-6">
                We need to verify your location to proceed
              </p>
              
              <button
                onClick={handleGetLocation}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2"
              >
                <MapPin className="w-5 h-5" />
                Get My Location
              </button>
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="bg-blue-50 border-t border-blue-100 p-4">
          <p className="text-xs text-blue-800">
            <strong>Privacy:</strong> Your location is only used to verify attendance 
            and is not shared with third parties.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LocationVerification;