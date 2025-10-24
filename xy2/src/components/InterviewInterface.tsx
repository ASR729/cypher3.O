import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useInterview } from '@/contexts/InterviewContext';
import { useAuth } from '@/contexts/AuthContext';
import { SpeechService } from '@/utils/speechService';
import { EmotionDetector, InterviewEngine } from '@/utils/interviewEngine';
import { EmotionState, Message } from '@/types/interview';
import { 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  User, 
  Bot,
  Clock,
  Activity,
  StopCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface InterviewInterfaceProps {
  onEndInterview: () => void;
}

const InterviewInterface: React.FC<InterviewInterfaceProps> = ({ onEndInterview }) => {
  const [currentInput, setCurrentInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<Date>(new Date());
  
  const { currentSession, addMessage, updateEmotion, endInterview } = useInterview();
  const { user } = useAuth();
  const { toast } = useToast();

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages]);

  // Initial greeting
  useEffect(() => {
    if (currentSession && currentSession.messages.length === 0) {
      const greeting = getInitialGreeting();
      addMessage(greeting, 'interviewer');
      speakMessage(greeting);
    }
  }, [currentSession]);

  const getInitialGreeting = (): string => {
    const persona = currentSession?.config.persona;
    const greetings = {
      'Friendly/Supportive': "Hello! I'm excited to chat with you today. Let's start with something easy - tell me a bit about yourself.",
      'Professional/Neutral': "Good day. Thank you for taking the time to speak with me. Let's begin with you telling me about your background.",
      'Challenging/Tough': "Welcome. I hope you're prepared for some challenging questions today. Let's start - walk me through your qualifications.",
      'Industry-specific': "Hello, and welcome to today's interview. I'm looking forward to discussing your experience in detail."
    };
    return greetings[persona || 'Professional/Neutral'];
  };

  const speakMessage = async (text: string) => {
    if (!currentSession?.config.voice) return;
    
    setIsSpeaking(true);
    try {
      await SpeechService.speak(text, currentSession.config.voice);
    } catch (error) {
      console.error('Speech error:', error);
    } finally {
      setIsSpeaking(false);
    }
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim() || !currentSession) return;

    const message = currentInput.trim();
    setCurrentInput('');

    // Detect emotion from text
    const emotion = EmotionDetector.detectEmotion(message);
    updateEmotion(emotion);

    // Add candidate message
    addMessage(message, 'candidate', emotion);

    // Generate interviewer response
    setTimeout(() => {
      generateInterviewerResponse(message, emotion);
    }, 1000);
  };

  const generateInterviewerResponse = (candidateResponse: string, emotion: EmotionState) => {
    if (!currentSession) return;

    let response: string;
    
    // Decide whether to ask follow-up or next question
    const shouldFollowUp = Math.random() > 0.6; // 40% chance of follow-up
    
    if (shouldFollowUp && questionCount > 0) {
      response = InterviewEngine.generateFollowUp(candidateResponse, emotion);
    } else {
      response = InterviewEngine.getNextQuestion(
        currentSession.config.type,
        currentSession.config.persona,
        emotion,
        questionCount
      );
      setQuestionCount(prev => prev + 1);
    }

    addMessage(response, 'interviewer');
    speakMessage(response);
  };

  const startListening = async () => {
    try {
      setIsListening(true);
      const transcript = await SpeechService.startListening();
      setCurrentInput(transcript);
      
      // Auto-detect emotion from speech (mock implementation)
      const emotion = EmotionDetector.detectEmotion(transcript);
      updateEmotion(emotion);
      
      toast({
        title: "Speech captured",
        description: "You can edit the text before sending.",
      });
    } catch (error) {
      toast({
        title: "Speech recognition failed",
        description: "Please try again or use text input.",
        variant: "destructive",
      });
    } finally {
      setIsListening(false);
    }
  };

  const stopListening = () => {
    SpeechService.stopListening();
    setIsListening(false);
  };

  const stopSpeaking = () => {
    SpeechService.stopSpeaking();
    setIsSpeaking(false);
  };

  const handleEndInterview = () => {
    endInterview();
    onEndInterview();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getEmotionColor = (emotion: EmotionState): string => {
    switch (emotion) {
      case 'confident': return 'bg-green-100 text-green-800';
      case 'nervous': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getEmotionIcon = (emotion: EmotionState): string => {
    switch (emotion) {
      case 'confident': return '😊';
      case 'nervous': return '😰';
      default: return '😐';
    }
  };

  if (!currentSession) {
    return <div>No active interview session</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Interview in Progress</h1>
            <div className="flex items-center gap-4 mt-2">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(timeElapsed)}
              </Badge>
              <Badge variant="secondary">{currentSession.config.type}</Badge>
              <Badge variant="secondary">{currentSession.config.persona}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`flex items-center gap-1 ${getEmotionColor(currentSession.currentEmotion)}`}>
              <Activity className="h-3 w-3" />
              {getEmotionIcon(currentSession.currentEmotion)} {currentSession.currentEmotion}
            </Badge>
            <Button variant="destructive" onClick={handleEndInterview}>
              <StopCircle className="h-4 w-4 mr-2" />
              End Interview
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  Interview Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                  {currentSession.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'candidate' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.sender === 'candidate'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {message.sender === 'candidate' ? (
                            <User className="h-4 w-4" />
                          ) : (
                            <Bot className="h-4 w-4" />
                          )}
                          <span className="text-xs opacity-75">
                            {message.sender === 'candidate' ? user?.name : 'Interviewer'}
                          </span>
                          {message.emotion && (
                            <span className="text-xs">
                              {getEmotionIcon(message.emotion)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm">{message.content}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="space-y-3">
                  <Textarea
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    placeholder="Type your response or use the microphone..."
                    className="min-h-[80px]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={isListening ? stopListening : startListening}
                      variant={isListening ? "destructive" : "outline"}
                      size="sm"
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-4 w-4 mr-2" />
                          Stop Listening
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2" />
                          Voice Input
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={isSpeaking ? stopSpeaking : () => {}}
                      variant="outline"
                      size="sm"
                      disabled={!isSpeaking}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="h-4 w-4 mr-2" />
                          Stop Speaking
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 mr-2" />
                          Audio Ready
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={handleSendMessage}
                      disabled={!currentInput.trim()}
                      className="ml-auto"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Panel */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Interview Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Progress</span>
                    <span>{questionCount}/8 questions</span>
                  </div>
                  <Progress value={(questionCount / 8) * 100} />
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Current Emotion</h4>
                  <Badge className={`w-full justify-center ${getEmotionColor(currentSession.currentEmotion)}`}>
                    {getEmotionIcon(currentSession.currentEmotion)} {currentSession.currentEmotion}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Tips</h4>
                  <div className="text-xs text-gray-600 space-y-1">
                    {currentSession.currentEmotion === 'nervous' && (
                      <p>• Take deep breaths and speak slowly</p>
                    )}
                    {currentSession.currentEmotion === 'confident' && (
                      <p>• Great confidence! Keep it up</p>
                    )}
                    <p>• Use specific examples in your answers</p>
                    <p>• Ask questions to show engagement</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  Pause Interview
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  Repeat Question
                </Button>
                <Button variant="destructive" size="sm" className="w-full" onClick={handleEndInterview}>
                  End Interview
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewInterface;