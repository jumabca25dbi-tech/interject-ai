
import { Question, Candidate, AppView } from './types';

const STORAGE_KEY = 'secure_interview_v1';

interface State {
  questions: Question[];
  candidates: Candidate[];
  activeSecretCode: string;
  currentView: AppView;
  currentCandidateId?: string;
  isAdminAuthenticated: boolean;
  restTimeSeconds: number;
}

const initialState: State = {
  questions: [
    { id: '1', text: 'Tell us about yourself and your professional background.', durationSeconds: 60, order: 1 },
    { id: '2', text: 'What is your greatest technical achievement?', durationSeconds: 90, order: 2 },
    { id: '3', text: 'How do you handle conflict in a team environment?', durationSeconds: 60, order: 3 }
  ],
  candidates: [],
  activeSecretCode: '12345',
  currentView: AppView.LANDING,
  isAdminAuthenticated: false,
  restTimeSeconds: 5,
};

export const loadState = (): State => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return initialState;
};

export const saveState = (state: State) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
