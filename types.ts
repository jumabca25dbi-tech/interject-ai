
export enum AppView {
  LANDING = 'LANDING',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  ADMIN_SETTINGS = 'ADMIN_SETTINGS',
  CANDIDATE_REGISTRATION = 'CANDIDATE_REGISTRATION',
  CANDIDATE_CONSENT = 'CANDIDATE_CONSENT',
  INTERVIEW_ROOM = 'INTERVIEW_ROOM',
  RESULTS_PAGE = 'RESULTS_PAGE'
}

export interface Question {
  id: string;
  text: string;
  durationSeconds: number;
  order: number;
}

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  age: number;
  cvFileName: string;
  photoUrl: string;
  secretCode: string;
  registrationDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'failed_malpractice' | 'failed_id_mismatch';
  interviewData?: InterviewData;
}

export interface InterviewData {
  startTime: string;
  endTime: string;
  transcripts: { questionId: string; transcript: string; durationUsed: number }[];
  malpracticeAlerts: string[];
  consentTimestamp: string;
  evaluationSummary?: string;
  videoUrl?: string;
  viewCount: number;
}

export interface AdminStats {
  totalCandidates: number;
  passedCount: number;
  failedCount: number;
  malpracticeCount: number;
  averageTime: number;
}
