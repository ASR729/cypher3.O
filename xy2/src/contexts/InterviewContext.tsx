import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { InterviewSession, InterviewConfig, Message, EmotionState, InterviewReport, PerformanceMetrics } from '@/types/interview';

interface InterviewContextType {
  currentSession: InterviewSession | null;
  startInterview: (config: InterviewConfig) => void;
  endInterview: () => void;
  addMessage: (content: string, sender: 'interviewer' | 'candidate', emotion?: EmotionState) => void;
  updateEmotion: (emotion: EmotionState) => void;
  generateReport: () => InterviewReport;
  isInterviewActive: boolean;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

interface InterviewProviderProps {
  children: ReactNode;
}

export const InterviewProvider: React.FC<InterviewProviderProps> = ({ children }) => {
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);

  const startInterview = useCallback((config: InterviewConfig) => {
    const session: InterviewSession = {
      id: Date.now().toString(),
      config,
      messages: [],
      startTime: new Date(),
      currentEmotion: 'neutral'
    };
    setCurrentSession(session);
  }, []);

  const endInterview = useCallback(() => {
    if (currentSession) {
      const report = generateReport();
      setCurrentSession(prev => prev ? {
        ...prev,
        endTime: new Date(),
        report
      } : null);
    }
  }, [currentSession]);

  const addMessage = useCallback((content: string, sender: 'interviewer' | 'candidate', emotion?: EmotionState) => {
    if (!currentSession) return;

    const message: Message = {
      id: Date.now().toString(),
      sender,
      content,
      timestamp: new Date(),
      emotion
    };

    setCurrentSession(prev => prev ? {
      ...prev,
      messages: [...prev.messages, message]
    } : null);
  }, [currentSession]);

  const updateEmotion = useCallback((emotion: EmotionState) => {
    setCurrentSession(prev => prev ? {
      ...prev,
      currentEmotion: emotion
    } : null);
  }, []);

  const generateReport = useCallback((): InterviewReport => {
    if (!currentSession) {
      return {
        strengths: [],
        improvements: [],
        confidenceTrend: '',
        performanceMetrics: {
          communicationClarity: 0,
          technicalAccuracy: 0,
          confidenceLevel: 0,
          relevanceOfAnswers: 0,
          responseTime: 0,
          overallScore: 0
        },
        feedback: ''
      };
    }

    const candidateMessages = currentSession.messages.filter(m => m.sender === 'candidate');
    const emotionCounts = candidateMessages.reduce((acc, msg) => {
      if (msg.emotion) {
        acc[msg.emotion] = (acc[msg.emotion] || 0) + 1;
      }
      return acc;
    }, {} as Record<EmotionState, number>);

    // Calculate performance metrics based on messages and emotions
    const confidenceScore = (emotionCounts.confident || 0) / candidateMessages.length * 100;
    const nervousScore = (emotionCounts.nervous || 0) / candidateMessages.length * 100;
    
    const performanceMetrics: PerformanceMetrics = {
      communicationClarity: Math.max(70, 90 - nervousScore),
      technicalAccuracy: Math.random() * 30 + 70, // Mock calculation
      confidenceLevel: confidenceScore,
      relevanceOfAnswers: Math.random() * 20 + 75, // Mock calculation
      responseTime: Math.random() * 15 + 80, // Mock calculation
      overallScore: 0
    };

    performanceMetrics.overallScore = (
      performanceMetrics.communicationClarity +
      performanceMetrics.technicalAccuracy +
      performanceMetrics.confidenceLevel +
      performanceMetrics.relevanceOfAnswers +
      performanceMetrics.responseTime
    ) / 5;

    const strengths: string[] = [];
    const improvements: string[] = [];

    if (performanceMetrics.communicationClarity > 80) {
      strengths.push('Clear and articulate communication');
    } else {
      improvements.push('Work on communication clarity and structure');
    }

    if (performanceMetrics.confidenceLevel > 70) {
      strengths.push('Demonstrated confidence throughout the interview');
    } else {
      improvements.push('Build confidence through practice and preparation');
    }

    if (performanceMetrics.technicalAccuracy > 75) {
      strengths.push('Strong technical knowledge and accuracy');
    } else {
      improvements.push('Review technical concepts and practice problem-solving');
    }

    const confidenceTrend = nervousScore > 50 ? 'Started nervous but showed improvement' :
                          confidenceScore > 60 ? 'Maintained consistent confidence' :
                          'Showed steady confidence building throughout';

    const feedback = `Overall performance: ${performanceMetrics.overallScore.toFixed(0)}%. ${
      performanceMetrics.overallScore > 80 ? 'Excellent interview performance!' :
      performanceMetrics.overallScore > 70 ? 'Good interview with room for improvement.' :
      'Consider more practice to build confidence and technical skills.'
    }`;

    return {
      strengths,
      improvements,
      confidenceTrend,
      performanceMetrics,
      feedback
    };
  }, [currentSession]);

  const isInterviewActive = currentSession !== null && !currentSession.endTime;

  return (
    <InterviewContext.Provider value={{
      currentSession,
      startInterview,
      endInterview,
      addMessage,
      updateEmotion,
      generateReport,
      isInterviewActive
    }}>
      {children}
    </InterviewContext.Provider>
  );
};