import { EmotionState } from '@/types/interview';

export class EmotionDetector {
  // Mock emotion detection - in real implementation, this would use OpenAI API
  static detectEmotion(text: string): EmotionState {
    const lowerText = text.toLowerCase();
    
    // Simple keyword-based emotion detection
    const nervousKeywords = ['um', 'uh', 'i think', 'maybe', 'not sure', 'i guess', 'probably'];
    const confidentKeywords = ['definitely', 'absolutely', 'certainly', 'i know', 'i am confident', 'sure', 'yes'];
    
    const nervousCount = nervousKeywords.filter(keyword => lowerText.includes(keyword)).length;
    const confidentCount = confidentKeywords.filter(keyword => lowerText.includes(keyword)).length;
    
    if (confidentCount > nervousCount && confidentCount > 0) {
      return 'confident';
    } else if (nervousCount > 0) {
      return 'nervous';
    }
    
    return 'neutral';
  }

  // Analyze speech patterns for emotion (mock implementation)
  static analyzeAudioEmotion(audioData: ArrayBuffer): EmotionState {
    // In real implementation, this would analyze audio features
    // For now, return random emotion weighted towards neutral
    const emotions: EmotionState[] = ['neutral', 'neutral', 'confident', 'nervous'];
    return emotions[Math.floor(Math.random() * emotions.length)];
  }
}

export class InterviewEngine {
  private static questions = {
    'Job Interview': {
      'Friendly/Supportive': [
        "Tell me about yourself and what brings you here today.",
        "What interests you most about this role?",
        "Can you share an example of a project you're proud of?",
        "What are your career goals for the next few years?",
        "How do you handle challenges in the workplace?"
      ],
      'Professional/Neutral': [
        "Walk me through your professional background.",
        "What qualifications make you suitable for this position?",
        "Describe your experience with relevant technologies or skills.",
        "How do you prioritize tasks when managing multiple projects?",
        "What questions do you have about our company or role?"
      ],
      'Challenging/Tough': [
        "Why should we hire you over other candidates?",
        "What's your biggest professional weakness?",
        "Describe a time when you failed and how you handled it.",
        "How do you handle criticism from supervisors?",
        "Where do you see yourself in 5 years, and how does this role fit?"
      ]
    },
    'Technical Interview': {
      'Friendly/Supportive': [
        "Let's start with something comfortable - tell me about your favorite programming language.",
        "Can you walk me through how you would approach solving a coding problem?",
        "What's a technical concept you've learned recently that excited you?",
        "How do you stay updated with new technologies?",
        "Can you explain a complex technical concept in simple terms?"
      ],
      'Professional/Neutral': [
        "Explain the difference between synchronous and asynchronous programming.",
        "How would you optimize a slow-performing database query?",
        "Describe your experience with version control systems.",
        "What testing methodologies do you use in your development process?",
        "How do you ensure code quality in your projects?"
      ],
      'Challenging/Tough': [
        "Design a system that can handle 1 million concurrent users.",
        "What's the time complexity of your last algorithm implementation?",
        "How would you debug a production issue with minimal information?",
        "Explain a time when you had to learn a new technology under pressure.",
        "What's the most complex technical problem you've solved?"
      ]
    },
    'Behavioral Interview': [
      "Tell me about a time when you had to work with a difficult team member.",
      "Describe a situation where you had to meet a tight deadline.",
      "Give me an example of when you showed leadership.",
      "How do you handle conflict in the workplace?",
      "Tell me about a time when you had to adapt to change."
    ]
  };

  static getNextQuestion(
    interviewType: string,
    persona: string,
    currentEmotion: EmotionState,
    questionCount: number
  ): string {
    const typeQuestions = this.questions[interviewType as keyof typeof this.questions];
    
    if (!typeQuestions) {
      return "Thank you for your time. Do you have any questions for me?";
    }

    let questions: string[];
    if (Array.isArray(typeQuestions)) {
      questions = typeQuestions;
    } else {
      questions = typeQuestions[persona as keyof typeof typeQuestions] || [];
    }

    if (questionCount >= questions.length) {
      return "Thank you for your responses. Do you have any questions for me?";
    }

    let question = questions[questionCount];

    // Adapt question based on emotion
    if (currentEmotion === 'nervous' && persona !== 'Challenging/Tough') {
      question = this.makeQuestionMoreSupportive(question);
    } else if (currentEmotion === 'confident' && persona === 'Challenging/Tough') {
      question = this.makeQuestionMoreChallenging(question);
    }

    return question;
  }

  private static makeQuestionMoreSupportive(question: string): string {
    const supportivePrefixes = [
      "Take your time with this one - ",
      "No pressure, but ",
      "When you're ready, ",
      "I'd love to hear about "
    ];
    const prefix = supportivePrefixes[Math.floor(Math.random() * supportivePrefixes.length)];
    return prefix + question.toLowerCase();
  }

  private static makeQuestionMoreChallenging(question: string): string {
    const challengingPrefixes = [
      "Let's dive deeper - ",
      "Building on that, ",
      "Now for a tougher one - ",
      "I'm curious about "
    ];
    const prefix = challengingPrefixes[Math.floor(Math.random() * challengingPrefixes.length)];
    return prefix + question.toLowerCase();
  }

  static generateFollowUp(response: string, emotion: EmotionState): string {
    const followUps = {
      nervous: [
        "That's a great start. Can you tell me more about that?",
        "I can see you're thinking carefully about this. What else comes to mind?",
        "You're doing well. Could you expand on that point?",
        "Take your time. What other aspects would you like to mention?"
      ],
      neutral: [
        "Interesting. Can you provide a specific example?",
        "That makes sense. How did you approach that situation?",
        "Good point. What was the outcome?",
        "I see. What did you learn from that experience?"
      ],
      confident: [
        "Excellent. What challenges did you face in that process?",
        "That's impressive. How would you handle it differently next time?",
        "Great example. What metrics did you use to measure success?",
        "Strong answer. How did that experience shape your approach?"
      ]
    };

    const options = followUps[emotion];
    return options[Math.floor(Math.random() * options.length)];
  }
}