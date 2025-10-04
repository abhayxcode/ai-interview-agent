import { User } from "../interfaces/Types";

// Validate signup
export const validateUserInput = (
  type: "email-signin" | "signup",
  user: Partial<User>
) => {
  if (type == "signup" && !user.name) {
    throw new Error("Missing required fields: Name.");
  }
  if (type == "signup" && !user.mobile) {
    throw new Error("Missing required fields: Mobile.");
  }
  if (!user.email) {
    throw new Error("Missing required fields: Email.");
  }
  if (!user.password) {
    throw new Error("Missing required fields: Password.");
  }
  return true;
};

// Validate Mobile signin
export const validateUserInputMobileSignin = (mobile: string, otp: string) => {
  if (!mobile) {
    throw new Error("Missing required fields: Mobile.");
  }
  if (!otp) {
    throw new Error("Missing required fields: Password.");
  }
  return true;
};
