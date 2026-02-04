
import React, { useState, useEffect } from 'react';
import { AppView, Candidate, Question, AdminStats } from './types';
import { loadState, saveState } from './store';
import { LandingPage } from './pages/LandingPage';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { CandidateRegistration } from './pages/CandidateRegistration';
import { InterviewRoom } from './pages/InterviewRoom';
import { aiService } from './services/gemini';

const App: React.FC = () => {
  const [state, setState] = useState(loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const handleAdminLogin = (success: boolean) => {
    if (success) {
      setState(prev => ({ ...prev, isAdminAuthenticated: true, currentView: AppView.ADMIN_DASHBOARD }));
    }
  };

  const handleAdminLogout = () => {
    setState(prev => ({ ...prev, isAdminAuthenticated: false, currentView: AppView.ADMIN_LOGIN }));
  };

  const navigateTo = (view: AppView) => {
    setState(prev => ({ ...prev, currentView: view }));
  };

  const handleRegistrationComplete = (candidate: Candidate) => {
    setState(prev => ({
      ...prev,
      candidates: [...prev.candidates, candidate],
      currentCandidateId: candidate.id,
      currentView: AppView.CANDIDATE_CONSENT
    }));
  };

  const resetCandidateFlow = () => {
    setState(prev => ({
      ...prev,
      currentCandidateId: undefined,
      currentView: AppView.CANDIDATE_REGISTRATION
    }));
  };

  const startInterview = async () => {
    const candidate = state.candidates.find(c => c.id === state.currentCandidateId);
    await aiService.syncToWebhook('CONSENT_GIVEN_START_INTERVIEW', { email: candidate?.email });
    navigateTo(AppView.INTERVIEW_ROOM);
  };

  const renderView = () => {
    switch (state.currentView) {
      case AppView.LANDING:
        return <LandingPage onNext={() => navigateTo(AppView.CANDIDATE_REGISTRATION)} />;

      case AppView.ADMIN_LOGIN:
        return <AdminLogin onLogin={handleAdminLogin} onSwitchToCandidate={() => navigateTo(AppView.CANDIDATE_REGISTRATION)} />;
      
      case AppView.ADMIN_DASHBOARD:
        return (
          <AdminDashboard 
            candidates={state.candidates} 
            questions={state.questions}
            code={state.activeSecretCode}
            restTime={state.restTimeSeconds}
            onLogout={handleAdminLogout}
            onUpdateQuestions={(q) => setState(prev => ({ ...prev, questions: q }))}
            onUpdateCode={(c) => setState(prev => ({ ...prev, activeSecretCode: c }))}
            onUpdateRestTime={(t) => setState(prev => ({ ...prev, restTimeSeconds: t }))}
            onCandidateUpdate={(updated) => setState(prev => ({
              ...prev,
              candidates: prev.candidates.map(c => c.id === updated.id ? updated : c)
            }))}
          />
        );

      case AppView.CANDIDATE_REGISTRATION:
        return (
          <CandidateRegistration 
            validCode={state.activeSecretCode} 
            onComplete={handleRegistrationComplete}
            onBack={() => navigateTo(AppView.ADMIN_LOGIN)}
            onExit={() => navigateTo(AppView.LANDING)}
          />
        );

      case AppView.CANDIDATE_CONSENT:
        const candidate = state.candidates.find(c => c.id === state.currentCandidateId);
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
            <div className="max-w-xl w-full bg-white p-8 rounded-xl shadow-xl border border-gray-200">
              <h2 className="text-2xl font-bold text-primary mb-6">Candidate Consent & Declaration</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                I confirm this interview is taken by me personally. 
                I understand video/audio will be recorded. 
              </p>
              <div className="flex flex-col gap-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 accent-primary" id="consent-check" />
                  <span className="text-sm font-medium">I understand and accept all terms.</span>
                </label>
                <div className="flex gap-4 mt-4">
                   <button onClick={resetCandidateFlow} className="flex-1 border py-3 rounded-lg">Cancel</button>
                  <button 
                    onClick={() => {
                      const check = document.getElementById('consent-check') as HTMLInputElement;
                      if (check?.checked) startInterview();
                      else alert("You must provide consent to proceed.");
                    }}
                    className="flex-[2] bg-primary text-white py-3 rounded-lg font-semibold"
                  >
                    Start Secure Interview
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case AppView.INTERVIEW_ROOM:
        const currentCandidate = state.candidates.find(c => c.id === state.currentCandidateId);
        if (!currentCandidate) return <div>Error: Candidate not found</div>;
        return (
          <InterviewRoom 
            candidate={currentCandidate}
            questions={state.questions}
            restTimeSeconds={state.restTimeSeconds}
            onExit={resetCandidateFlow}
            onComplete={(updatedCandidate) => {
              setState(prev => ({
                ...prev,
                candidates: prev.candidates.map(c => c.id === updatedCandidate.id ? updatedCandidate : c),
                currentView: AppView.RESULTS_PAGE
              }));
            }}
          />
        );

      case AppView.RESULTS_PAGE:
        return <ResultsView onComplete={() => navigateTo(AppView.LANDING)} />;

      default:
        return <div>Unknown view</div>;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderView()}
    </div>
  );
};

const ResultsView: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  useEffect(() => {
    aiService.syncToWebhook('RESULTS_PAGE_SHOWN', { message: 'Candidate finished the flow' });
    const timer = setTimeout(() => onComplete(), 5000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050806] p-6 relative overflow-hidden">
      <div className="relative bg-[#0d150e]/90 backdrop-blur-3xl p-12 rounded-[2.5rem] shadow-2xl text-center">
        <h1 className="text-3xl font-black text-white mb-4">Session Finished</h1>
        <p className="text-gray-400 text-xs">Your data has been securely transmitted.</p>
        <div className="mt-8 h-1 w-full bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 animate-[progress_5s_linear_forwards]"></div>
        </div>
      </div>
      <style>{`@keyframes progress { from { width: 0%; } to { width: 100%; } }`}</style>
    </div>
  );
};

export default App;
