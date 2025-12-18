export enum PageView {
  BASE_CAMP = 'BASE_CAMP', // Home
  TRAIL_LOGS = 'TRAIL_LOGS', // Diary
  SUMMIT_VIEWS = 'SUMMIT_VIEWS', // Analysis
  RADIO_TOWER = 'RADIO_TOWER', // Profile/Contact
}

export interface SocialLinks {
  instagram?: string;
  linkedin?: string;
  email?: string;
  wechat?: string;     // New
  qq?: string;         // New
  xiaohongshu?: string;// New
  bilibili?: string;   // New
  weibo?: string;      // New
}

export interface UserProfile {
  name: string;
  avatar?: string;
  mbti: string;
  birthday: string;
  zodiac: string;
  hobbies: string;
  education: string;
  homeBackgroundImages: string[];
  socials: SocialLinks;
}

export interface AIFeedbackEntry {
  summary: string; // 智能总结（弹幕内容）
  advice: string; // 改进建议
  estimatedMood: number; // AI评估的真实心情 (1-10)
  analysis: string; // 简短分析（口是心非检测）
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  tags: string[];
  mood: number; // 1-10 (Score for charting)
  moodLabels: string[]; // CHANGED: Array of mood strings
  images?: string[]; // Base64 strings
  isStarred?: boolean; // 星标
  aiFeedback?: AIFeedbackEntry; // AI Analysis result
}

export interface SentimentPoint {
  date: string;
  score: number;
  summary: string;
}

export interface KeywordMetric {
  keyword: string;
  count: number;
  category: string; // 'Skill', 'Emotion', 'Topic'
}

export interface AIReport {
  generatedAt: string;
  growthSummary: string;
  keyLearnings: string[];
  sentimentTrend: SentimentPoint[];
  topKeywords: KeywordMetric[];
  careerAdvice: string;
}

export interface FortuneResult {
  luckLevel: string; // e.g. "大吉", "小凶"
  content: string;
  luckyItem: string;
}

export enum LoadState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR
}