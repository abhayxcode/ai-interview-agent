import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import {
  validateUserInput,
  validateUserInputMobileSignin,
} from "../utils/Validation";
import { CustomRequest, User } from "../interfaces/Types";
import { createUser, findUserByEmailOrMobile } from "../db/User.Dynamo";
import { compareOtp, generateToken } from "../utils/AuthUtils";
import { sendVerificationOTP } from "../services/Otp/Plivo2FA";
dotenv.config();

// SignUp Handler
export const signup = async (req: Request, res: Response) => {
  const { email, password, name, mobile } = req.body;

  try {
    // Validate user inputs
    validateUserInput("signup", { email, password, name, mobile });

    // Check if user with email already exists
    const existingUserEmail = await findUserByEmailOrMobile("email", email);
    const existingUserMobile = await findUserByEmailOrMobile("mobile", mobile);

    if (existingUserEmail) {
      res.status(409).json({ message: "User with email Already Exists" });
      return;
    }
    if (existingUserMobile) {
      res
        .status(409)
        .json({ message: "User with mobile number Already Exists" });
      return;
    }

    //  Create a new user
    const hashedPassword = await bcrypt.hash(password, 10);

    const user: User = {
      userId: uuidv4(),
      name,
      email,
      mobile,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await createUser(user);

    // Send Verification OTP
    sendVerificationOTP(mobile);

    res.status(200).json({ message: "User registered Successfully" });
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("Error during signup: ", err.message);
      res.status(500).json({ message: err.message });
    } else {
      console.error("Unexpected error during signup: ", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
};

// Verify Mobile on Signup
export const authenticateOnSignup = (req: Request, res: Response) => {
  try {
    const { mobile, otp } = req.body;

    // Compare Mobile OTP
    const isMobileOtpValid = compareOtp(mobile, otp);

    if (!isMobileOtpValid) {
      res.status(400).json({ message: "OTP Doesn't Match" });
      return;
    }

    res.status(200).json({ message: "Verification success" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

// SignIn Handler
export const signin = async (req: Request, res: Response) => {
  const { type, email_mobile, password_otp } = req.body;

  try {
    // Validate user inputs
    if (type == "email") {
      validateUserInput("email-signin", {
        email: email_mobile,
        password: password_otp,
      });
    } else {
      validateUserInputMobileSignin(email_mobile, password_otp);
    }

    let existingUser;

    // Email and password login
    if (type == "email") {
      // Find user by email
      existingUser = await findUserByEmailOrMobile("email", email_mobile);

      if (!existingUser) {
        res.status(404).json({ message: "Invalid credentials" });
        return;
      }

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(
        password_otp,
        existingUser.password
      );

      if (!isPasswordValid) {
        res.status(404).json({ message: "Invalid credentials" });
        return;
      }
    }
    // Mobile and Otp login
    else {
      // Find user by email
      existingUser = await findUserByEmailOrMobile("mobile", email_mobile);

      if (!existingUser) {
        res.status(404).json({ message: "Invalid credentials" });
        return;
      }

      // Compare otps
      const isOtpValid = compareOtp(email_mobile, password_otp);

      if (!isOtpValid) {
        res.status(404).json({ message: "Wrong OTP" });
        return;
      }
    }

    // Generate JWT token and set in cookies
    const token = generateToken(
      existingUser.userId,
      existingUser.name,
      existingUser.email
    );

    console.log(token);

    res.cookie("token", token, {
      httpOnly: true,
      // secure: true,
      sameSite: "none",
      // domain: "mockgpt.in",
      maxAge: 6 * 60 * 60 * 1000, // 6 hour
    });

    res.status(200).json({
      message: "Sign in successful",
      user: {
        userId: existingUser.userId,
        name: existingUser.name,
        email: existingUser.email,
      },
    });
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("Error during signin: ", err.message);
      res.status(500).json({ message: err.message });
    } else {
      console.error("Unexpected error during signin: ", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
};

// Send OTP for mobile login
export const sendLoginOtp = async (req: Request, res: Response) => {
  const { mobile } = req.body;

  if (!mobile) {
    res.status(400).json({ error: "Mobile number is required" });
    return;
  }

  await sendVerificationOTP(mobile);

  res.status(200).json({ message: "OTP sent successfully" });
};

// Verify cookies
export const verifyMe = async (req: CustomRequest, res: Response) => {
  const verifiedEmail = req.verifiedEmail;

  if (verifiedEmail) {
    const user = await findUserByEmailOrMobile("email", verifiedEmail);

    if (user) {
      res.status(200).json({
        valid: true,
        user: { userId: user.userId, name: user.name, email: user.email },
      });
      return;
    }
  }

  res.status(401).json({ valid: false, message: "Unauthorized" });
};

// Logout (Remove cookies)
export const logout = async (req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    // domain: "mockgpt.in",
  });

  res.status(200).json({ message: "Logout successful" });
};
