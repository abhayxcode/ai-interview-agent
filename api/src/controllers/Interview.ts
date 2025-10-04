import { Request, Response } from "express";
import {
  fetchReviewbyInterviewId,
  fetchReviewsByUserId,
  saveFeedbackToDynamo,
} from "../db/Interview.Dynamo";
import { v4 as uuidv4 } from "uuid";
import { CustomRequest } from "../interfaces/Types";
import { findUserByEmailOrMobile } from "../db/User.Dynamo";

// Get review by reviewId
export const interviewReviewById = async (req: Request, res: Response) => {
  const { interviewId } = req.params;
  try {
    const data = await fetchReviewbyInterviewId(interviewId);

    res.status(200).json({ message: "Successfull", data });
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

// Get all reviews of a user by userID
export const interviewReviewsByUserId = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const data = await fetchReviewsByUserId(userId);

    res.status(200).json({
      message: "Successfully fetched interviews",
      data,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

// Add a feedback about interview experience
export const leaveFeedback = async (req: CustomRequest, res: Response) => {
  const { rating, feedback } = req.body;

  if (!rating || !feedback) {
    res.status(400).json({ error: "Rating and feedback are required." });
    return;
  }

  try {
    // Get userId by email
    const user = await findUserByEmailOrMobile(
      "email",
      req?.verifiedEmail || ""
    );

    // Create a unique feedback ID
    const feedbackId = uuidv4();

    // Call the DynamoDB function to save feedback
    await saveFeedbackToDynamo({
      feedbackId,
      userId: user?.userId || "",
      rating,
      feedback,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ message: "Feedback submitted successfully." });
  } catch (error: unknown) {
    console.error("Error submitting feedback:", error);

    res.status(500).json({
      error: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};
