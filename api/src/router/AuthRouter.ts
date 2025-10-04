import express from "express";
import {
  authenticateOnSignup,
  logout,
  sendLoginOtp,
  signin,
  signup,
  verifyMe,
} from "../controllers/Auth";
import { verifyCookies } from "../middlewares/AuthMiddleware";
import {
  leaveFeedback,
  interviewReviewById,
  interviewReviewsByUserId,
} from "../controllers/Interview";

export const appRouter = express.Router();

// Login and signup
appRouter.post("/signup", signup);
appRouter.post("/signin", signin);
appRouter.post("/sendloginotp", sendLoginOtp);
appRouter.post("/verify-mobile", authenticateOnSignup);

// Verification and Logout
appRouter.get("/me", verifyCookies, verifyMe);
appRouter.get("/logout", verifyCookies, logout);

// Interview Routes
appRouter.get(
  "/interview-review/:interviewId",
  verifyCookies,
  interviewReviewById
);
appRouter.get(
  "/user-interview-reviews/:userId",
  verifyCookies,
  interviewReviewsByUserId
);
appRouter.post("/feedback", verifyCookies, leaveFeedback);
