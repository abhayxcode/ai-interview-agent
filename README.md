# InterviewGPT

An AI-powered mock interview platform that conducts realistic 1:1 interviews with instant AI-generated feedback. Practice for job interviews across multiple domains with real-time voice interactions.

## Features

- **Real-Time AI Interviews** - Live conversational interviews with voice input and AI responses
- **Multiple Domains** - Frontend, Backend, Product, Data Science, Analytics, System Design
- **Voice Processing** - Real-time speech-to-text and text-to-speech
- **Instant Feedback** - AI-generated performance analysis after each interview
- **Interview History** - Access past interviews, transcripts, and reviews
- **Secure Authentication** - JWT-based auth with 2FA support

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- TailwindCSS
- Radix UI components
- CodeMirror

### Backend
- Node.js + Express
- TypeScript
- WebSocket for real-time communication

### AI & Speech Services
- OpenAI GPT-4o-mini
- Deepgram (speech-to-text)
- AWS Polly (text-to-speech)

### Infrastructure
- AWS DynamoDB
- AWS S3
- AWS CloudWatch
- Plivo (SMS/2FA)

## Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (React + Vite)         │
└──────────────────┬──────────────────────┘
                   │
       ┌───────────┼───────────┐
       │           │           │
   HTTP/REST    WebSocket    HTTP
       │           │           │
       ▼           ▼           ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│ API Server │ │  Socket    │ │    AWS     │
│  (Auth,    │ │  Server    │ │  Services  │
│   CRUD)    │ │ (Real-time)│ │            │
└────────────┘ └────────────┘ └────────────┘
       │           │
       └───────────┴───────────┐
                               ▼
                   ┌───────────────────┐
                   │ External Services │
                   │ OpenAI, Deepgram, │
                   │ Plivo, AWS        │
                   └───────────────────┘
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm
- AWS account with DynamoDB, S3, Polly, CloudWatch configured
- OpenAI API key
- Deepgram API key(s)
- Plivo account (for 2FA)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/interviewgpt.git
   cd interviewgpt
   ```

2. Install dependencies for each service:
   ```bash
   # API Server
   cd api && npm install

   # Socket Server
   cd ../socket && npm install

   # Frontend Client
   cd ../client && npm install
   ```

3. Configure environment variables:

   **API Server** (`api/.env`):
   ```
   JWT_SECRET=your_jwt_secret
   AWS_ACCESS_KEY_ID=your_aws_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret
   AWS_REGION=your_aws_region
   PLIVO_AUTH_ID=your_plivo_auth_id
   PLIVO_AUTH_TOKEN=your_plivo_auth_token
   FRONTEND_URL=http://localhost:5173
   ```

   **Socket Server** (`socket/.env`):
   ```
   DEEPGRAM_API_KEY_1=your_deepgram_key
   OPENAI_API_KEY=your_openai_key
   AWS_ACCESS_KEY_ID=your_aws_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret
   AWS_REGION=your_aws_region
   ```

   **Client** (`client/.env`):
   ```
   VITE_BACKEND_URL=http://localhost:3000
   VITE_WEBSOCKET_URL=ws://localhost:8080
   ```

### Running the Application

Start all three services:

```bash
# Terminal 1 - API Server (port 3000)
cd api && npm run dev

# Terminal 2 - Socket Server (port 8080)
cd socket && npm run dev

# Terminal 3 - Frontend (port 5173)
cd client && npm run dev
```

### Production Build

```bash
# Build all services
cd api && npm run build
cd ../socket && npm run build
cd ../client && npm run build
```

## Usage

1. **Sign Up/Login** - Create an account or log in with existing credentials
2. **Complete 2FA** - Verify your identity via SMS
3. **Select Interview Type** - Choose from available domains
4. **Start Interview** - Engage in a real-time AI-powered interview
5. **Review Feedback** - Get instant AI-generated performance analysis

## Project Structure

```
.
├── api/                 # REST API server
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   └── package.json
├── socket/              # WebSocket server for real-time interviews
│   ├── src/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── client/              # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).
