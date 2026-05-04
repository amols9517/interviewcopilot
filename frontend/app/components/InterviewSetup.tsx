'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Building2, Briefcase, Zap, ChevronRight, Sparkles, Brain } from 'lucide-react';
import { interviewApi } from '../lib/api';

interface InterviewSetupProps {
  userId: string;
  onStart: (interviewId: string) => void;
  onBack: () => void;
}

interface Company {
  name: string;
  roles: string[];
}

const COMPANY_COLORS: Record<string, string> = {
  'TCS': 'from-orange-500 to-amber-500',
  'Infosys': 'from-blue-500 to-green-500',
  'Flipkart': 'from-yellow-400 to-orange-500',
  'Swiggy': 'from-orange-600 to-amber-600',
  'Zomato': 'from-red-600 to-red-500',
  'Cred': 'from-gray-700 to-gray-900',
};

const DIFFICULTY_CONFIG = {
  easy: { color: 'from-emerald-500 to-teal-500', emoji: '🌱', desc: 'Warm-up questions, fundamentals' },
  medium: { color: 'from-amber-500 to-orange-500', emoji: '⚡', desc: 'Standard interview difficulty' },
  hard: { color: 'from-red-500 to-rose-600', emoji: '🔥', desc: 'Challenging, FAANG-level questions' },
};

export default function InterviewSetup({ userId, onStart, onBack }: InterviewSetupProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [fetchingCompanies, setFetchingCompanies] = useState(true);

  const currentStep = !selectedCompany ? 1 : !selectedRole ? 2 : 3;

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const data = await interviewApi.getCompanies();
      setCompanies(data.companies);
    } catch (error) {
      console.error('Failed to fetch companies:', error);
      setCompanies([
        { name: 'TCS', roles: ['Software Engineer', 'Digital Cadre', 'System Engineer'] },
        { name: 'Infosys', roles: ['System Engineer', 'Specialist Programmer'] },
        { name: 'Wipro', roles: ['Project Engineer', 'Turbo Engineer'] },
        { name: 'Flipkart', roles: ['SDE1', 'SDE2', 'Backend Engineer'] },
        { name: 'Swiggy', roles: ['SDE1', 'SDE2', 'Frontend Engineer'] },
        { name: 'Cred', roles: ['Backend Engineer', 'iOS Engineer'] },
      ]);
    } finally {
      setFetchingCompanies(false);
    }
  };

  const handleStart = async () => {
    if (!selectedCompany || !selectedRole) return;
    setLoading(true);
    try {
      const response = await interviewApi.startInterview({
        user_id: userId,
        company: selectedCompany,
        role: selectedRole,
        difficulty,
      });
      onStart(response.interview_id);
    } catch (error) {
      console.error('Failed to start interview:', error);
      alert('Failed to start interview. Make sure the backend server is running on http://localhost:8000');
    } finally {
      setLoading(false);
    }
  };

  const selectedCompanyData = companies.find(c => c.name === selectedCompany);

  return (
    <div className="min-h-screen bg-[#050510] text-white relative">
      {/* Background */}
      <div className="animated-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
      </div>

      {/* Header */}
      <div className="glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div className="h-6 w-px bg-white/10" />
            <h1 className="text-xl font-bold gradient-text">Setup Interview</h1>
          </div>
          
          {/* Step Indicator */}
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                  step < currentStep ? 'bg-indigo-500 text-white' :
                  step === currentStep ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50' :
                  'bg-white/5 text-gray-600'
                }`}>
                  {step < currentStep ? '✓' : step}
                </div>
                {step < 3 && (
                  <div className={`w-8 h-0.5 mx-1 transition-all duration-300 ${
                    step < currentStep ? 'bg-indigo-500' : 'bg-white/10'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 relative z-10">
        {/* Step 1: Company Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Select Company</h2>
                <p className="text-sm text-gray-500">Choose your target company</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {fetchingCompanies ? (
              <>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="shimmer h-24 rounded-2xl" />
                ))}
              </>
            ) : (
              companies.slice(0, 6).map((company) => {
                const gradient = COMPANY_COLORS[company.name] || 'from-gray-500 to-gray-600';
                return (
                  <motion.button
                    key={company.name}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setSelectedCompany(company.name);
                      setSelectedRole('');
                    }}
                    className={`p-5 rounded-2xl text-left transition-all duration-300 ${
                      selectedCompany === company.name
                        ? 'glass-card-static border-indigo-500 bg-indigo-500/10 shadow-[0_0_30px_rgba(99,102,241,0.15)]'
                        : 'glass-card'
                    }`}
                    style={selectedCompany === company.name ? { borderColor: 'rgba(99, 102, 241, 0.5)' } : {}}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                        <span className="text-white text-xs font-bold">{company.name[0]}</span>
                      </div>
                      <div className="font-semibold text-lg">{company.name}</div>
                    </div>
                    <div className="text-sm text-gray-500">{company.roles.length} roles available</div>
                  </motion.button>
                );
              })
            )}
          </div>

          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Or enter any custom company</h3>
                <p className="text-sm text-gray-500">Interview for any startup or specific company</p>
              </div>
            </div>
            <input 
              type="text" 
              placeholder="e.g. Acme Corp, SmallStartupX" 
              value={selectedCompany}
              onChange={(e) => { setSelectedCompany(e.target.value); setSelectedRole(''); }}
              className="w-full p-4 rounded-xl bg-white/5 border border-white/10 focus:border-indigo-500 outline-none text-white transition-colors"
            />
          </div>
        </motion.div>

        {/* Step 2: Role Selection */}
        <AnimatePresence>
          {selectedCompany && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-10"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Select Role</h2>
                  <p className="text-sm text-gray-500">Pick your target position at {selectedCompany}</p>
                </div>
              </div>
              
              {selectedCompanyData && (
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {selectedCompanyData.roles.map((role) => (
                    <motion.button
                      key={role}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedRole(role)}
                      className={`p-4 rounded-xl text-left transition-all duration-300 flex items-center justify-between ${
                        selectedRole === role
                          ? 'glass-card-static border-cyan-500/50 bg-cyan-500/10'
                          : 'glass-card'
                      }`}
                      style={selectedRole === role ? { borderColor: 'rgba(6, 182, 212, 0.5)' } : {}}
                    >
                      <span className="font-medium">{role}</span>
                      <ChevronRight className={`w-4 h-4 transition-colors ${selectedRole === role ? 'text-cyan-400' : 'text-gray-600'}`} />
                    </motion.button>
                  ))}
                </div>
              )}
              
              <div className="mt-2">
                <p className="text-sm text-gray-400 mb-2">Or type a custom role:</p>
                <input 
                  type="text" 
                  placeholder="e.g. Data Scientist, iOS Developer" 
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full p-4 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500 outline-none text-white transition-colors"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step 3: Difficulty + Start */}
        <AnimatePresence>
          {selectedRole && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Difficulty Level</h2>
                  <p className="text-sm text-gray-500">Choose your challenge level</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-10">
                {Object.entries(DIFFICULTY_CONFIG).map(([level, config]) => (
                  <motion.button
                    key={level}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setDifficulty(level)}
                    className={`p-5 rounded-2xl text-center transition-all duration-300 ${
                      difficulty === level
                        ? 'glass-card-static border-amber-500/50 bg-amber-500/5'
                        : 'glass-card'
                    }`}
                    style={difficulty === level ? { borderColor: 'rgba(245, 158, 11, 0.5)' } : {}}
                  >
                    <div className="text-2xl mb-2">{config.emoji}</div>
                    <div className="font-semibold capitalize mb-1">{level}</div>
                    <div className="text-xs text-gray-500">{config.desc}</div>
                  </motion.button>
                ))}
              </div>

              {/* Summary + Start */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card-static p-6 rounded-2xl mb-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <span className="font-semibold">Interview Summary</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Company</div>
                    <div className="font-semibold text-indigo-400">{selectedCompany}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Role</div>
                    <div className="font-semibold text-cyan-400">{selectedRole}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Difficulty</div>
                    <div className="font-semibold text-amber-400 capitalize">{difficulty}</div>
                  </div>
                </div>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStart}
                disabled={loading}
                className="btn-primary w-full text-lg py-4 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Starting Interview...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Start Interview
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
