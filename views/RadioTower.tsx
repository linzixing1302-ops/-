import React, { useState } from 'react';
import { UserProfile, LoadState, FortuneResult } from '../types';
import { generateDailyFortune } from '../services/geminiService';
import { Github, Linkedin, Mail, Edit2, Save, Sparkles, Dna, Calendar, Star, GraduationCap, Gamepad2, Loader2, Camera, Instagram, MessageCircle, MessageSquare, BookHeart, Tv, Eye } from 'lucide-react';

interface RadioTowerProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const RadioTower: React.FC<RadioTowerProps> = ({ userProfile, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfile>(userProfile);
  
  // Fortune State
  const [fortune, setFortune] = useState<FortuneResult | null>(null);
  const [fortuneState, setFortuneState] = useState<LoadState>(LoadState.IDLE);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSocialChange = (key: keyof UserProfile['socials'], value: string) => {
     setFormData(prev => ({
         ...prev,
         socials: {
             ...prev.socials,
             [key]: value
         }
     }));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setFormData(prev => ({ ...prev, avatar: reader.result as string }));
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSave = () => {
    onUpdateProfile(formData);
    setIsEditing(false);
  };

  const handleFortune = async () => {
    setFortuneState(LoadState.LOADING);
    setFortune(null); // Clear previous fortune
    try {
      const result = await generateDailyFortune(formData);
      setFortune(result);
      setFortuneState(LoadState.SUCCESS);
    } catch (e) {
      console.error("Fortune error:", e);
      setFortuneState(LoadState.ERROR);
      // Fallback if the API fails
      setFortune({
        luckLevel: "中平",
        content: "星象仪暂时失灵，宇宙信号微弱。也许这是让你静心思考的暗示。",
        luckyItem: "一杯温热的白开水"
      });
    }
  };

  const avatarSrc = formData.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${formData.name}`;

  return (
    <div className="pb-24 pt-12 px-4 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-nature-text mb-8 text-center">人类观察室</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative">
                {/* Cover Image Mock */}
                <div className="h-32 bg-gradient-to-r from-emerald-200 to-sky-200"></div>
                
                <div className="px-8 pb-8 relative">
                    {/* Avatar */}
                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-md absolute -top-12 bg-white flex items-center justify-center text-4xl overflow-hidden group">
                        <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                        {isEditing && (
                            <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="text-white" size={24} />
                                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                            </label>
                        )}
                    </div>

                    <div className="flex justify-end mt-4">
                        {isEditing ? (
                            <button onClick={handleSave} className="flex items-center px-4 py-2 bg-nature-primary text-white rounded-full text-sm font-bold shadow-md hover:bg-sky-600 transition-all">
                                <Save size={16} className="mr-2" /> 保存档案
                            </button>
                        ) : (
                            <button onClick={() => setIsEditing(true)} className="flex items-center px-4 py-2 bg-slate-100 text-slate-600 rounded-full text-sm font-bold hover:bg-slate-200 transition-all">
                                <Edit2 size={16} className="mr-2" /> 修改资料
                            </button>
                        )}
                    </div>

                    {isEditing ? (
                        <div className="mt-6 space-y-4 animate-fade-in">
                            <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-4">基础信息</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">昵称</label>
                                    <input name="name" value={formData.name} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">MBTI</label>
                                    <input name="mbti" value={formData.mbti} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">生日</label>
                                    <input name="birthday" type="date" value={formData.birthday} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">星座</label>
                                    <select name="zodiac" value={formData.zodiac} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none">
                                        {['白羊座','金牛座','双子座','巨蟹座','狮子座','处女座','天秤座','天蝎座','射手座','摩羯座','水瓶座','双鱼座'].map(z => <option key={z} value={z}>{z}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">教育经历</label>
                                <input name="education" value={formData.education} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">爱好</label>
                                <input name="hobbies" value={formData.hobbies} onChange={handleInputChange} className="w-full p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none" />
                            </div>

                             <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mt-6 mb-4">社交账号链接</h3>
                             <div className="space-y-3">
                                 <SocialInput icon={MessageCircle} label="WeChat" color="text-green-500" value={formData.socials?.wechat} onChange={(v) => handleSocialChange('wechat', v)} />
                                 <SocialInput icon={MessageSquare} label="QQ" color="text-blue-400" value={formData.socials?.qq} onChange={(v) => handleSocialChange('qq', v)} />
                                 <SocialInput icon={BookHeart} label="小红书" color="text-rose-500" value={formData.socials?.xiaohongshu} onChange={(v) => handleSocialChange('xiaohongshu', v)} />
                                 <SocialInput icon={Tv} label="Bilibili" color="text-pink-400" value={formData.socials?.bilibili} onChange={(v) => handleSocialChange('bilibili', v)} />
                                 <SocialInput icon={Eye} label="微博" color="text-yellow-500" value={formData.socials?.weibo} onChange={(v) => handleSocialChange('weibo', v)} />
                                 <SocialInput icon={Instagram} label="Instagram" color="text-purple-500" value={formData.socials?.instagram} onChange={(v) => handleSocialChange('instagram', v)} />
                                 <SocialInput icon={Linkedin} label="LinkedIn" color="text-blue-700" value={formData.socials?.linkedin} onChange={(v) => handleSocialChange('linkedin', v)} />
                                 <SocialInput icon={Mail} label="Email" color="text-slate-500" value={formData.socials?.email} onChange={(v) => handleSocialChange('email', v)} />
                             </div>
                        </div>
                    ) : (
                        <div className="mt-4">
                            <h2 className="text-2xl font-bold text-slate-900">{formData.name}</h2>
                            <p className="text-slate-500 text-sm mb-6 flex items-center">
                                <Dna size={14} className="mr-1" /> {formData.mbti}
                            </p>

                            <div className="space-y-3">
                                <InfoRow icon={Star} label="星座" value={formData.zodiac} />
                                <InfoRow icon={Calendar} label="生日" value={formData.birthday} />
                                <InfoRow icon={GraduationCap} label="教育" value={formData.education} />
                                <InfoRow icon={Gamepad2} label="爱好" value={formData.hobbies} />
                            </div>

                            {/* Dynamic Social Links */}
                            <div className="flex gap-3 flex-wrap mt-8 pt-6 border-t border-slate-100 justify-center md:justify-start">
                                {formData.socials?.wechat && <SocialBtn icon={MessageCircle} label="WeChat" color="text-green-500" link={formData.socials.wechat} isLink={false} />}
                                {formData.socials?.qq && <SocialBtn icon={MessageSquare} label="QQ" color="text-blue-400" link={formData.socials.qq} isLink={false} />}
                                {formData.socials?.xiaohongshu && <SocialBtn icon={BookHeart} label="小红书" color="text-rose-500" link={formData.socials.xiaohongshu} />}
                                {formData.socials?.bilibili && <SocialBtn icon={Tv} label="Bilibili" color="text-pink-400" link={formData.socials.bilibili} />}
                                {formData.socials?.weibo && <SocialBtn icon={Eye} label="Weibo" color="text-yellow-500" link={formData.socials.weibo} />}
                                {formData.socials?.instagram && <SocialBtn icon={Instagram} label="Ins" color="text-purple-500" link={formData.socials.instagram} />}
                                {formData.socials?.linkedin && <SocialBtn icon={Linkedin} label="Link" color="text-blue-700" link={formData.socials.linkedin} />}
                                {formData.socials?.email && <SocialBtn icon={Mail} label="Mail" color="text-slate-500" link={formData.socials.email} />}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Right Column: Fortune Teller */}
        <div className="flex flex-col gap-6">
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                
                <div className="relative z-10 text-center">
                    <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                        <Sparkles className="text-yellow-300" size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">今日玄学指南</h3>
                    <p className="text-indigo-200 text-xs mb-6">星盘与八卦的神秘交汇</p>
                    
                    <button 
                        onClick={handleFortune}
                        disabled={fortuneState === LoadState.LOADING}
                        className="w-full py-3 bg-white text-indigo-700 rounded-xl font-bold shadow-md hover:bg-indigo-50 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center"
                    >
                        {fortuneState === LoadState.LOADING ? (
                            <><Loader2 className="animate-spin mr-2" size={18}/> 正在通灵...</>
                        ) : (
                            "算一卦"
                        )}
                    </button>
                </div>
            </div>

            {fortune && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-scale-in">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">运势结果</span>
                        <span className="bg-nature-accent/10 text-nature-accent px-2 py-1 rounded text-xs font-bold">{fortune.luckLevel}</span>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed mb-4 font-medium">
                        "{fortune.content}"
                    </p>
                    <div className="flex items-center p-3 bg-slate-50 rounded-xl">
                        <span className="text-xl mr-3">🍀</span>
                        <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">Lucky Item</div>
                            <div className="text-sm text-slate-800 font-bold">{fortune.luckyItem}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <div className="flex items-center text-slate-600 text-sm group">
        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center mr-3 group-hover:bg-nature-bg transition-colors">
            <Icon size={14} className="text-slate-400 group-hover:text-nature-primary" />
        </div>
        <span className="font-medium mr-2">{label}:</span>
        <span>{value}</span>
    </div>
);

const SocialInput = ({ icon: Icon, label, color, value, onChange }: any) => (
    <div className="flex items-center">
        <Icon size={18} className={`${color} mr-3`} />
        <input 
            placeholder={`${label} 账号/链接`} 
            value={value || ''} 
            onChange={e => onChange(e.target.value)} 
            className="flex-1 p-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-nature-primary outline-none text-sm" 
        />
    </div>
);

const SocialBtn = ({ icon: Icon, label, color, link, isLink = true }: { icon: any, label: string, color: string, link: string, isLink?: boolean }) => {
    const Comp = isLink ? 'a' : 'button';
    const props = isLink ? { href: link, target: "_blank", rel: "noopener noreferrer" } : { title: link, onClick: () => alert(`${label}: ${link}`) };

    return (
        <Comp {...props} className={`p-2 ${color} bg-slate-50 hover:bg-slate-100 rounded-full transition-all flex items-center gap-2 px-4 shadow-sm`}>
            <Icon size={20} />
            <span className="text-xs font-bold">{label}</span>
        </Comp>
    );
};