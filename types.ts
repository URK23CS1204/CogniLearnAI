
export interface Question {
  id: string;
  text: string;
  codeSnippet?: string; 
  type: 'MCQ' | 'TRUE_FALSE' | 'SCENARIO' | 'CODING';
  options: string[];
  correctAnswer: string; 
  explanation: string;
}

export interface QuizSession {
  id: string;
  topic: string;
  date: string; 
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  score: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  questions?: Question[]; 
}

export interface TopicSummary {
  topic: string;
  content: string; // Markdown
  keyTakeaways: string[];
  keyPoints: string[]; 
  examEssentials: string[]; 
  roadmap: string[]; 
  deepDive: string; 
  misconceptions: string[]; 
}

export interface SavedTopic extends TopicSummary {
  id: string;
  savedAt: string;
}

export interface LearningInsight {
  readinessScore: number; 
  masteryPercentage: number; // NEW: Analysis of 100% study progress
  strengths: string[];
  weaknesses: string[];
  quizImprovementTips: string[]; // NEW: Specific quiz advice
  recommendations: string[];
  motivationalMessage: string;
}

export interface TeachBackResponse {
  score: number; 
  feedback: string;
  reExplanation: string; 
  audioText: string; 
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  LEARN = 'LEARN',
  QUIZ = 'QUIZ',
  ANALYTICS = 'ANALYTICS',
}
