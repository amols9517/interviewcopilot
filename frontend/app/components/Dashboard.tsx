'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, TrendingUp, Award, Calendar, Target, Brain, BarChart3, Clock } from 'lucide-react';
import { interviewApi } from '../lib/api';

interface DashboardProps {
  userId: string;
  onNewInterview: () => void;
  onBack: () => void;
}

function ScoreRing({ score, size = 100 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 10) * circumference;
  
  const getColor = (s: number) => {
    if (s >= 8) return '#10b981';
    if (s >= 6) return '#f59e0b';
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
        />
      </svg>
      <div className="score-ring-text" style={{ color: getColor(score), fontSize: size * 0.22 }}>
        {score}
      </div>
    </div>
  );
}

function MiniBar({ value, max = 10 }: { value: number; max?: number }) {
  const percentage = (value / max) * 100;
  const getColor = (v: number) => {
    if (v >= 8) return 'from-emerald-500 to-teal-500';
    if (v >= 6) return 'from-amber-500 to-orange-500';
    return 'from-red-500 to-rose-500';
  };
  return (
    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden w-full">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`h-full rounded-full bg-gradient-to-r ${getColor(value)}`}
      />
    </div>
  );
}

export default function Dashboard({ userId, onNewInterview, onBack }: DashboardProps) {
  const [history, setHistory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await interviewApi.getHistory(userId);
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      setHistory({ interviews: [], total_interviews: 0, average_score: null });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'in_progress': return 'badge-warning';
      default: return 'badge-info';
    }
  };

  const completedCount = history?.interviews?.filter((i: any) => i.status === 'completed').length || 0;
  const inProgressCount = history?.interviews?.filter((i: any) => i.status === 'in_progress').length || 0;

  return (
    <div className="min-h-screen bg-[#050510] text-white relative">
      {/* Background */}
      <div className="animated-bg">
        <div className="orb orb-1" />
        <div className="orb orb-3" />
      </div>

      {/* Header */}
      <div className="glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div className="h-6 w-px bg-white/10" />
            <h1 className="text-xl font-bold gradient-text">Dashboard</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onNewInterview}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Interview
          </motion.button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {loading ? (
          /* Skeleton Loading */
          <div className="space-y-6">
            <div className="grid md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="shimmer h-28 rounded-2xl" />)}
            </div>
            <div className="shimmer h-10 w-48 rounded-xl" />
            {[1,2,3].map(i => <div key={i} className="shimmer h-24 rounded-2xl" />)}
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Interviews', value: history?.total_interviews || 0, icon: Calendar, gradient: 'from-indigo-500 to-purple-500' },
                { label: 'Average Score', value: history?.average_score ? `${history.average_score}/10` : 'N/A', icon: TrendingUp, gradient: 'from-cyan-500 to-blue-500' },
                { label: 'Completed', value: completedCount, icon: Award, gradient: 'from-emerald-500 to-teal-500' },
                { label: 'In Progress', value: inProgressCount, icon: Target, gradient: 'from-amber-500 to-orange-500' },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card-static p-5 rounded-2xl"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-sm text-gray-400">{stat.label}</span>
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold">{stat.value}</div>
                  </motion.div>
                );
              })}
            </div>

            {/* Average Score Ring (if has data) */}
            {history?.average_score && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card-static p-6 rounded-2xl mb-8 flex items-center gap-8"
              >
                <ScoreRing score={history.average_score} size={100} />
                <div>
                  <h3 className="text-lg font-bold mb-1">Overall Performance</h3>
                  <p className="text-gray-400 text-sm mb-3">
                    {history.average_score >= 8 ? 'Excellent! You\'re well prepared for technical interviews.' :
                     history.average_score >= 6 ? 'Good progress! Keep practicing to reach an 8+ score.' :
                     history.average_score >= 4 ? 'You\'re improving! Focus on your weak areas.' :
                     'Keep going! Regular practice will help you improve significantly.'}
                  </p>
                  <MiniBar value={history.average_score} />
                </div>
              </motion.div>
            )}

            {/* Interview History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                <h2 className="text-xl font-bold">Interview History</h2>
              </div>
              
              {history?.interviews?.length === 0 ? (
                <div className="glass-card-static p-12 rounded-2xl text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
                    <Brain className="w-10 h-10 text-indigo-400/50" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No interviews yet</h3>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    Start your first AI-powered interview to track your progress and get personalized feedback.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onNewInterview}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Start First Interview
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-3">
                  {history?.interviews?.map((interview: any, index: number) => (
                    <motion.div
                      key={interview.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 + index * 0.08 }}
                      className="glass-card-static p-5 rounded-2xl"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                            <span className="font-bold text-indigo-400">{interview.company?.[0]}</span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{interview.company}</h3>
                            <p className="text-gray-400 text-sm">{interview.role}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <BarChart3 className="w-3 h-3" />
                                {interview.question_count} questions
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(interview.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {interview.overall_score && (
                            <ScoreRing score={interview.overall_score} size={56} />
                          )}
                          <span className={`badge ${getStatusBadge(interview.status)}`}>
                            {interview.status === 'in_progress' ? 'In Progress' : interview.status}
                          </span>
                        </div>
                      </div>
                      {interview.overall_score && (
                        <div className="mt-3">
                          <MiniBar value={interview.overall_score} />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
