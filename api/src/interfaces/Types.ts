import { Request } from "express";

export interface User {
  userId: string;
  name: string;
  email: string;
  password: string;
  mobile: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  interviewId: string;
  userId: string;
  conversationTranscript: string;
  callOutcome: string;
}

export interface CustomRequest extends Request {
  verifiedEmail?: string;
}

export interface Feedback {
  feedbackId: string;
  userId: string;
  rating: number;
  feedback: string;
  timestamp: string;
}
