import { DiaryEntry, UserProfile } from './types';

export const APP_NAME = "的打怪升级之旅";

export const DEFAULT_BACKGROUND_IMAGES = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1501854140884-074cf2b2b388?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519681393798-3828fb4090bb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=600&q=80',
];

export const DEFAULT_PROFILE: UserProfile = {
  name: "Echo",
  mbti: "INFP-T",
  birthday: "2000-01-01",
  zodiac: "摩羯座",
  hobbies: "徒步, 摄影, 发呆",
  education: "社会大学 摸鱼系",
  homeBackgroundImages: DEFAULT_BACKGROUND_IMAGES,
  socials: {
    instagram: "https://instagram.com",
    email: "mailto:hello@example.com"
  }
};

export const MOOD_PRESETS = [
  { label: '狂喜', icon: '🤩' },
  { label: '开心', icon: '😄' },
  { label: '平静', icon: '😌' },
  { label: '迷茫', icon: '😶‍🌫️' },
  { label: '疲惫', icon: '😫' },
  { label: '难过', icon: '😢' },
  { label: '紧张', icon: '😬' },
  { label: '焦虑', icon: '😰' },
  { label: '生气', icon: '😡' },
  { label: '期待', icon: '🙏' },
];

export const MOCK_ENTRIES: DiaryEntry[] = [
  {
    id: '1',
    date: '2023-10-05',
    title: '入职新公司的第一天',
    content: '今天是去这家科技初创公司报到的第一天。虽然很兴奋，但也非常紧张。团队主要使用 React 和 Node.js。虽然环境搭建花了一些时间，但我的导师非常乐于助人。感觉需要再补习一下 TypeScript 的知识了。',
    tags: ['实习', '学习', '紧张'],
    mood: 7,
    moodLabels: ['兴奋', '紧张'],
    images: ['https://picsum.photos/800/600?random=1'],
    isStarred: true,
    aiFeedback: {
      summary: "新兵入伍，道阻且长，加油！",
      advice: "多问问题，没关系的。",
      estimatedMood: 6,
      analysis: "紧张中带着期待。"
    }
  },
  {
    id: '2',
    date: '2023-10-12',
    title: '徒步雨崩村',
    content: '暂时从代码中抽离出来，去雨崩徒步。这里的雪山太壮观了。它提醒我，就像 Debug 一样，耐心是关键。清新的空气彻底净化了我的大脑。',
    tags: ['旅行', '自然', '反思'],
    mood: 10,
    moodLabels: ['狂喜', '平静'],
    images: ['https://picsum.photos/800/600?random=2', 'https://picsum.photos/800/600?random=12'],
    isStarred: true,
    aiFeedback: {
        summary: "山川湖海，是最好的除bug剂。",
        advice: "保持这种连接感。",
        estimatedMood: 10,
        analysis: "纯粹的快乐。"
    }
  },
  {
    id: '3',
    date: '2023-10-20',
    title: '项目上线失败复盘',
    content: '今天我们尝试发布 Beta 版本，但是服务器崩溃了。因为我写的代码里有一个内存泄漏的问题，我感到非常自责。虽然压力很大，但我学会了如何有效地使用性能分析工具。',
    tags: ['工作', '失败', '成长'],
    mood: 4,
    moodLabels: ['难过', '焦虑'],
    images: ['https://picsum.photos/800/600?random=3'],
    isStarred: false,
  },
  {
    id: '4',
    date: '2023-11-01',
    title: '掌握组件生命周期',
    content: '终于深刻理解了 React useEffect Hook 的原理。感觉就像掌握了超能力一样，我的代码现在干净多了。感觉自己越来越像一名真正的工程师了。',
    tags: ['编程', '成功', 'React'],
    mood: 9,
    moodLabels: ['开心'],
  }
];