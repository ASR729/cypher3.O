import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useInterview } from '@/contexts/InterviewContext';
import { useAuth } from '@/contexts/AuthContext';
import { 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Target, 
  Clock,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Home
} from 'lucide-react';

interface InterviewReportProps {
  onBackToSetup: () => void;
}

const InterviewReport: React.FC<InterviewReportProps> = ({ onBackToSetup }) => {
  const { currentSession } = useInterview();
  const { user } = useAuth();

  if (!currentSession?.report) {
    return <div>No report available</div>;
  }

  const { report } = currentSession;
  const duration = currentSession.endTime && currentSession.startTime 
    ? Math.floor((currentSession.endTime.getTime() - currentSession.startTime.getTime()) / 1000 / 60)
    : 0;

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (score >= 60) return <BarChart3 className="h-4 w-4 text-yellow-600" />;
    return <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-white rounded-full p-4 shadow-lg">
              <Award className="h-12 w-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Interview Complete!</h1>
          <p className="text-gray-600">Here's your detailed performance report, {user?.name}</p>
        </div>

        {/* Overall Score */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-6xl font-bold mb-2 text-blue-600">
                {Math.round(report.performanceMetrics.overallScore)}%
              </div>
              <p className="text-xl text-gray-600 mb-4">Overall Performance</p>
              <div className="max-w-md mx-auto">
                <Progress value={report.performanceMetrics.overallScore} className="h-3" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Performance Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(report.performanceMetrics).map(([key, value]) => {
                if (key === 'overallScore') return null;
                
                const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                const score = Math.round(value);
                
                return (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{label}</span>
                      <div className="flex items-center gap-2">
                        {getScoreIcon(score)}
                        <span className={`font-bold ${getScoreColor(score)}`}>
                          {score}%
                        </span>
                      </div>
                    </div>
                    <Progress value={score} className="h-2" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Interview Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Interview Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{duration}</div>
                  <div className="text-sm text-gray-600">Minutes</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{currentSession.messages.filter(m => m.sender === 'candidate').length}</div>
                  <div className="text-sm text-gray-600">Responses</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Interview Type:</span>
                  <Badge variant="secondary">{currentSession.config.type}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Interviewer Style:</span>
                  <Badge variant="secondary">{currentSession.config.persona}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Confidence Trend:</span>
                  <span className="text-sm text-gray-600">{report.confidenceTrend}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <CheckCircle className="h-5 w-5" />
                Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {report.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{strength}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <Target className="h-5 w-5" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {report.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{improvement}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Feedback */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Detailed Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{report.feedback}</p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Button onClick={onBackToSetup} size="lg">
            <Home className="h-4 w-4 mr-2" />
            Practice Again
          </Button>
          <Button variant="outline" size="lg" onClick={() => window.print()}>
            Download Report
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InterviewReport;