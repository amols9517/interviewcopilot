'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, CheckCircle, XCircle, Brain, User, Lightbulb, ChevronDown, ChevronUp, Sparkles, LogOut } from 'lucide-react';
import { interviewApi, NextQuestionResponse, EvaluationResponse } from '../lib/api';
import Editor from '@monaco-editor/react';

interface InterviewSessionProps {
  interviewId: string;
  userId: string;
  onComplete: () => void;
}

interface ChatMessage {
  id: string;
  type: 'question' | 'answer';
  content: string;
  questionNumber?: number;
  questionType?: string;
}

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 10) * circumference;
  
  const getColor = (s: number) => {
    if (s >= 8) return '#10b981';
    if (s >= 6) return '#f59e0b';
    if (s >= 4) return '#f97316';
    return '#ef4444';
  };

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle className="score-ring-bg" cx={size/2} cy={size/2} r={radius} />
        <circle
          className="score-ring-fill"
          cx={size/2} cy={size/2} r={radius}
          stroke={getColor(score)}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="score-ring-text" style={{ color: getColor(score) }}>
        {score}
      </div>
    </div>
  );
}

function getTypeLabel(type: string): string {
  switch (type) {
    case 'dsa': return '💻 Data Structures & Algorithms';
    case 'behavioral': return '🗣️ Behavioral';
    case 'system_design': return '🏗️ System Design';
    case 'company_specific': return '🏢 Company Specific';
    default: return '📝 Technical';
  }
}

export default function InterviewSession({ interviewId, userId, onComplete }: InterviewSessionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<NextQuestionResponse | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);
  const [showImproved, setShowImproved] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchedRef = useRef(false); // Prevent double fetch in StrictMode
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch the first question (with StrictMode guard)
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchNextQuestion();
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Auto-scroll on new messages
  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, showFeedback]);

  const startTimer = useCallback(() => {
    setElapsedTime(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const fetchNextQuestion = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await interviewApi.getNextQuestion(interviewId);
      setCurrentQuestion(response);
      setQuestionNumber(response.question_number);
      setIsComplete(response.is_interview_complete);
      
      const msgId = `q-${response.question_number}-${Date.now()}`;
      setMessages(prev => [...prev, {
        id: msgId,
        type: 'question',
        content: response.question,
        questionNumber: response.question_number,
        questionType: response.type,
      }]);
      startTimer();
    } catch (err: any) {
      console.error('Failed to fetch question:', err);
      setError('Failed to load question. Make sure the backend is running on http://localhost:8000');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentInput.trim() || isLoading || !currentQuestion) return;
    stopTimer();

    const userAnswer = currentInput.trim();
    setCurrentInput('');
    
    const msgId = `a-${questionNumber}-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: msgId,
      type: 'answer',
      content: userAnswer,
    }]);

    setIsLoading(true);
    setError(null);
    try {
      const response = await interviewApi.submitAnswer(
        interviewId,
        currentQuestion.question_id,
        userAnswer
      );
      setEvaluation(response);
      setShowFeedback(true);
      setShowImproved(false);
    } catch (err: any) {
      console.error('Failed to submit answer:', err);
      setError('Failed to evaluate answer. Please try again.');
      // Re-enable input on error
      setCurrentInput(userAnswer);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextQuestion = () => {
    setShowFeedback(false);
    setEvaluation(null);
    setShowImproved(false);
    
    if (isComplete) {
      handleComplete();
    } else {
      fetchNextQuestion();
    }
  };

  const handleComplete = async () => {
    stopTimer();
    setIsLoading(true);
    try {
      await interviewApi.getFeedback(interviewId);
    } catch (err) {
      console.error('Failed to complete interview:', err);
    } finally {
      setIsLoading(false);
    }
    onComplete();
  };

  const handleExitConfirm = () => {
    if (messages.length > 0) {
      if (window.confirm('Are you sure you want to exit? Your progress will not be saved.')) {
        stopTimer();
        onComplete();
      }
    } else {
      stopTimer();
      onComplete();
    }
  };

  const getScoreLabel = (score: number) => {
    if (score >= 9) return 'Outstanding!';
    if (score >= 8) return 'Excellent!';
    if (score >= 7) return 'Very Good';
    if (score >= 6) return 'Good';
    if (score >= 5) return 'Fair';
    if (score >= 4) return 'Needs Work';
    return 'Keep Practicing';
  };


  return (
    <div className="min-h-screen bg-[#050510] text-white flex flex-col">
      {/* Header */}
      <div className="glass sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-3">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-4">
              <button
                onClick={handleExitConfirm}
                className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
              >
                <LogOut className="w-4 h-4" />
                Exit
              </button>
              <div className="h-5 w-px bg-white/10" />
              <div className="text-sm font-medium">
                Question <span className="text-white font-bold">{questionNumber}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {!showFeedback && questionNumber > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-gray-400 font-mono text-xs">{formatTime(elapsedTime)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill w-1/3 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-[pulse_3s_ease-in-out_infinite]" style={{ width: '100%' }} />
          </div>
        </div>
      </div>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-500/10 border-b border-red-500/20 px-6 py-3"
          >
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <span className="text-red-400 text-sm">{error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300 text-sm ml-4">Dismiss</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-6 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto space-y-5 mb-6 pr-2" style={{ minHeight: 0 }}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              {message.type === 'question' ? (
                /* AI Question */
                <div className="flex items-start gap-3 max-w-[85%]">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-lg shadow-indigo-500/20">
                    <Brain className="w-4.5 h-4.5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-indigo-400">Q{message.questionNumber}</span>
                      {message.questionType && (
                        <span className="text-xs text-gray-500">{getTypeLabel(message.questionType)}</span>
                      )}
                    </div>
                    <div className="chat-message ai">
                      <p className="leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* User Answer */
                <div className="flex items-start gap-3 justify-end">
                  <div className="max-w-[85%]">
                    <div className="flex items-center gap-2 mb-1.5 justify-end">
                      <span className="text-xs text-gray-500">Your Answer</span>
                    </div>
                    <div className="chat-message user">
                      <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 mt-6 shadow-lg shadow-cyan-500/20">
                    <User className="w-4.5 h-4.5 text-white" />
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          {/* Loading Indicator */}
          {isLoading && !showFeedback && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
                <Brain className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="chat-message ai inline-block">
                <div className="typing-indicator">
                  <span /><span /><span />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Evaluation Feedback Panel */}
        <AnimatePresence>
          {showFeedback && evaluation && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="glass-card-static rounded-2xl overflow-hidden mb-4"
            >
              {/* Score Header */}
              <div className="p-5 border-b border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-bold">AI Evaluation</h3>
                    </div>
                    <p className={`text-sm font-medium ${evaluation.score >= 7 ? 'text-emerald-400' : evaluation.score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
                      {getScoreLabel(evaluation.score)}
                    </p>
                  </div>
                  <ScoreRing score={evaluation.score} size={72} />
                </div>
              </div>

              {/* Details */}
              <div className="p-5 space-y-4">
                {/* Strengths */}
                {evaluation.strengths && evaluation.strengths.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-semibold text-emerald-400">What you did well</span>
                    </div>
                    <div className="space-y-1.5 pl-6">
                      {evaluation.strengths.map((s: string, i: number) => (
                        <p key={i} className="text-sm text-gray-300 leading-relaxed">• {s}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Weaknesses */}
                {evaluation.weaknesses && evaluation.weaknesses.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-semibold text-amber-400">What to improve</span>
                    </div>
                    <div className="space-y-1.5 pl-6">
                      {evaluation.weaknesses.map((w: string, i: number) => (
                        <p key={i} className="text-sm text-gray-300 leading-relaxed">• {w}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Detailed Feedback */}
                {evaluation.feedback && (
                  <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                    <p className="text-sm text-gray-300 leading-relaxed">{evaluation.feedback}</p>
                  </div>
                )}

                {/* Improved Answer (collapsible) */}
                {evaluation.improved_answer && (
                  <div>
                    <button
                      onClick={() => setShowImproved(!showImproved)}
                      className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors w-full text-left"
                    >
                      <Lightbulb className="w-4 h-4" />
                      <span className="font-medium">
                        {showImproved ? 'Hide' : 'View'} Suggested Answer
                      </span>
                      {showImproved ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
                    </button>
                    <AnimatePresence>
                      {showImproved && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-3 p-4 rounded-xl bg-white/[0.02] border border-white/5"
                        >
                          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                            {evaluation.improved_answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Next Button */}
              <div className="p-5 border-t border-white/5">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleNextQuestion}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
                >
                  {isComplete ? (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Complete Interview & View Results
                    </>
                  ) : (
                    <>
                      Next Question
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Area */}
        {!showFeedback && !isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-static p-4 rounded-2xl"
          >
            {currentQuestion && (currentQuestion.type === 'dsa' || currentQuestion.type === 'system_design') ? (
              <div className="border border-white/10 rounded-xl overflow-hidden mb-3">
                <Editor
                  height="300px"
                  theme="vs-dark"
                  defaultLanguage="javascript"
                  value={currentInput}
                  onChange={(value) => setCurrentInput(value || '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    padding: { top: 16 },
                  }}
                />
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={isLoading ? "Waiting for question..." : "Type your answer here... (Enter to submit, Shift+Enter for new line)"}
                className="input-field resize-none"
                rows={4}
                disabled={isLoading || !currentQuestion}
                autoFocus
              />
            )}
            <div className="flex justify-between items-center mt-3">
              <div className="text-xs text-gray-600">
                {currentInput.length > 0 && (
                  <span>{currentInput.length} characters</span>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                disabled={!currentInput.trim() || isLoading || !currentQuestion}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    Submit
                    <Send className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
        {!showFeedback && isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mt-4"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleComplete}
              className="btn-primary px-8 py-4 flex items-center gap-3 w-full max-w-sm justify-center text-lg"
            >
              <Sparkles className="w-5 h-5" />
              View Final Results
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
