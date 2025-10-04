import {
  AttributeValue,
  PutItemCommand,
  ScanCommand,
} from "@aws-sdk/client-dynamodb";
import { Feedback_Table_Name, Interview_Table_Name } from "../config/Constants";
import dynamoUser from "./DynamoClient";
import { calculateDuration, getDateAndTime } from "../utils/FormatTime";
import { Feedback } from "../interfaces/Types";

// Fetch all Reviews of a user by UserId
const fetchReviewbyInterviewId = async (interviewId: string) => {
  const params = {
    TableName: Interview_Table_Name,
    FilterExpression: "interviewId = :interviewId",
    ExpressionAttributeValues: { ":interviewId": { S: interviewId } },
  };

  try {
    const command = new ScanCommand(params);
    const response = await dynamoUser.send(command);

    return response.Count && response.Count > 0
      ? transformDynamoItem(response.Items![0])
      : null;
  } catch (error) {
    console.log(error);
    throw new Error("Error while searching User by email");
  }
};

// Fetch all Reviews of a user by UserId
const fetchReviewsByUserId = async (userId: string) => {
  const params = {
    TableName: Interview_Table_Name,
    FilterExpression: "userId = :userId",
    ExpressionAttributeValues: {
      ":userId": { S: userId },
    },
  };

  try {
    const command = new ScanCommand(params);
    const response = await dynamoUser.send(command);

    if (response.Items && response.Items.length > 0) {
      const sortedItems = response.Items.sort(
        (a, b) =>
          new Date(b.endTime?.S || "").getTime() -
          new Date(a.endTime?.S || "").getTime()
      );
      return sortedItems.map(transformDynamoItem);
    } else {
      return [];
    }
  } catch (error) {
    console.error(error);
    throw new Error("Error while fetching interviews by user ID");
  }
};

// Add a interview feedback
const saveFeedbackToDynamo = async ({
  feedbackId,
  userId,
  rating,
  feedback,
  timestamp,
}: Feedback) => {
  const params = {
    TableName: Feedback_Table_Name,
    Item: {
      feedbackId: { S: feedbackId },
      userId: { S: userId },
      rating: { N: rating.toString() },
      feedback: { S: feedback },
      timestamp: { S: timestamp },
    },
  };

  try {
    const command = new PutItemCommand(params);
    await dynamoUser.send(command);
  } catch (error) {
    console.error("Error saving feedback to DynamoDB:", error);
    throw new Error("Error while saving feedback");
  }
};

// Helper function to transform a DynamoDB item into a Interview type
const transformDynamoItem = (item: Record<string, AttributeValue>) => {
  // Calculate Duration , Date and Time
  const startTime = item?.startTime?.S || null;
  const endTime = item?.endTime?.S || null;
  let duration = null;
  let date = null;
  let time = null;

  if (startTime && endTime) {
    duration = calculateDuration(startTime, endTime);
    const { date: d, time: t } = getDateAndTime(startTime);
    date = d;
    time = t;
  }

  return {
    interviewId: item.interviewId.S,
    userId: item.userId.S,
    duration: duration ? duration : 0,
    date: date ? date : "",
    time: time ? time : "",
    interviewType: item.interviewType.S,
    callOutcome: item.callOutcome?.S,
    conversationTranscript: item.conversationTranscript?.S,
  };
};

export { fetchReviewbyInterviewId, fetchReviewsByUserId, saveFeedbackToDynamo };
