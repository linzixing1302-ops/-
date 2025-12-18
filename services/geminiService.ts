import { GoogleGenAI, Type } from "@google/genai";
import { DiaryEntry, AIReport, UserProfile, FortuneResult, AIFeedbackEntry } from "../types";

// Initialize the client
// Note: In a real production app, usage should be backend-proxied or strictly gated.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeEntry = async (content: string, title: string, userMood: number): Promise<AIFeedbackEntry> => {
  const prompt = `
    请扮演一位极具洞察力、温暖但偶尔犀利的心理与成长导师。
    
    用户刚刚写了一篇日记。
    标题：${title}
    内容：${content}
    用户自评心情分数：${userMood}/10
    
    请完成以下任务并返回 JSON (Simplified Chinese)：
    1. summary: 一句像弹幕一样的简短总结（20字以内），既要概括发生的事，也要有点幽默感或哲理。
    2. estimatedMood: 根据文字内容，你认为用户内心**真实**的心情指数是多少 (1-10)？(用于判断用户是否口是心非)。
    3. analysis: 一句话点评用户的心情状态（例如：“虽然你打分很高，但我感觉你字里行间透着焦虑” 或 “你的快乐溢于言表！”）。
    4. advice: 针对日记内容，给出一条具体的、偏正面的改进建议或行动方向（温暖而犀利）。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            estimatedMood: { type: Type.NUMBER },
            analysis: { type: Type.STRING },
            advice: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Analysis failed");
    return JSON.parse(text) as AIFeedbackEntry;
  } catch (error) {
    console.error("Entry analysis failed:", error);
    // Fallback
    return {
      summary: "信号塔正在维修中，未获取总结。",
      estimatedMood: userMood,
      analysis: "暂时无法连接到你的内心世界。",
      advice: "不管怎样，先喝杯水休息一下吧。"
    };
  }
};

export const generateDailyFortune = async (profile: UserProfile): Promise<FortuneResult> => {
  const prompt = `
    你是一位精通周易八卦和西方占星术的神秘赛博算命师。
    用户资料：
    名字：${profile.name}
    星座：${profile.zodiac}
    MBTI：${profile.mbti}
    
    请根据以上信息，结合今日的宇宙能量（随机生成），为用户算一卦。
    风格要求：幽默、毒舌但又有点道理、结合“探险/自然/编程”隐喻。
    
    请返回 JSON 格式 (Simplified Chinese)：
    {
      "luckLevel": "例如：大吉、诸事不宜、适合躺平、Bug体质爆发",
      "content": "一段2-3句话的运势解析，结合八卦方位和星座运势。",
      "luckyItem": "一个意想不到的幸运物（例如：绿色的回车键、一杯半糖奶茶）"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            luckLevel: { type: Type.STRING },
            content: { type: Type.STRING },
            luckyItem: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("星盘连接失败");
    return JSON.parse(text) as FortuneResult;

  } catch (error) {
    console.error("Fortune telling failed:", error);
    return {
      luckLevel: "中平",
      content: "云层太厚，信号塔接收不到宇宙能量。建议休息一下，喝口水再试。",
      luckyItem: "重启键"
    };
  }
};

export const generateGrowthReport = async (entries: DiaryEntry[]): Promise<AIReport> => {
  if (!entries || entries.length === 0) {
    throw new Error("没有足够的日记进行分析。");
  }

  const entriesText = entries.map(e => `日期: ${e.date}, 自评心情: ${e.mood}/10, 标题: ${e.title}, 内容: ${e.content}`).join("\n---\n");

  const prompt = `
    你是一位职业教练和个人成长导师。请分析用户 Echo 的以下日记内容。
    
    你的目标是提取关于她个人成长、情绪健康和职业发展的见解。
    
    请返回一个严格的 JSON 对象，所有文本字段必须使用简体中文 (Simplified Chinese)：
    
    1. sentimentTrend: 一个对象数组，包含 'date'（日期），'score'（基于文本估算的情绪分 1-10，或使用提供的心情分），以及一个简短的 'summary'（3个字的中文概要，如“有压力”、“很开心”）。
    2. topKeywords: 提取的关键主题/技能/情绪数组，包含 'keyword'（中文关键词），'count'（相关性分数 1-100），和 'category'（只能是 'Skill', 'Emotion', 或 'Topic'）。
    3. growthSummary: 一段关于她成长旅程的中文总结段落。
    4. keyLearnings: 她学到的具体硬技能或软技能列表（中文）。
    5. careerAdvice: 针对她当前挑战的一条具体中文建议。

    日记内容:
    ${entriesText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentimentTrend: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  summary: { type: Type.STRING }
                }
              }
            },
            topKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  count: { type: Type.NUMBER },
                  category: { type: Type.STRING }
                }
              }
            },
            growthSummary: { type: Type.STRING },
            keyLearnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            careerAdvice: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI 响应为空");

    const parsedData = JSON.parse(text);
    
    return {
      generatedAt: new Date().toISOString(),
      ...parsedData
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};