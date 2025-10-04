import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { clearOtpForMobile, getOtpForMobile } from "../config/Globals";

dotenv.config();

// Generate token
export const generateToken = (
  userId: string,
  userName: string,
  userEmail: string
): string => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  return jwt.sign(
    { userId, name: userName, email: userEmail },
    process.env.JWT_SECRET,
    {
      expiresIn: 6 * 60 * 60 * 1000,
    }
  );
};

// Generate a random 6-digit OTP for login
export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // Generates a random 6-digit OTP
};

// Compare the generated OTP while login
export const compareOtp = (mobile: string, inputOtp: string): boolean => {
  const storedOtp = getOtpForMobile(mobile);

  if (inputOtp === storedOtp) {
    clearOtpForMobile(mobile); // Clear OTP after successful verification
    return true;
  }
  return false;
};
