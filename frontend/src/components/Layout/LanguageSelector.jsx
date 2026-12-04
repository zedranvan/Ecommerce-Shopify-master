import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSelector = () => {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="flex items-center bg-slate-100/80 backdrop-blur-md p-1 rounded-full border border-slate-200/50 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] transition-all hover:shadow-md pointer-events-auto">
      <button
        onClick={() => setLocale('en')}
        className={`flex items-center justify-center w-10 h-[30px] rounded-full text-[12px] font-[800] transition-all duration-300 ${
          locale === 'en'
            ? 'bg-white text-indigo-600 shadow-sm transform scale-100'
            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transform scale-95'
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLocale('zh')}
        className={`flex items-center justify-center w-10 h-[30px] rounded-full text-[13px] font-[800] transition-all duration-300 ${
          locale === 'zh'
            ? 'bg-white text-indigo-600 shadow-sm transform scale-100'
            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transform scale-95'
        }`}
      >
        中
      </button>
    </div>
  );
};


export default LanguageSelector;
