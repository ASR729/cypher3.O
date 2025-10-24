import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { InterviewConfig } from '@/types/interview';
import { SpeechService } from '@/utils/speechService';
import { useInterview } from '@/contexts/InterviewContext';
import { useAuth } from '@/contexts/AuthContext';
import { Play, Settings, User, Clock, Mic } from 'lucide-react';

interface InterviewSetupProps {
  onStartInterview: () => void;
}

const InterviewSetup: React.FC<InterviewSetupProps> = ({ onStartInterview }) => {
  const [config, setConfig] = useState<Partial<InterviewConfig>>({
    type: 'Job Interview',
    persona: 'Friendly/Supportive',
    duration: 'Medium (10-20 minutes)'
  });
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | undefined>();
  const { startInterview } = useInterview();
  const { user, logout } = useAuth();

  useEffect(() => {
    const loadVoices = () => {
      const voices = SpeechService.getAvailableVoices();
      setAvailableVoices(voices);
      // Select a default English voice
      const defaultVoice = voices.find(voice => voice.lang.startsWith('en')) || voices[0];
      setSelectedVoice(defaultVoice);
    };

    loadVoices();
    // Voices might load asynchronously
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const handleStartInterview = () => {
    if (config.type && config.persona && config.duration) {
      const fullConfig: InterviewConfig = {
        type: config.type,
        persona: config.persona,
        duration: config.duration,
        voice: selectedVoice
      };
      startInterview(fullConfig);
      onStartInterview();
    }
  };

  const testVoice = () => {
    if (selectedVoice) {
      SpeechService.speak("Hello! I'll be your interviewer today. Are you ready to begin?", selectedVoice);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Interview Setup</h1>
            <p className="text-gray-600 mt-2">Configure your interview experience</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
            </div>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Interview Configuration
              </CardTitle>
              <CardDescription>
                Customize your interview experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Interview Type */}
              <div className="space-y-2">
                <Label>Interview Type</Label>
                <Select
                  value={config.type}
                  onValueChange={(value) => setConfig(prev => ({ ...prev, type: value as InterviewConfig['type'] }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select interview type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Job Interview">Job Interview</SelectItem>
                    <SelectItem value="Technical Interview">Technical Interview</SelectItem>
                    <SelectItem value="Behavioral Interview">Behavioral Interview</SelectItem>
                    <SelectItem value="HR Interview">HR Interview</SelectItem>
                    <SelectItem value="General Practice">General Practice</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Interviewer Persona */}
              <div className="space-y-2">
                <Label>Interviewer Persona</Label>
                <Select
                  value={config.persona}
                  onValueChange={(value) => setConfig(prev => ({ ...prev, persona: value as InterviewConfig['persona'] }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select interviewer style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Friendly/Supportive">Friendly & Supportive</SelectItem>
                    <SelectItem value="Professional/Neutral">Professional & Neutral</SelectItem>
                    <SelectItem value="Challenging/Tough">Challenging & Tough</SelectItem>
                    <SelectItem value="Industry-specific">Industry-specific</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label>Interview Duration</Label>
                <Select
                  value={config.duration}
                  onValueChange={(value) => setConfig(prev => ({ ...prev, duration: value as InterviewConfig['duration'] }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Short (5-10 minutes)">Short (5-10 minutes)</SelectItem>
                    <SelectItem value="Medium (10-20 minutes)">Medium (10-20 minutes)</SelectItem>
                    <SelectItem value="Long (20-30 minutes)">Long (20-30 minutes)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Voice Selection */}
              <div className="space-y-2">
                <Label>Interviewer Voice</Label>
                <Select
                  value={selectedVoice?.name || ''}
                  onValueChange={(value) => {
                    const voice = availableVoices.find(v => v.name === value);
                    setSelectedVoice(voice);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select voice" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableVoices
                      .filter(voice => voice.lang.startsWith('en'))
                      .map((voice) => (
                        <SelectItem key={voice.name} value={voice.name}>
                          {voice.name} ({voice.lang})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={testVoice} className="w-full">
                  <Mic className="h-4 w-4 mr-2" />
                  Test Voice
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Preview</CardTitle>
              <CardDescription>
                Review your configuration before starting
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Type:</span>
                  <Badge variant="secondary">{config.type}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Persona:</span>
                  <Badge variant="secondary">{config.persona}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Duration:</span>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {config.duration}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Voice:</span>
                  <Badge variant="secondary">{selectedVoice?.name || 'Default'}</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">What to expect:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• AI-powered adaptive questioning</li>
                  <li>• Real-time emotion detection</li>
                  <li>• Voice and text input options</li>
                  <li>• Detailed performance feedback</li>
                </ul>
              </div>

              <Button 
                onClick={handleStartInterview} 
                className="w-full mt-6"
                disabled={!config.type || !config.persona || !config.duration}
              >
                <Play className="h-4 w-4 mr-2" />
                Start Interview
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetup;