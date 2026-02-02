// Deepgram API Keys
export const deepgramApiKeys = [
  process.env.DEEPGRAM_API_KEY,
  process.env.DEEPGRAM_API_KEY_2,
  process.env.DEEPGRAM_API_KEY_3,
  process.env.DEEPGRAM_API_KEY_4,
  process.env.DEEPGRAM_API_KEY_5,
  process.env.DEEPGRAM_API_KEY_6,
  process.env.DEEPGRAM_API_KEY_7,
  process.env.DEEPGRAM_API_KEY_8,
  process.env.DEEPGRAM_API_KEY_9,
  process.env.DEEPGRAM_API_KEY_10,
];

//Deepgram configs
export const deepgramModel = "nova-2";
export const deepgramLanguage = "hi";
export const deepgramInterimResults = true;
export const deepgramUtteranceEndMs = 2000;
export const deepgramEncoding = "linear16";
export const deepgramSampleRate = 16000;
export const deepgramPunctuate = true;
export const deepgramEndpointing = 200;

//Open AI configs
export const openAiModel = "gpt-4o-mini";
export const openAiResponseTemperature = 0;

// AWS related configs
export const promptBucketName = "mock-interview-ai";
export const callOutcomeBucketName = "mock-interview-ai";
export const logGroupName = "transcript-log-group";
export const logStreamName = "transcript-log-stream";
export const pollyEngine = "generative";
export const pollyOutputFormat = "pcm";
export const pollyVoiceId = "Ruth";
export const pollySampleRate = "8000";
export const interviewDetailsTableName = "interview_InterviewTable";
