import * as plivo from "plivo";
import dotenv from "dotenv";
import { setOtpForMobile } from "../../config/Globals";
dotenv.config();

// Initialize Plivo client
const plivoClient = new plivo.Client(
  process.env.PLIVO_AUTH_ID,
  process.env.PLIVO_AUTH_TOKEN
);

/**
 * Sends an OTP for 2FA
 * @param {string} mobileNumber  - The customer's phone number.
 */
export const sendVerificationOTP = async (mobileNumber: string) => {
  // Generate and Set OTP
  const otp = setOtpForMobile(mobileNumber);

  // Argeuments
  const src = process.env.PLIVO_INDIAN_NUMBER;
  const dst = mobileNumber; // destination number
  const text = `Your MockGPT verification code is ${otp}`;

  // Send OTP
  const response = await plivoClient.messages.create(src, dst, text);

  return response;
};
