export interface User {
  id: string;
  email: string;
  name: string;
}

export interface InterviewConfig {
  type: 'Job Interview' | 'Technical Interview' | 'Behavioral Interview' | 'HR Interview' | 'General Practice';
  persona: 'Friendly/Supportive' | 'Professional/Neutral' | 'Challenging/Tough' | 'Industry-specific';
  duration: 'Short (5-10 minutes)' | 'Medium (10-20 minutes)' | 'Long (20-30 minutes)';
  voice?: SpeechSynthesisVoice;
}

export interface Message {
  id: string;
  sender: 'interviewer' | 'candidate';
  content: string;
  timestamp: Date;
  emotion?: EmotionState;
}

export type EmotionState = 'nervous' | 'neutral' | 'confident';

export interface PerformanceMetrics {
  communicationClarity: number;
  technicalAccuracy: number;
  confidenceLevel: number;
  relevanceOfAnswers: number;
  responseTime: number;
  overallScore: number;
}

export interface InterviewReport {
  strengths: string[];
  improvements: string[];
  confidenceTrend: string;
  performanceMetrics: PerformanceMetrics;
  feedback: string;
}

export interface InterviewSession {
  id: string;
  config: InterviewConfig;
  messages: Message[];
  startTime: Date;
  endTime?: Date;
  currentEmotion: EmotionState;
  report?: InterviewReport;
}