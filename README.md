# 🚀 Interview Copilot - AI Powered Real-Time Interview Preparation Assistant

A modern, production-ready application that uses LLM, RAG, and agent-based workflows to simulate real technical interviews, provide intelligent feedback, and help users prepare for job interviews.

![Interview Copilot](https://img.shields.io/badge/Interview-Copilot-blue)
![Next.js](https://img.shields.io/badge/Next.js-14.0-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Project Overview

Interview Copilot is an AI-powered interview preparation platform that helps candidates practice for technical interviews. The system simulates real interview scenarios, provides intelligent question generation based on company patterns, evaluates answers in real-time, and offers comprehensive feedback for improvement.

### Key Capabilities

- **Company-Specific Questions**: Questions tailored to specific companies (Amazon, Google, Microsoft, Meta, etc.)
- **Role-Based Preparation**: Customized questions for different roles (SDE1, Backend Engineer, etc.)
- **Real-Time Evaluation**: Instant AI-powered scoring with detailed feedback
- **Progress Tracking**: Dashboard to monitor interview history and improvement
- **Modern UI**: Beautiful dark theme with glassmorphism effects and smooth animations

## ✨ Features

### Core Features

1. **Interview Simulation**
   - Select company and role for targeted preparation
   - AI-generated questions one-by-one in chat format
   - Difficulty level selection (Easy, Medium, Hard)

2. **RAG System**
   - Comprehensive dataset of DSA, behavioral, and system design questions
   - Embedding-based retrieval for relevant question matching
   - Company-specific interview patterns

3. **Agent-Based Workflow**
   - **Question Generator Agent**: Creates contextually relevant questions
   - **Answer Evaluation Agent**: Analyzes responses and provides scores
   - **Feedback Generator Agent**: Generates comprehensive feedback and recommendations

4. **Answer Evaluation**
   - Score (0-10) for each answer
   - Identified strengths and weaknesses
   - Improved answer suggestions
   - Detailed feedback explanations

5. **Dashboard**
   - Interview history with timestamps
   - Score tracking and averages
   - Progress visualization
   - Weakness identification

### UI/UX Features

- **Dark Theme** with glassmorphism effects
- **Smooth Animations** using Framer Motion
- **Chat-Style Interface** for interview sessions
- **Responsive Design** (mobile + desktop)
- **Loading Animations** and typing indicators
- **Gradient Cards** and clean typography

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │  Interview   │  │  Dashboard   │      │
│  │    Page      │  │   Session    │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         Next.js 14 + Tailwind CSS + Framer Motion           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         Backend                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  API Routes  │  │   Services   │  │    Agents    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                    FastAPI + Pydantic                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                          AI Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ RAG System   │  │  Embeddings  │  │  Vector DB   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│            OpenAI GPT-4 + FAISS + LangChain                 │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.9+
- **Validation**: Pydantic
- **AI/ML**: OpenAI GPT-4, LangChain
- **Vector Database**: FAISS
- **Embeddings**: OpenAI text-embedding-3-small

### Development Tools
- **Package Manager**: npm (frontend), pip (backend)
- **Environment**: python-dotenv

## 📁 Project Structure

```
mockify/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── interview.py          # API routes
│   │   ├── agents/
│   │   │   ├── base_agent.py         # Base agent class
│   │   │   ├── question_generator_agent.py
│   │   │   ├── answer_evaluation_agent.py
│   │   │   └── feedback_generator_agent.py
│   │   ├── ai/
│   │   │   ├── embeddings/
│   │   │   │   └── embedding_service.py
│   │   │   └── rag/
│   │   │       └── retriever.py      # RAG retrieval system
│   │   ├── models/
│   │   │   └── interview.py          # Data models
│   │   ├── schemas/
│   │   │   └── interview.py          # API schemas
│   │   ├── services/
│   │   │   └── interview_service.py  # Business logic
│   │   └── main.py                   # FastAPI app
│   ├── data/
│   │   └── questions_dataset.py      # Sample questions
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   │   ├── InterviewSetup.tsx
│   │   │   ├── InterviewSession.tsx
│   │   │   └── Dashboard.tsx
│   │   ├── lib/
│   │   │   ├── api.ts                # API client
│   │   │   └── utils.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── next.config.js
│   └── .env.example
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- npm or yarn
- OpenAI API key

### Backend Setup

1. **Navigate to the backend directory**
   ```bash
   cd backend
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment**
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_actual_api_key_here
   ```

6. **Start the backend server**
   ```bash
   python -m app.main
   ```
   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to the frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if needed (default is `http://localhost:8000`):
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`

## 📖 Usage

### Starting an Interview

1. Open the application in your browser
2. Click "Start Practicing" on the landing page
3. Select your target company (e.g., Amazon, Google)
4. Choose your role (e.g., SDE1, Backend Engineer)
5. Select difficulty level
6. Click "Start Interview"

### During the Interview

1. Read the AI-generated question
2. Type your answer in the text area
3. Press Enter or click "Submit Answer"
4. Review the evaluation:
   - Score (0-10)
   - Strengths
   - Areas for improvement
   - Improved answer suggestion
5. Click "Next Question" to continue

### Viewing Results

1. After completing all questions, view your dashboard
2. Check your overall score and feedback
3. Review interview history
4. Identify areas for improvement

## 🔌 API Documentation

### Base URL
```
http://localhost:8000
```

### Endpoints

#### Start Interview
```http
POST /api/interview/start
Content-Type: application/json

{
  "user_id": "user_123",
  "company": "Amazon",
  "role": "SDE1",
  "difficulty": "medium"
}
```

#### Get Next Question
```http
POST /api/interview/next-question
Content-Type: application/json

{
  "interview_id": "interview_123"
}
```

#### Submit Answer
```http
POST /api/interview/submit-answer
Content-Type: application/json

{
  "interview_id": "interview_123",
  "question_id": "question_123",
  "answer": "Your answer here..."
}
```

#### Get Feedback
```http
POST /api/interview/feedback
Content-Type: application/json

{
  "interview_id": "interview_123"
}
```

#### Get Interview History
```http
GET /api/interview/history/{user_id}
```

#### Get Available Companies
```http
GET /api/interview/companies
```

## 🎨 UI Components

### Landing Page
- Hero section with gradient text
- Feature cards with icons
- Statistics section
- Navigation with glassmorphism

### Interview Setup
- Company selection grid
- Role selection cards
- Difficulty level picker
- Animated transitions

### Interview Session
- Chat-style interface
- Typing indicators
- Real-time answer evaluation
- Score visualization
- Feedback modal

### Dashboard
- Statistics cards
- Interview history list
- Score tracking
- Progress indicators

## 🔧 Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `API_HOST` | API host address | `0.0.0.0` |
| `API_PORT` | API port | `8000` |
| `DEBUG` | Debug mode | `True` |
| `OPENAI_API_KEY` | OpenAI API key | Required |
| `OPENAI_MODEL` | GPT model | `gpt-4-turbo-preview` |
| `OPENAI_EMBEDDING_MODEL` | Embedding model | `text-embedding-3-small` |
| `CORS_ORIGINS` | CORS origins | `http://localhost:3000` |

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |

## 🧪 Testing

### Manual Testing

1. Start both backend and frontend servers
2. Navigate to `http://localhost:3000`
3. Test the complete interview flow:
   - Start a new interview
   - Answer questions
   - Review feedback
   - Check dashboard

### API Testing

Use tools like Postman or curl to test API endpoints:

```bash
# Test health check
curl http://localhost:8000/health

# Start interview
curl -X POST http://localhost:8000/api/interview/start \
  -H "Content-Type: application/json" \
  -d '{"user_id":"test","company":"Amazon","role":"SDE1"}'
```

## 🐛 Troubleshooting

### Backend Issues

**Problem**: Module not found errors
- **Solution**: Ensure virtual environment is activated and dependencies are installed

**Problem**: OpenAI API errors
- **Solution**: Verify API key is correct in `.env` file

**Problem**: CORS errors
- **Solution**: Check `CORS_ORIGINS` in backend `.env`

### Frontend Issues

**Problem**: TypeScript errors
- **Solution**: Run `npm install` to install dependencies

**Problem**: API connection errors
- **Solution**: Ensure backend is running and `NEXT_PUBLIC_API_URL` is correct

**Problem**: Build errors
- **Solution**: Clear `.next` folder and rebuild: `rm -rf .next && npm run build`

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

- Interview Copilot Team

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- FastAPI team
- Next.js team
- Framer Motion team

---

**Note**: This is a demonstration project. For production use, consider adding authentication, persistent database, rate limiting, and additional security measures.
