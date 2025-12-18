import React, { useState, useMemo } from 'react';
import { APP_NAME } from '../constants';
import { ArrowRight, Settings, X, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { PageView, UserProfile, DiaryEntry } from '../types';

interface BaseCampProps {
  onNavigate: (page: PageView) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  entries: DiaryEntry[]; 
}

export const BaseCamp: React.FC<BaseCampProps> = ({ onNavigate, userProfile, onUpdateProfile, entries }) => {
  const [isRenovating, setIsRenovating] = useState(false);

  // Split images into 3 columns for the masonry effect
  const columns = useMemo(() => {
    const cols: string[][] = [[], [], []];
    const images = userProfile.homeBackgroundImages || [];
    if (images.length === 0) return cols;

    // Distribute images
    images.forEach((img, i) => {
      cols[i % 3].push(img);
    });
    
    // Ensure enough content for scrolling by duplicating
    for(let i=0; i<3; i++) {
       if (cols[i].length > 0) {
         // Create a long list for infinite scroll feeling
         cols[i] = [...cols[i], ...cols[i], ...cols[i], ...cols[i]];
       }
    }
    return cols;
  }, [userProfile.homeBackgroundImages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const newImages = [...(userProfile.homeBackgroundImages || []), result];
        onUpdateProfile({ ...userProfile, homeBackgroundImages: newImages });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteImage = (indexToDelete: number) => {
    const newImages = (userProfile.homeBackgroundImages || []).filter((_, i) => i !== indexToDelete);
    onUpdateProfile({ ...userProfile, homeBackgroundImages: newImages });
  };

  // Danmaku Logic
  const starredSummaries = useMemo(() => {
    const summaries = entries
        .filter(e => e.isStarred)
        .map(e => e.aiFeedback?.summary || e.title)
        .filter(Boolean);
        
    if (summaries.length === 0) return ["欢迎来到出发大厅", "点击星标，让记忆飘过", "记录今天的探险吧"];
    return summaries;
  }, [entries]);

  return (
    <div className="h-screen w-full relative overflow-hidden flex flex-col items-center justify-center text-center px-6 bg-nature-bg">
        
        {/* 1. Background Parallax Wall (Opacity 50%) */}
        <div className="absolute inset-0 -z-30 grid grid-cols-3 gap-4 px-4 opacity-50 pointer-events-none mix-blend-multiply">
            {/* Column 1 - Slow */}
            <div className="relative h-[200%] -top-[20%] w-full animate-scroll-up-slow">
                 <div className="flex flex-col gap-4 pb-4">
                    {columns[0].map((img, i) => (
                        <img key={`c1-${i}`} src={img} alt="deco" className="w-full rounded-xl shadow-sm object-cover aspect-[3/4]" />
                    ))}
                 </div>
            </div>
            
            {/* Column 2 - Normal (Offset) */}
            <div className="relative h-[200%] -top-[40%] w-full animate-scroll-up">
                 <div className="flex flex-col gap-4 pb-4">
                    {columns[1].map((img, i) => (
                        <img key={`c2-${i}`} src={img} alt="deco" className="w-full rounded-xl shadow-sm object-cover aspect-[3/4]" />
                    ))}
                 </div>
            </div>

            {/* Column 3 - Fast */}
            <div className="relative h-[200%] -top-[10%] w-full animate-scroll-up-fast">
                 <div className="flex flex-col gap-4 pb-4">
                    {columns[2].map((img, i) => (
                        <img key={`c3-${i}`} src={img} alt="deco" className="w-full rounded-xl shadow-sm object-cover aspect-[3/4]" />
                    ))}
                 </div>
            </div>
        </div>
        
        {/* 2. Gradient Overlay for Text Readability (Light Theme) */}
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-nature-bg/80 via-nature-bg/60 to-nature-bg/80 backdrop-blur-[2px]"></div>

        {/* 3. Danmaku Layer (High contrast text) */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
            {starredSummaries.map((text, i) => {
                const top = 10 + (i * 11) % 70; // Spread vertically
                const duration = 18 + (i * 3) % 15; // Variable speed
                const delay = i * 2.5; 
                
                return (
                    <div 
                        key={`${i}-${text}`}
                        className="absolute whitespace-nowrap text-slate-600 font-bold text-lg lg:text-xl animate-scroll-left select-none bg-white/60 px-4 py-1 rounded-full shadow-sm border border-slate-100/50"
                        style={{ 
                            top: `${top}%`, 
                            animationDuration: `${duration}s`, 
                            animationDelay: `${delay}s`,
                            left: '100%' // Start off screen
                        }}
                    >
                        {text}
                    </div>
                )
            })}
        </div>

        {/* Renovation Button */}
        <button 
            onClick={() => setIsRenovating(true)}
            className="absolute top-6 right-6 p-3 bg-white rounded-full shadow-md text-slate-400 hover:text-nature-primary hover:scale-110 transition-all z-20"
            title="装修出发大厅"
        >
            <Settings size={20} />
        </button>

        {/* Main Content (Dark Text) */}
        <div className="z-10 max-w-2xl animate-fade-in-up select-none">
            <span className="inline-block px-4 py-2 rounded-full bg-nature-primary/10 text-nature-primary font-bold text-sm tracking-wide mb-6 border border-nature-primary/20">
                出发大厅 Departure Hall
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                {userProfile.name} {APP_NAME}
            </h1>
            <p className="text-xl text-slate-600 font-medium mb-10 leading-relaxed bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-white/50 shadow-sm inline-block">
                记录你的人生旅程，可视化你的成长足迹，<br className="hidden md:block"/>从日常冒险中发现属于你的规律。
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                    onClick={() => onNavigate(PageView.TRAIL_LOGS)}
                    className="group bg-nature-primary text-white px-8 py-4 rounded-full font-bold text-lg shadow-lg shadow-sky-200 hover:bg-sky-600 transition-all flex items-center justify-center"
                >
                    开始记录
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
                </button>
                <button 
                    onClick={() => onNavigate(PageView.SUMMIT_VIEWS)}
                    className="bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-50 shadow-md transition-all"
                >
                    查看分析
                </button>
            </div>
        </div>

        {/* Footer Credit */}
        <div className="absolute bottom-6 text-slate-400 text-xs z-10 bg-white/60 px-3 py-1 rounded-full backdrop-blur-sm">
            灵感来自 雨崩 & 四姑娘山
        </div>

        {/* Renovation Modal */}
        {isRenovating && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-md">
                <div className="bg-white rounded-3xl w-full max-w-2xl p-6 shadow-2xl max-h-[80vh] overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center mb-6 shrink-0">
                        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                            <ImageIcon className="mr-2" /> 装修照片墙
                        </h2>
                        <button onClick={() => setIsRenovating(false)} className="p-2 hover:bg-slate-100 rounded-full">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="overflow-y-auto flex-1 pr-2">
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                             {/* Add Button */}
                             <div className="aspect-[3/4] rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer relative">
                                <Upload size={32} className="mb-2" />
                                <span className="text-xs font-bold">上传照片</span>
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                             </div>

                             {/* Image List */}
                             {userProfile.homeBackgroundImages.map((img, idx) => (
                                 <div key={idx} className="aspect-[3/4] rounded-xl overflow-hidden relative group">
                                     <img src={img} alt="bg-preview" className="w-full h-full object-cover" />
                                     <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                         <button 
                                            onClick={() => handleDeleteImage(idx)}
                                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                         >
                                             <Trash2 size={20} />
                                         </button>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <p className="text-xs text-slate-400 text-center">
                             建议上传 3:4 比例的竖图，将以50%透明度展示在背景中。
                         </p>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};