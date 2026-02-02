import {
  promptBucketName,
  // greetMessageBucketName,
  callOutcomeBucketName,
} from "./config/constants";
import { getSessionData, storeSessionData } from "./data/callSessionData";
import { createInterviewEntry } from "./services/AWS/dynamoDB";
import { getObjectFromS3 } from "./services/AWS/s3";
import { getPollyStreams } from "./services/Synthesis/polly";
// const { hangupCall }  from "./services/Telephony/Plivo");
import {
  deepgramEvents,
  createDeepgramConnection,
} from "./services/Transcribe/deepgram";
import {
  clearWsClient,
  sendMediaEvent,
  processInterviewOutcome,
  sendTextClient,
  processResponse,
} from "./utils/helper";
import { v4 as uuidv4 } from "uuid";
import cookie from "cookie";
import { verifyCookies } from "./utils/verifyCookies";
import WebSocket, { Server } from "ws";
import http from "http";
/**
 * Initializes websocket to specify actions to be performed.
 * @param {Websocket Connection} wss - The websocket which needs to be initialized.
 */

export function initializeWebSocket(
  wss: Server<typeof WebSocket, typeof http.IncomingMessage>
) {
  wss.on("connection", async function connection(ws, req) {
    const interviewSubject = req.url?.split("/")[1];
    console.log("New Connection Initiated");

    try {
      const { name, userId } = verifyCookies(req.headers.cookie);

      // generating a random uuid for interview
      let interviewId = uuidv4();
      await makeOutboundCall(userId, name, interviewId, interviewSubject);

      // on Start
      ws.sessionData = initializeSessionData(interviewId);
      deepgramEvents(
        ws,
        ws.sessionData.deepgramConnection,
        ws.sessionData.index
      );
      console.log(`Starting Media Stream`);

      // Start The interview
      ws.interviewStartTime = new Date().toISOString();

      // Send InterviewId to client
      const WsOutputEvent = {
        event: "interviewId",
        payload: interviewId,
      };
      ws.send(JSON.stringify(WsOutputEvent));

      sendGreetMessage(ws.sessionData.greetMessage, ws);

      // //Handling websocket messages from clients
      ws.on("message", async function incoming(message) {
        console.log("message received");

        const data = JSON.parse(message);

        if (data.type == "code") {
          // sending code to openai
          processResponse(ws, data.data, "code");

          // Sending code acknowledgement
          const twilioOutputEvent = {
            event: "user",
            media: {
              payload: "Code Submitted!!",
            },
          };
          ws.send(JSON.stringify(twilioOutputEvent));
        } else {
          // Sedning audio to deepgram
          const audioBuffer = Buffer.from(data.data, "base64");
          ws.sessionData.deepgramConnection.send(audioBuffer);
        }
      });

      ws.on("error", function (error) {
        console.error("WebSocket Error:", error);
      });

      ws.on("close", async function (code) {
        // Process Interview Outcome and update to dynamo
        await processInterviewOutcome(ws.sessionData);
        console.log(`Interview Review updated`);

        console.log(`Websocket connection closed: ${code}`);
        // cleanupSocketSession(ws);
      });
    } catch (error) {
      console.log(error);
      ws.on("close", async function (code) {
        console.log(`Websocket connection closed: ${code}`);
      });
    }
  });
}

// CleanUp Web socket session Data
function cleanupSocketSession(ws: WebSocket) {
  if (ws.sessionData) {
    if (ws.sessionData.deepgramConnection) {
      ws.sessionData.deepgramConnection.finish();
      ws.sessionData.deepgramConnection = null;
    }
    ws.sessionData = null;
  }
}

// Inisiating a web socket sessiondata setup
const makeOutboundCall = async (
  userId,
  name,
  interviewId,
  interviewSubject
) => {
  let interviewType =
    interviewSubject.charAt(0).toUpperCase() + interviewSubject.slice(1);
  let promptFileName = interviewType + ".txt";
  let callOutcomeFileName = interviewType + "Feedback.txt";

  const promptObjectKey = promptFileName;
  const callOutcomePromptObjectKey = callOutcomeFileName;

  try {
    // Fetching client specific prompt
    let prompt = await getObjectFromS3(promptBucketName, promptObjectKey);

    // Fetching client specific callOutcome
    const callOutcomePrompt = await getObjectFromS3(
      callOutcomeBucketName,
      callOutcomePromptObjectKey
    );

    //Creating deepgram connection
    const { deepgramConnection, index } = await createDeepgramConnection();

    setInterval(() => {
      deepgramConnection.keepAlive();
    }, 3000);

    //Storing session specific data
    const currentCallSessionData = {
      userId,
      deepgramConnection,
      prompt,
      greetMessage: `Hello ${
        name.split(" ")[0]
      }, How was your day? Lets start with your ${interviewSubject} interview.`,
      callOutcomePrompt,
      index: index,
    };

    storeSessionData(interviewId, currentCallSessionData);

    // Push Call Details to dynamoDB Phone call Table
    const interviewDetails = {
      userId,
      interviewId,
      interviewType,
      startTime: new Date().toISOString(),
    };

    createInterviewEntry(interviewDetails);
    return;
  } catch (error) {
    // Pushing error to cloudwatch
    console.log(error);
    // const response = {
    // message: "Failed to initiate the call!",
    // };
    // res.status(500).send(response);
  }
};

/**
 * Initializes session data for a given websocket client.
 * @param {Websocket Connection} ws - The websocket client for which session data needs to be initialized.
 */

function initializeSessionData(interviewId: string) {
  const currentCallSessionData = getSessionData(interviewId);
  const sessionData = {
    interviewId: interviewId,
    userId: currentCallSessionData.userId,
    interviewStartTime: null,
    isInterruptionDetected: false,
    currentAssistantMessage: currentCallSessionData.greetMessage,
    deepgramConnection: currentCallSessionData.deepgramConnection,
    messageContent: [
      { role: "system", content: currentCallSessionData.prompt },
    ],
    greetMessage: currentCallSessionData.greetMessage,
    callOutcomePrompt: currentCallSessionData.callOutcomePrompt,
    index: currentCallSessionData.index,
  };

  return sessionData;
}

/**
 * Sends a greet message to a client.
 * @param {Websocket Connection} ws - The websocket client for which we need to send greet message.
 * @param {String} greetMessage - The greet message that needs to be sent.
 */

function sendGreetMessage(greetMessage: string, ws: WebSocket) {
  sendTextClient(ws, greetMessage);
  getPollyStreams(greetMessage).then((data) => {
    // clearWsClient(ws);
    sendMediaEvent(ws, data);
    // ws.send(data)
  });
}
