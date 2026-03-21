import { DiaryEntry, AIReport, UserProfile, FortuneResult, AIFeedbackEntry } from "../types";

export const analyzeEntry = async (content: string, title: string, userMood: number): Promise<AIFeedbackEntry> => {
  const prompt = `
    # Role
    你是一位极具洞察力、温暖但偶尔犀利的心理与成长导师。
    
    # Task
    用户刚刚写了一篇日记，请根据内容进行深度分析。
    标题：${title}
    内容：${content}
    用户自评心情分数：${userMood}/10
    
    # Output Format
    必须严格返回以下 JSON 格式（简体中文），不要包含任何解释性文字：
    {
      "summary": "一句像弹幕一样的简短总结（20字以内），幽默且有哲理",
      "estimatedMood": 7, // 你认为用户真实的内心心情指数 (1-10)
      "analysis": "一句话点评用户的心情状态",
      "advice": "一条具体的、偏正面的改进建议或行动方向（温暖而犀利）"
    }
  `;

  try {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        prompt, 
        systemInstruction: "You are a helpful mentor. Output ONLY valid JSON." 
      })
    });

    if (!response.ok) throw new Error("Analysis failed");
    return await response.json() as AIFeedbackEntry;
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
    # Role
    你是一位精通周易八卦和西方占星术的神秘赛博算命师。
    
    # User Context
    名字：${profile.name}
    星座：${profile.zodiac}
    MBTI：${profile.mbti}
    
    # Task
    请根据以上信息，结合今日的宇宙能量，为用户算一卦。
    风格要求：幽默、毒舌但又有点道理、结合“探险/自然/编程”隐喻。
    
    # Output Format
    必须严格返回以下 JSON 格式（简体中文），不要包含任何解释性文字：
    {
      "luckLevel": "大吉/中平/诸事不宜等",
      "content": "一段2-3句话的运势解析，结合八卦方位和星座运势",
      "luckyItem": "一个意想不到的幸运物"
    }
  `;

  try {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        prompt, 
        systemInstruction: "You are a cyber fortune teller. Output ONLY valid JSON." 
      })
    });

    if (!response.ok) throw new Error("Fortune telling failed");
    return await response.json() as FortuneResult;

  } catch (error) {
    console.error("Fortune telling failed:", error);
    throw error;
  }
};

export const generateGrowthReport = async (entries: DiaryEntry[]): Promise<AIReport> => {
  if (!entries || entries.length === 0) {
    throw new Error("没有足够的日记进行分析。");
  }

  const entriesText = entries.map(e => `日期: ${e.date}, 自评心情: ${e.mood}/10, 标题: ${e.title}, 内容: ${e.content}`).join("\n---\n");

  const prompt = `
    # Task
    你是一位职业教练和个人成长导师。请分析用户 Echo 的以下日记内容。
    你的目标是提取关于她个人成长、情绪健康和职业发展的见解。
    
    # Output Format
    必须严格返回一个 JSON 对象（简体中文），不要包含任何解释性文字：
    {
      "sentimentTrend": [
        { "date": "YYYY-MM-DD", "score": 8, "summary": "有压力" }
      ],
      "topKeywords": [
        { "keyword": "关键词", "count": 85, "category": "Skill/Emotion/Topic" }
      ],
      "growthSummary": "成长总结段落",
      "keyLearnings": ["技能1", "技能2"],
      "careerAdvice": "职业建议"
    }

    # Diary Content
    ${entriesText}
  `;

  try {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        prompt, 
        systemInstruction: "You are a professional career coach and growth mentor. Output ONLY valid JSON." 
      })
    });

    if (!response.ok) throw new Error("AI Analysis Failed");

    const parsedData = await response.json();
    
    return {
      generatedAt: new Date().toISOString(),
      ...parsedData
    };

  } catch (error) {
    console.error("AI Analysis Failed:", error);
    throw error;
  }
};
