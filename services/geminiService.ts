
import { GoogleGenAI, Type } from "@google/genai";
import { Question, TopicSummary, LearningInsight, QuizSession, TeachBackResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

const MODEL_FAST = "gemini-3-flash-preview";
const MODEL_REASONING = "gemini-3-pro-preview";

export const generateTopicSummary = async (topic: string, language: string = "English"): Promise<TopicSummary> => {
  const prompt = `
    You are an elite academic tutor. Provide an EXHAUSTIVE, high-depth, and extremely detailed master summary of the topic: "${topic}".
    
    CRITICAL RULES:
    1. EXPLAIN FULLY: Do not provide brief overviews. Every section must be rich with detail, examples, and technical depth.
    2. TEXTBOOK DEPTH: Provide the equivalent of a full textbook chapter's worth of core information.
    3. LANGUAGE: The entire response MUST be in ${language}.
    
    Structure the response:
    - Content: A multi-paragraph, exhaustive explanation of the topic.
    - Key Takeaways: High-level essential conclusions.
    - Key Points: Granular technical/conceptual foundations.
    - Exam Essentials: Crucial facts, formulas, or dates for testing.
    - Learning Roadmap: A detailed 5-step path to achieving 100% mastery.
    - Deep Dive: Advanced technical context or historical evolution.
    - Misconceptions: Common mistakes students make.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      content: { type: Type.STRING },
      keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
      keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
      examEssentials: { type: Type.ARRAY, items: { type: Type.STRING } },
      roadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
      deepDive: { type: Type.STRING },
      misconceptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["topic", "content", "keyTakeaways", "keyPoints", "examEssentials", "roadmap", "deepDive", "misconceptions"],
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: `You are an expert AI Professor. Your goal is to explain topics FULLY and CLEARLY in ${language}. Never be brief. Always use formal academic script.`,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as TopicSummary;
  } catch (error) {
    console.error("Summary generation failed:", error);
    throw error;
  }
};

export const generateLearningInsight = async (history: QuizSession[], language: string = "English"): Promise<LearningInsight> => {
  if (history.length === 0) {
    return {
      readinessScore: 0,
      masteryPercentage: 0,
      strengths: [],
      weaknesses: ["No data available"],
      quizImprovementTips: ["Take your first quiz to begin analysis."],
      recommendations: ["Select a topic from the library."],
      motivationalMessage: "Welcome to CogniLearn!",
    };
  }

  const historySummary = history.map(h => ({
    topic: h.topic,
    score: h.score,
    total: h.totalQuestions,
    difficulty: h.difficulty
  })).slice(-15);

  const prompt = `
    Analyze this student's learning data: ${JSON.stringify(historySummary)}.
    
    TASKS:
    1. Calculate an "Overall Mastery Percentage" (0-100%) reflecting their progress across all topics.
    2. Provide 3 specific "Quiz Improvement Tips" based on their performance patterns.
    3. The entire report must be in ${language}.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      readinessScore: { type: Type.NUMBER },
      masteryPercentage: { type: Type.NUMBER },
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      quizImprovementTips: { type: Type.ARRAY, items: { type: Type.STRING } },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
      motivationalMessage: { type: Type.STRING },
    },
    required: ["readinessScore", "masteryPercentage", "strengths", "weaknesses", "quizImprovementTips", "recommendations", "motivationalMessage"],
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_REASONING,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: `You are a learning data scientist. Provide analysis in ${language}.`,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No insight generated");
    return JSON.parse(text) as LearningInsight;
  } catch (error) {
    console.error("Insight generation failed:", error);
    throw error;
  }
};

export const generateQuiz = async (topic: string, difficulty: string, language: string = "English", count: number = 5): Promise<Question[]> => {
  const prompt = `
    Generate ${count} ${difficulty} level quiz questions on the topic: "${topic}".
    All questions, options, and explanations must be in ${language}.
  `;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        text: { type: Type.STRING },
        codeSnippet: { type: Type.STRING },
        type: { type: Type.STRING, enum: ["MCQ", "TRUE_FALSE", "SCENARIO", "CODING"] },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctAnswer: { type: Type.STRING },
        explanation: { type: Type.STRING },
      },
      required: ["id", "text", "type", "options", "correctAnswer", "explanation"],
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });
    const text = response.text;
    if (!text) throw new Error("No quiz data");
    return JSON.parse(text) as Question[];
  } catch (error) { throw error; }
};

export const evaluateExplanation = async (topic: string, userExplanation: string, language: string = "English"): Promise<TeachBackResponse> => {
  const prompt = `
    The student is explaining "${topic}" in ${language}. 
    User said: "${userExplanation}".
    Evaluate accuracy and provide a FULL, detailed re-explanation in ${language}.
  `;
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      score: { type: Type.NUMBER },
      feedback: { type: Type.STRING },
      reExplanation: { type: Type.STRING },
      audioText: { type: Type.STRING },
    },
    required: ["score", "feedback", "reExplanation", "audioText"],
  };
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: `You are a professor evaluating student understanding in ${language}. Always explain fully.`,
      },
    });
    const text = response.text;
    if (!text) throw new Error("No evaluation data");
    return JSON.parse(text) as TeachBackResponse;
  } catch (error) { throw error; }
};
