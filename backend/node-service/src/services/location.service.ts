import { Location } from '../types/common.types';
import { config } from '../config/env.config';

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param lat1 - Latitude of point 1
 * @param lon1 - Longitude of point 1
 * @param lat2 - Latitude of point 2
 * @param lon2 - Longitude of point 2
 * @returns Distance in meters
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c; // Distance in meters
  return distance;
};

/**
 * Verify if location is within office geo-fence
 * @param userLocation - User's current location
 * @returns Boolean indicating if location is valid
 */
export const verifyLocation = (userLocation: Location): boolean => {
  const officeLatitude = config.OFFICE_LATITUDE;
  const officeLongitude = config.OFFICE_LONGITUDE;
  const allowedRadius = config.OFFICE_RADIUS_METERS;

  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    officeLatitude,
    officeLongitude
  );

  return distance <= allowedRadius;
};

/**
 * Get distance from office
 * @param userLocation - User's current location
 * @returns Distance in meters
 */
export const getDistanceFromOffice = (userLocation: Location): number => {
  const officeLatitude = config.OFFICE_LATITUDE;
  const officeLongitude = config.OFFICE_LONGITUDE;

  return calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    officeLatitude,
    officeLongitude
  );
};

/**
 * Format distance for display
 * @param meters - Distance in meters
 * @returns Formatted distance string
 */
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  } else {
    return `${(meters / 1000).toFixed(2)}km`;
  }
};

/**
 * Get office location
 */
export const getOfficeLocation = (): Location => {
  return {
    latitude: config.OFFICE_LATITUDE,
    longitude: config.OFFICE_LONGITUDE,
  };
};

/**
 * Validate location coordinates
 */
export const isValidLocation = (location: Location): boolean => {
  const { latitude, longitude } = location;
  
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    isNaN(latitude) ||
    isNaN(longitude)
  ) {
    return false;
  }

  if (latitude < -90 || latitude > 90) {
    return false;
  }

  if (longitude < -180 || longitude > 180) {
    return false;
  }

  return true;
};