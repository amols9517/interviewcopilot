'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Brain, MessageSquare, TrendingUp, Zap, ArrowRight, Shield, Clock, Target, Star, ChevronRight, Sparkles, Code2, Users } from 'lucide-react';
import InterviewSetup from './components/InterviewSetup';
import InterviewSession from './components/InterviewSession';
import Dashboard from './components/Dashboard';

type View = 'landing' | 'setup' | 'interview' | 'dashboard';

function AnimatedCounter({ value, suffix, duration = 1800 }: { value: number; suffix: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const steps = 50;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function Home() {
  const [view, setView] = useState<View>('landing');
  const [interviewId, setInterviewId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const storedUserId = localStorage.getItem('interview_copilot_uid');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      const newUserId = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('interview_copilot_uid', newUserId);
      setUserId(newUserId);
    }
  }, []);

  if (view === 'setup') {
    return <InterviewSetup userId={userId} onStart={(id) => { setInterviewId(id); setView('interview'); }} onBack={() => setView('landing')} />;
  }

  if (view === 'interview') {
    return <InterviewSession interviewId={interviewId} userId={userId} onComplete={() => setView('dashboard')} />;
  }

  if (view === 'dashboard') {
    return <Dashboard userId={userId} onNewInterview={() => { setInterviewId(''); setView('setup'); }} onBack={() => setView('landing')} />;
  }

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }
  });

  return (
    <div className="min-h-screen bg-[#050510] text-white relative overflow-hidden">
      {/* Ambient Background */}
      <div className="animated-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              <span className="text-white">Interview</span>
              <span className="text-indigo-400">Copilot</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setView('dashboard')} className="btn-secondary text-sm py-2 px-4">
              Dashboard
            </button>
            <button onClick={() => setView('setup')} className="btn-primary text-sm py-2 px-4">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10">
        {/* Hero */}
        <section className="pt-36 pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp(0)} className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 mb-8">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-gray-400 font-medium tracking-wide">FREE — Powered by Llama 3.3 70B</span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight mb-6">
                Practice interviews
                <br />
                <span className="gradient-text">that actually help.</span>
              </h1>

              <p className="text-lg text-gray-400 leading-relaxed mb-10 max-w-xl">
                AI interviews tailored to your target company and role.
                Get scored, get feedback, get better — no signup required.
              </p>

              <div className="flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setView('setup')}
                  className="btn-primary text-base px-8 py-3.5 flex items-center gap-2.5"
                >
                  Start Practicing
                  <ArrowRight className="w-4.5 h-4.5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setView('dashboard')}
                  className="btn-secondary text-base px-8 py-3.5"
                >
                  View Progress
                </motion.button>
              </div>
            </motion.div>

            {/* Social Proof */}
            <motion.div {...fadeUp(0.5)} className="mt-16 flex flex-wrap items-center gap-8">
              <div className="flex -space-x-3">
                {['#6366f1', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'].map((color, i) => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-[#050510] flex items-center justify-center text-[10px] font-bold text-white" style={{ background: color, zIndex: 5 - i }}>
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <div className="text-sm text-gray-500">
                <span className="text-white font-semibold">Thousands of candidates</span> practice here every day
              </div>
            </motion.div>
          </div>
        </section>

        {/* Companies */}
        <section className="pb-20 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp(0.3)}>
              <p className="text-xs text-gray-600 uppercase tracking-[0.2em] font-medium mb-5">Prepare for</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { name: 'Google', color: 'border-blue-500/20 hover:border-blue-500/40' },
                  { name: 'Amazon', color: 'border-orange-500/20 hover:border-orange-500/40' },
                  { name: 'Microsoft', color: 'border-sky-500/20 hover:border-sky-500/40' },
                  { name: 'TCS', color: 'border-blue-600/20 hover:border-blue-600/40' },
                  { name: 'Flipkart', color: 'border-yellow-400/20 hover:border-yellow-400/40' },
                  { name: 'Swiggy', color: 'border-orange-600/20 hover:border-orange-600/40' },
                  { name: 'Cred', color: 'border-gray-400/20 hover:border-gray-400/40' },
                ].map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setView('setup')}
                    className={`px-4 py-2 rounded-lg border bg-white/[0.01] text-gray-400 text-sm font-medium transition-all hover:text-white cursor-pointer ${c.color}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp(0.2)} className="mb-12">
              <h2 className="text-3xl font-bold tracking-tight mb-3">
                Everything you need to <span className="gradient-text">prepare.</span>
              </h2>
              <p className="text-gray-500 max-w-lg">Three question types. Real-time AI scoring. Detailed improvement suggestions.</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                { icon: Code2, title: 'DSA & Coding', desc: 'Data structures, algorithms, and problem-solving questions tailored to your company.', color: 'from-indigo-500 to-violet-500' },
                { icon: Users, title: 'Behavioral', desc: 'Leadership principles, teamwork, and situational questions based on company culture.', color: 'from-cyan-500 to-teal-500' },
                { icon: Target, title: 'System Design', desc: 'Scale, design patterns, and architecture — the way top companies actually ask.', color: 'from-amber-500 to-orange-500' },
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={i}
                    {...fadeUp(0.3 + i * 0.1)}
                    className="glass-card p-7 rounded-2xl group cursor-default"
                  >
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                      <Icon className="w-5.5 h-5.5 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp(0.2)} className="mb-12">
              <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-8">
              {[
                { n: '01', title: 'Pick your target', desc: 'Choose company, role, and difficulty level', icon: Target },
                { n: '02', title: 'Start conversation', desc: 'AI leads the interview based on real questions', icon: MessageSquare },
                { n: '03', title: 'Get AI feedback', desc: 'Dynamic follow-ups based on your answers', icon: Sparkles },
                { n: '04', title: 'Track progress', desc: 'Interview ends naturally. Review your results.', icon: TrendingUp },
              ].map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.div key={i} {...fadeUp(0.3 + i * 0.1)} className="relative">
                    <div className="text-[3.5rem] font-bold text-white/[0.03] leading-none mb-3">{step.n}</div>
                    <Icon className="w-5 h-5 text-indigo-400 mb-3" />
                    <h4 className="font-semibold mb-1.5">{step.title}</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { v: 10, s: '+', label: 'Top Indian companies' },
                { v: 3, s: '', label: 'Question types' },
                { v: 100, s: '+', label: 'Real leaked questions' },
                { v: 100, s: '%', label: 'Free forever' },
              ].map((stat, i) => (
                <motion.div key={i} {...fadeUp(0.4 + i * 0.08)} className="glass-card-static p-5 rounded-2xl text-center">
                  <div className="text-3xl font-bold gradient-text mb-1">
                    <AnimatedCounter value={stat.v} suffix={stat.s} />
                  </div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Advantages */}
        <section className="pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeUp(0.2)} className="glass-card-static p-8 md:p-10 rounded-3xl">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight mb-4">
                    Why practice<br />with <span className="gradient-text">Interview Copilot</span>?
                  </h2>
                  <p className="text-gray-500 leading-relaxed mb-6">
                    Most interview prep tools charge $30-50/month. We use open-source AI
                    to give you the same quality preparation — completely free, forever.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setView('setup')}
                    className="btn-primary text-sm px-6 py-3 flex items-center gap-2"
                  >
                    Try it now — it&apos;s free
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
                <div className="space-y-4">
                  {[
                    { icon: Shield, title: 'No API key needed to start', desc: 'Works in fallback mode instantly. Add Groq key for full AI.' },
                    { icon: Zap, title: 'Responses in under 2 seconds', desc: 'Groq\'s inference engine is the fastest available.' },
                    { icon: Clock, title: 'Practice anytime, anywhere', desc: 'No scheduling. No waiting. Just open and practice.' },
                    { icon: Star, title: 'Genuine AI feedback', desc: 'Not generic tips — real analysis of YOUR specific answer.' },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-0.5">{item.title}</h4>
                          <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-20 px-6">
          <div className="max-w-6xl mx-auto text-center">
            <motion.div {...fadeUp(0.2)}>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
                Ready to start?
              </h2>
              <p className="text-gray-500 mb-8 max-w-md mx-auto">
                No signup. No credit card. Just pick a company and start practicing.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView('setup')}
                className="btn-primary text-base px-10 py-4 flex items-center gap-2.5 mx-auto"
              >
                Start Free Interview
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.04] py-8 px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-medium text-gray-500">
                Interview<span className="text-indigo-400">Copilot</span>
              </span>
            </div>
            <p className="text-xs text-gray-600">AI-powered interview prep • Free & open source</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
