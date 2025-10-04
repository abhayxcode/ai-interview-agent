import { generateOtp } from "../utils/AuthUtils";

// Global Map for Otps
const MobileOTP = new Map<string, string>();

// Set a generated OTP against a mobile number
export const setOtpForMobile = (mobile: string): string => {
  const otp = generateOtp();

  MobileOTP.set(mobile, otp);
  return otp; // Return the OTP to be sent to the user
};

// Get the generated OTP for a mobile number
export const getOtpForMobile = (mobile: string): string | null => {
  return MobileOTP.get(mobile) || null; // Return OTP if exists, otherwise null
};

// Clear mobile-OTP pair after verification or expiry
export const clearOtpForMobile = (mobile: string): void => {
  MobileOTP.delete(mobile); // Remove OTP for the given mobile number
};
