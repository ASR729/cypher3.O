import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { InterviewProvider } from '@/contexts/InterviewContext';
import { Toaster } from '@/components/ui/toaster';
import LoginPage from '@/components/LoginPage';
import InterviewSetup from '@/components/InterviewSetup';
import InterviewInterface from '@/components/InterviewInterface';
import InterviewReport from '@/components/InterviewReport';

type AppState = 'setup' | 'interview' | 'report';

const AppContent: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('setup');
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  switch (appState) {
    case 'setup':
      return <InterviewSetup onStartInterview={() => setAppState('interview')} />;
    case 'interview':
      return <InterviewInterface onEndInterview={() => setAppState('report')} />;
    case 'report':
      return <InterviewReport onBackToSetup={() => setAppState('setup')} />;
    default:
      return <InterviewSetup onStartInterview={() => setAppState('interview')} />;
  }
};

function App() {
  return (
    <AuthProvider>
      <InterviewProvider>
        <AppContent />
        <Toaster />
      </InterviewProvider>
    </AuthProvider>
  );
}

export default App;