import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Language, 
  ModuleType, 
  Opportunity, 
  Job, 
  Internship, 
  Certificate,
  User,
  ChatMessage,
  AttributeItem
} from './types';
import { 
  LANGUAGES, 
  TRANSLATIONS, 
  VERIFIED_OPPORTUNITIES, 
  VERIFIED_INTERNSHIPS, 
  VERIFIED_JOBS, 
  VERIFIED_CERTIFICATES,
  MODULE_BACKGROUNDS
} from './constants';
import { chatWithAi, generateSpeech } from './services/geminiService';

const Icons = {
  Home: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Scholarships: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>,
  Internships: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  Jobs: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  Certificates: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Sun: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>,
  Moon: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>,
  Check: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>,
  Compare: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>,
  Profile: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Chat: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>,
  ChevronDown: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>,
  Send: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  Speaker: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>,
  Brain: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.674a1 1 0 00.953-.699l1.455-4.85a1 1 0 00-.953-1.301H15.83l.638-2.551a1 1 0 00-.953-1.301H12.66l.638-2.55a1 1 0 00-.953-1.301H8.337a1 1 0 00-.953.699l-1.455 4.85a1 1 0 00.953 1.301H9.17l-.638 2.551a1 1 0 00.953 1.301h2.84l-.638 2.55a1 1 0 00.953 1.301z" /></svg>
};

// PCM Decoding Helpers
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const SignUpModal: React.FC<{ lang: Language; onClose: () => void; onSignUp: (name: string, email: string) => void }> = ({ lang, onClose, onSignUp }) => {
  const t = TRANSLATIONS[lang];
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.name) return setError(t.name_required);
    if (!formData.email.includes('@')) return setError(t.invalid_email);
    if (formData.password !== formData.confirm) return setError(t.passwords_dont_match);
    if (formData.password.length < 6) return setError(t.password_short);
    setLoading(true);
    setTimeout(() => {
      onSignUp(formData.name, formData.email);
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in">
      <div className="bg-white dark:bg-night-card w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10">
        <div className="p-8 bg-primary-blue text-white flex justify-between items-center">
          <h3 className="text-2xl font-black uppercase tracking-tighter">{t.sign_up}</h3>
          <button onClick={onClose} className="text-2xl opacity-70 hover:opacity-100 transition-opacity">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.full_name}</label>
            <input type="text" required className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-primary-blue transition-all" placeholder={t.placeholder_name} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.email}</label>
            <input type="email" required className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-primary-blue transition-all" placeholder={t.placeholder_email} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.password}</label>
              <input type="password" required className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-primary-blue transition-all" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.confirm_password}</label>
              <input type="password" required className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-primary-blue transition-all" value={formData.confirm} onChange={e => setFormData({ ...formData, confirm: e.target.value })} />
            </div>
          </div>
          {error && <p className="text-xs font-bold text-rose-500 text-center">{error}</p>}
          <button type="submit" disabled={loading} className={`w-full bg-primary-blue text-white py-5 rounded-2xl font-black uppercase text-sm shadow-xl transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}>
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : t.create_account}
          </button>
        </form>
      </div>
    </div>
  );
};

const Header: React.FC<{ 
  lang: Language; 
  setLang: (l: Language) => void; 
  onActiveChange: (m: ModuleType) => void;
  activeModule: ModuleType;
  theme: 'day' | 'night';
  toggleTheme: () => void;
  onSignUpClick: () => void;
  isAuthenticated: boolean;
  userName?: string;
}> = ({ lang, setLang, onActiveChange, activeModule, theme, toggleTheme, onSignUpClick, isAuthenticated, userName }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-primary-blue backdrop-blur-md text-white flex items-center justify-between px-6 z-50 shadow-md border-b border-white/10">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => onActiveChange('Home')}>
        <div className="bg-white p-1 rounded-lg text-primary-blue">
           <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.53 6.47a1 1 0 011.41-1.41 3.96 3.96 0 004.24 0 1 1 0 111.41 1.41 5.96 5.96 0 01-7.06 0z" /></svg>
        </div>
        <h1 className="text-lg font-bold tracking-tight">GlobalMed Pathway</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
            {theme === 'day' ? <Icons.Moon /> : <Icons.Sun />}
          </button>
          <div className="relative group">
            <button className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-xl hover:bg-white/20 transition-colors">
              <span className="text-lg">{LANGUAGES.find(l => l.code === lang)?.flag}</span>
              <Icons.ChevronDown />
            </button>
            <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} top-full mt-2 w-48 bg-white dark:bg-night-card text-gray-800 dark:text-white rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100] border border-gray-100 dark:border-white/10`}>
              <div className="py-2">
                {LANGUAGES.map(l => (
                  <button key={l.code} onClick={() => setLang(l.code)} className={`flex items-center gap-3 px-4 py-2 hover:bg-blue-50 dark:hover:bg-white/10 text-sm w-full ${isRtl ? 'text-right flex-row-reverse' : 'text-left'}`}>
                    <span>{l.flag}</span> <span>{l.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          {isAuthenticated ? (
            <button onClick={() => onActiveChange('Profile')} className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${activeModule === 'Profile' ? 'bg-white text-primary-blue' : 'bg-white/10 hover:bg-white/20'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${activeModule === 'Profile' ? 'bg-primary-blue text-white' : 'bg-white text-primary-blue'}`}>{userName?.charAt(0)}</div>
              <span className="text-xs font-black uppercase hidden sm:block">{userName?.split(' ')[0]}</span>
            </button>
          ) : (
            <button onClick={onSignUpClick} className="bg-white text-primary-blue px-5 py-2.5 rounded-xl text-xs font-black uppercase hover:scale-105 transition-all shadow-lg active:scale-95">{t.sign_up}</button>
          )}
        </div>
      </div>
    </header>
  );
};

const Card: React.FC<{ 
  item: any; 
  lang: Language; 
  user: User;
  onUpdateUser: (u: User) => void;
  onCompareToggle?: (id: string) => void;
  isInComparison?: boolean;
  probability?: number;
}> = ({ item, lang, user, onUpdateUser, onCompareToggle, isInComparison, probability }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [noteText, setNoteText] = useState(user.notes[item.id] || '');

  const saveNote = () => {
    onUpdateUser({ ...user, notes: { ...user.notes, [item.id]: noteText } });
    setShowNoteEditor(false);
  };

  return (
    <div className="bg-white/95 dark:bg-night-card backdrop-blur-md rounded-[2rem] shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/50 dark:border-white/5 flex flex-col overflow-hidden group h-full relative">
      <div className="relative h-60 overflow-hidden bg-gray-200">
        <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={item.name} />
        <div className={`absolute top-4 ${isRtl ? 'right-4 flex-row-reverse' : 'left-4'} flex gap-2`}>
          {onCompareToggle && <button onClick={() => onCompareToggle(item.id)} className={`p-2 rounded-xl transition-all ${isInComparison ? 'bg-primary-blue text-white' : 'bg-white/90 text-gray-600 hover:bg-white'}`} title={t.compare}><Icons.Compare /></button>}
          <button onClick={() => setShowNoteEditor(!showNoteEditor)} className={`p-2 rounded-xl transition-all ${user.notes[item.id] ? 'bg-amber-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-white'}`} title={t.add_note}><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
          <button onClick={() => onUpdateUser({ ...user, savedItems: user.savedItems.includes(item.id) ? user.savedItems.filter(i => i !== item.id) : [...user.savedItems, item.id] })} className={`p-2 rounded-xl transition-all ${user.savedItems.includes(item.id) ? 'bg-rose-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-white'}`}><svg className="w-5 h-5" fill={user.savedItems.includes(item.id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg></button>
        </div>
        <span className={`absolute bottom-4 ${isRtl ? 'left-4' : 'right-4'} bg-green-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase shadow-lg z-10`}>{t.verified} 2026</span>
        {probability !== undefined && <div className={`absolute top-4 ${isRtl ? 'left-4' : 'right-4'} ${probability >= 70 ? 'bg-emerald-500' : probability >= 40 ? 'bg-amber-500' : 'bg-rose-500'} text-white px-4 py-2 rounded-full shadow-lg font-black text-xs`}>{probability}%</div>}
      </div>
      <div className="p-6 flex-1 flex flex-col relative">
        {showNoteEditor && <div className="absolute inset-0 z-20 bg-white/95 dark:bg-night-card/95 p-6 animate-in flex flex-col"><h5 className="font-black text-sm uppercase text-gray-400 mb-2">{t.add_note}</h5><textarea className={`flex-1 bg-gray-50 dark:bg-white/5 p-4 rounded-xl text-sm border-none focus:ring-2 focus:ring-primary-blue resize-none mb-4 ${isRtl ? 'text-right' : 'text-left'}`} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="..." /><div className={`flex gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}><button onClick={saveNote} className="flex-1 bg-primary-blue text-white py-2 rounded-xl font-black text-xs uppercase">{t.save_note}</button><button onClick={() => setShowNoteEditor(false)} className="px-4 py-2 border rounded-xl text-xs font-black uppercase text-gray-400">✕</button></div></div>}
        <h4 className="font-black text-gray-900 dark:text-white text-xl leading-snug mb-3 line-clamp-2">{item.name || item.position || item.institution}</h4>
        <p className="text-xs text-primary-blue dark:text-blue-400 font-black uppercase tracking-widest mb-4">{item.country} • {item.provider || item.specialty || item.duration}</p>
        <div className={`mt-auto pt-6 border-t border-gray-100 dark:border-white/5 flex justify-between items-center ${isRtl ? 'flex-row-reverse' : ''}`}>
          <div className="flex flex-col"><span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{t.deadline}</span><span className="text-xs font-black dark:text-gray-200">{item.deadline || 'JUL 2026'}</span></div>
          <div className={`flex gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}><button onClick={() => onUpdateUser({ ...user, appliedItems: user.appliedItems.includes(item.id) ? user.appliedItems.filter(i => i !== item.id) : [...user.appliedItems, item.id] })} className={`p-2.5 rounded-full transition-all shadow-lg ${user.appliedItems.includes(item.id) ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-white/10 text-gray-400'}`} title={t.applied}><Icons.Check /></button><a href={item.official_source_url} target="_blank" className="bg-primary-blue text-white text-[10px] font-black px-5 py-2.5 rounded-full hover:bg-blue-700 hover:scale-105 transition-all shadow-lg uppercase">{t.official_portal.split(' ')[0]}</a></div>
        </div>
      </div>
    </div>
  );
};

const FloatingAssistant: React.FC<{ user: User; lang: Language }> = ({ user, lang }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [thinkingMode, setThinkingMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, isTyping]);

  const speak = async (text: string) => {
    try {
      const base64Audio = await generateSpeech(text);
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (err) {
      console.error("Playback failed", err);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    
    try {
      const mode = thinkingMode ? 'thinking' : (input.toLowerCase().includes('2026') ? 'search' : 'fast');
      const aiResponse = await chatWithAi(input, messages, lang, { 
        opps: VERIFIED_OPPORTUNITIES, 
        jobs: VERIFIED_JOBS, 
        interns: VERIFIED_INTERNSHIPS, 
        certs: VERIFIED_CERTIFICATES 
      }, user, mode);
      
      const botMsg: ChatMessage = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: aiResponse.answer, 
        timestamp: new Date(),
        sources: aiResponse.sources
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: t.chat_error, timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-[90] flex flex-col items-end`}>
      {isOpen && (
        <div className="mb-4 w-[380px] h-[550px] bg-white dark:bg-night-card rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border dark:border-white/10 animate__animated animate__fadeInUp animate__faster">
          <div className="p-6 bg-primary-blue text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><Icons.Chat /></div>
              <span className="font-black uppercase tracking-tighter text-sm">GlobalMed AI Advisor</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setThinkingMode(!thinkingMode)} 
                className={`p-1.5 rounded-lg transition-all ${thinkingMode ? 'bg-amber-400 text-primary-blue shadow-lg' : 'bg-white/10 hover:bg-white/20'}`}
                title="Thinking Mode (High Intelligence)"
              >
                <Icons.Brain />
              </button>
              <button onClick={() => setIsOpen(false)} className="text-xl">✕</button>
            </div>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50 dark:bg-black/10">
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <p className="text-[10px] uppercase font-black text-gray-400 mb-2">{t.chat_welcome}</p>
                    <p className="text-[9px] text-gray-400 uppercase font-bold">Fast AI responses enabled. Try thinking mode for complex reasoning.</p>
                </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? (isRtl ? 'items-start' : 'items-end') : (isRtl ? 'items-end' : 'items-start')}`}>
                <div className={`p-4 rounded-[1.5rem] text-xs leading-relaxed max-w-[90%] ${msg.role === 'user' ? 'bg-primary-blue text-white shadow-lg' : 'bg-white dark:bg-white/5 dark:text-gray-200 border dark:border-white/5 shadow-sm'}`}>
                  <div className="whitespace-pre-wrap font-medium">{msg.text}</div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/10">
                      <p className="text-[9px] font-black uppercase text-gray-400 mb-2">Sources Found:</p>
                      <div className="space-y-1">
                        {msg.sources.map((s, idx) => (
                          <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="block text-primary-blue dark:text-blue-400 hover:underline text-[10px] truncate">
                            {s.title || s.uri}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {msg.role === 'model' && (
                    <button onClick={() => speak(msg.text)} className="mt-2 text-primary-blue dark:text-blue-400 hover:scale-110 transition-transform flex items-center gap-1 opacity-60 hover:opacity-100">
                      <Icons.Speaker /> <span className="text-[8px] font-black uppercase">Listen</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-[9px] font-black uppercase text-gray-400 animate-pulse px-4">{thinkingMode ? 'AI Thinking...' : t.chat_ai_typing}</div>}
          </div>
          <form onSubmit={handleSend} className="p-4 border-t dark:border-white/10 flex gap-2">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              className={`flex-1 bg-gray-100 dark:bg-white/5 rounded-xl p-3 text-xs focus:outline-none dark:text-white ${isRtl ? 'text-right' : 'text-left'}`} 
              placeholder={t.chat_placeholder} 
            />
            <button type="submit" disabled={!input.trim() || isTyping} className="p-3 bg-primary-blue text-white rounded-xl shadow-lg active:scale-95 transition-all"><Icons.Send /></button>
          </form>
        </div>
      )}
      <button onClick={() => setIsOpen(!isOpen)} className="w-16 h-16 bg-primary-blue text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_15px_35px_rgba(11,61,145,0.4)]">
        {isOpen ? <Icons.ChevronDown /> : <Icons.Chat />}
      </button>
    </div>
  );
};

const ProfileModule: React.FC<{ user: User; onUpdateUser: (u: User) => void; lang: Language }> = ({ user, onUpdateUser, lang }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';
  const recommendations = useMemo(() => {
    return VERIFIED_OPPORTUNITIES.map(opp => {
      let prob = 100;
      if (opp.minGpa && user.gpa < opp.minGpa) prob -= 40;
      if (opp.minIelts && user.ielts < opp.minIelts) prob -= 30;
      return { ...opp, probability: Math.max(0, prob) };
    }).sort((a, b) => b.probability - a.probability);
  }, [user]);

  const updateField = (field: keyof User, value: any) => onUpdateUser({ ...user, [field]: value });

  return (
    <div className="space-y-12 animate-in pb-24">
      <div className={`bg-white/95 dark:bg-night-card p-12 rounded-[3rem] shadow-2xl border dark:border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-16 ${isRtl ? 'text-right' : 'text-left'}`}>
        <div className="space-y-8">
          <h3 className="text-3xl font-black text-primary-blue dark:text-blue-400 uppercase tracking-tighter">{t.academic_credentials}</h3>
          <div className="grid grid-cols-2 gap-6">
            <div><label className="block text-[10px] font-black uppercase text-gray-400 mb-2">GPA (0-4.0)</label><input type="number" step="0.1" min="0" max="4" value={user.gpa} onChange={e => updateField('gpa', parseFloat(e.target.value))} className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white" /></div>
            <div><label className="block text-[10px] font-black uppercase text-gray-400 mb-2">IELTS Score</label><input type="number" step="0.5" min="0" max="9" value={user.ielts} onChange={e => updateField('ielts', parseFloat(e.target.value))} className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white" /></div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div><label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.field_of_study}</label><select value={user.fieldOfStudy} onChange={e => updateField('fieldOfStudy', e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white"><option value="Medical">{t.medical}</option><option value="Dentistry">{t.dentistry}</option><option value="Nursing">{t.nursing}</option><option value="Public Health">{t.public_health}</option></select></div>
            <div><label className="block text-[10px] font-black uppercase text-gray-400 mb-2">{t.education_level}</label><select value={user.educationLevel} onChange={e => updateField('educationLevel', e.target.value)} className="w-full bg-gray-50 dark:bg-white/5 border dark:border-white/10 p-4 rounded-xl font-bold dark:text-white"><option value="Bachelor">{t.bachelor}</option><option value="Master">{t.master}</option><option value="PhD">{t.phd}</option></select></div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-400 mb-4">{t.certificates}</label>
            <div className={`flex flex-wrap gap-4 ${isRtl ? 'flex-row-reverse' : ''}`}>{['sat', 'toefl', 'otherCerts'].map(cert => (<button key={cert} onClick={() => updateField(cert as any, !(user as any)[cert])} className={`px-6 py-3 rounded-xl font-black text-xs uppercase transition-all ${(user as any)[cert] ? 'bg-primary-blue text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-400'}`}>{cert.toUpperCase()}</button>))}</div>
          </div>
        </div>
        <div className="space-y-8 flex flex-col justify-center items-center text-center">
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary-blue to-blue-500 flex items-center justify-center text-white text-7xl font-black shadow-2xl">{user.name.charAt(0)}</div>
          <div><h4 className="text-4xl font-black dark:text-white uppercase tracking-tighter">{user.name}</h4><p className="text-gray-400 font-bold uppercase tracking-widest text-xs mt-2">{user.email}</p></div>
        </div>
      </div>
      <div className="space-y-8">
        <h3 className={`text-4xl font-black text-white uppercase tracking-tighter drop-shadow-lg ${isRtl ? 'text-right' : 'text-left'}`}>{t.recommendations}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">{recommendations.slice(0, 12).map(opp => (<Card key={opp.id} item={opp} lang={lang} user={user} onUpdateUser={onUpdateUser} probability={opp.probability} />))}</div>
      </div>
    </div>
  );
};

const ComparisonTool: React.FC<{ itemIds: string[]; lang: Language; user: User; onClose: () => void; onClear: () => void; }> = ({ itemIds, lang, user, onClose, onClear }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';
  const allData = [...VERIFIED_OPPORTUNITIES, ...VERIFIED_JOBS, ...VERIFIED_INTERNSHIPS, ...VERIFIED_CERTIFICATES];
  const items = itemIds.map(id => allData.find(i => i.id === id)).filter(Boolean) as any[];
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-md flex items-center justify-center p-8 animate-in">
      <div className="bg-white dark:bg-night-blue w-full max-w-7xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/10">
        <div className={`p-8 bg-primary-blue text-white flex justify-between items-center ${isRtl ? 'flex-row-reverse' : ''}`}><h3 className={`text-3xl font-black uppercase tracking-tighter flex items-center gap-4 ${isRtl ? 'flex-row-reverse' : ''}`}><Icons.Compare /> {t.comparison_tool}</h3><div className={`flex gap-4 ${isRtl ? 'flex-row-reverse' : ''}`}><button onClick={onClear} className="text-sm font-bold uppercase opacity-70 hover:opacity-100">{t.clear_all}</button><button onClick={onClose} className="text-3xl font-light">✕</button></div></div>
        <div className="p-8 overflow-x-auto"><div className="grid grid-cols-1 md:grid-cols-3 gap-8 min-w-[900px]">{items.map(item => (<div key={item.id} className={`bg-gray-50 dark:bg-white/5 rounded-[2rem] p-8 border dark:border-white/10 flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}><img src={item.image} className="w-full h-48 object-cover rounded-2xl mb-6 shadow-md" /><h4 className="text-xl font-black mb-2 dark:text-white line-clamp-1">{item.name || item.position}</h4><p className="text-sm font-bold text-primary-blue dark:text-blue-400 mb-6 uppercase tracking-widest">{item.country}</p><div className="space-y-4 mb-8 flex-1"><div className={`flex justify-between border-b dark:border-white/5 pb-2 ${isRtl ? 'flex-row-reverse' : ''}`}><span className="text-[10px] uppercase font-bold text-gray-400">{t.deadline}</span><span className="text-xs font-black dark:text-gray-200">{item.deadline || '2026'}</span></div><div className={`flex justify-between border-b dark:border-white/5 pb-2 ${isRtl ? 'flex-row-reverse' : ''}`}><span className="text-[10px] uppercase font-bold text-gray-400">GPA REQ</span><span className="text-xs font-black dark:text-gray-200">{item.minGpa || 'N/A'}</span></div></div><a href={item.official_source_url} target="_blank" className="bg-primary-blue text-white py-4 rounded-2xl text-center font-black text-xs uppercase shadow-lg">{t.official_portal}</a></div>))}</div></div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [activeModule, setActiveModule] = useState<ModuleType>('Home');
  const [theme, setTheme] = useState<'day' | 'night'>(() => (localStorage.getItem('theme') as 'day' | 'night') || 'day');
  const [compareItems, setCompareItems] = useState<string[]>([]);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User>({ id: 'guest', name: 'Guest Student', email: 'guest@globalmed.com', role: 'Medical Student', yearOfStudy: 1, interests: [], savedItems: [], notes: {}, gpa: 3.5, ielts: 6.5, sat: false, toefl: false, otherCerts: false, fieldOfStudy: 'Medical', educationLevel: 'Bachelor', preferredCountries: [], appliedItems: [] });

  const t = TRANSLATIONS[lang];
  const isRtl = LANGUAGES.find(l => l.code === lang)?.dir === 'rtl';

  useEffect(() => { if (theme === 'night') document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark'); localStorage.setItem('theme', theme); }, [theme]);

  const renderModuleContent = () => {
    const commonProps = { lang, user, onUpdateUser: setUser, onCompareToggle: (id: string) => setCompareItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : prev.length < 3 ? [...prev, id] : prev) };
    switch (activeModule) {
      case 'Home':
        return (
          <div className="space-y-20 pb-24 animate-in">
            <div className={`grid grid-cols-1 lg:grid-cols-3 gap-10 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <div className="lg:col-span-2 relative h-[500px] rounded-[5rem] overflow-hidden shadow-2xl group"><img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1920" className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110" /><div className={`absolute inset-0 bg-gradient-to-t from-[#0B3D91]/95 via-[#0B3D91]/30 to-transparent p-16 flex flex-col justify-end text-white ${isRtl ? 'text-right items-end' : 'text-left items-start'}`}><h2 className="text-6xl font-black mb-6 leading-tight tracking-tighter drop-shadow-2xl">{t.welcome}</h2><p className="text-xl text-white/90 max-w-2xl mb-10 drop-shadow-2xl font-semibold">{t.subtitle}</p><button onClick={() => setActiveModule('Scholarships')} className="bg-white text-primary-blue px-10 py-4 rounded-[2rem] font-black shadow-xl hover:scale-110 transition-all text-lg uppercase">{t.explore}</button></div></div>
              <div className={`bg-white/95 dark:bg-night-card p-8 rounded-[2.5rem] shadow-xl border dark:border-white/10 animate-in ${isRtl ? 'text-right' : 'text-left'}`}><h3 className={`text-2xl font-black text-primary-blue dark:text-blue-400 uppercase mb-6 flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}><div className="p-2 bg-primary-blue rounded-lg text-white"><Icons.Home /></div>{t.progress}</h3><div className="space-y-8"><div><div className={`flex justify-between items-end mb-2 ${isRtl ? 'flex-row-reverse' : ''}`}><span className="text-sm font-bold text-gray-500 uppercase">{t.applied}</span><span className="text-3xl font-black text-primary-blue dark:text-white">{user.appliedItems.length} / 10</span></div><div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden"><div className="h-full bg-primary-blue transition-all duration-1000" style={{ width: `${Math.min(100, Math.round((user.appliedItems.length / 10) * 100))}%` }} /></div></div><div className="grid grid-cols-2 gap-6"><div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl"><p className="text-[10px] font-bold text-gray-400 uppercase mb-1">{t.gpa_target}</p><div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}><span className="text-xl font-black text-gray-800 dark:text-white">{user.gpa}</span><div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-green-500" style={{ width: `${(user.gpa / 4.0) * 100}%` }} /></div></div></div><div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl"><p className="text-[10px] font-bold text-gray-400 uppercase mb-1">{t.ielts_target}</p><div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}><span className="text-xl font-black text-gray-800 dark:text-white">{user.ielts}</span><div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-blue-500" style={{ width: `${(user.ielts / 9.0) * 100}%` }} /></div></div></div></div></div></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">{[{ count: "50+", label: t.stats_scholarships }, { count: "50+", label: t.stats_internships }, { count: "50+", label: t.stats_jobs }, { count: "50+", label: t.stats_certs }].map((stat, i) => (<div key={i} className="bg-white/90 dark:bg-night-card p-10 rounded-[3rem] text-center shadow-lg transform hover:scale-105 transition-transform"><p className="text-primary-blue dark:text-blue-400 font-black text-4xl mb-2">{stat.count}</p><p className="text-xs uppercase font-bold text-gray-500">{stat.label}</p></div>))}</div>
          </div>
        );
      case 'Scholarships': return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 pb-24 animate-in">{VERIFIED_OPPORTUNITIES.map(o => <Card key={o.id} item={o} {...commonProps} isInComparison={compareItems.includes(o.id)} />)}</div>;
      case 'Internships': return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 pb-24 animate-in">{VERIFIED_INTERNSHIPS.map(i => <Card key={i.id} item={i} {...commonProps} isInComparison={compareItems.includes(i.id)} />)}</div>;
      case 'Jobs': return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 pb-24 animate-in">{VERIFIED_JOBS.map(j => <Card key={j.id} item={j} {...commonProps} isInComparison={compareItems.includes(j.id)} />)}</div>;
      case 'Certificates': return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 pb-24 animate-in">{VERIFIED_CERTIFICATES.map(c => <Card key={c.id} item={c} {...commonProps} isInComparison={compareItems.includes(c.id)} />)}</div>;
      case 'Profile': return <ProfileModule user={user} onUpdateUser={setUser} lang={lang} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-white dark:bg-night-bg" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="fixed inset-0 z-0 transition-all duration-1000" style={{ backgroundImage: `url(${MODULE_BACKGROUNDS[activeModule] || MODULE_BACKGROUNDS.Home})`, backgroundPosition: 'center', backgroundSize: 'cover', backgroundAttachment: 'fixed', filter: theme === 'night' ? 'brightness(0.12) saturate(0.3)' : 'brightness(0.75) saturate(1.1)' }} />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header lang={lang} setLang={setLang} onActiveChange={setActiveModule} activeModule={activeModule} theme={theme} toggleTheme={() => setTheme(p => p === 'day' ? 'night' : 'day')} onSignUpClick={() => setShowSignUpModal(true)} isAuthenticated={isAuthenticated} userName={user.name} />
        <div className="flex flex-1 pt-16">
          <aside className={`fixed ${isRtl ? 'right-0' : 'left-0'} top-16 bottom-0 w-64 bg-primary-blue/95 backdrop-blur-3xl text-white/60 py-12 overflow-y-auto border-white/10 flex flex-col items-center gap-3 shadow-2xl z-40 ${isRtl ? 'border-l' : 'border-r'}`}>
            {[
              { id: 'Home', icon: <Icons.Home />, label: t.home },
              { id: 'Scholarships', icon: <Icons.Scholarships />, label: t.scholarships },
              { id: 'Internships', icon: <Icons.Internships />, label: t.internships },
              { id: 'Jobs', icon: <Icons.Jobs />, label: t.jobs },
              { id: 'Certificates', icon: <Icons.Certificates />, label: t.certificates }
            ].map(nav => (
              <button key={nav.id} onClick={() => setActiveModule(nav.id as any)} className={`w-[85%] flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all font-bold ${isRtl ? 'flex-row-reverse' : ''} ${activeModule === nav.id ? 'sidebar-active text-white bg-white/15' : 'hover:text-white hover:bg-white/5 opacity-70 hover:opacity-100'}`}>
                {nav.icon}<span className={isRtl ? 'text-right' : 'text-left'}>{nav.label}</span>
              </button>
            ))}
            {compareItems.length > 0 && <div className="mt-auto w-[85%] p-4 bg-amber-500 rounded-2xl text-white shadow-xl animate-bounce cursor-pointer" onClick={() => setActiveModule('Comparison')}><p className="text-[10px] font-black uppercase text-center mb-1">{t.compare}</p><div className="flex justify-center gap-1 font-black text-2xl">{compareItems.length}</div></div>}
          </aside>
          <main className={`flex-1 ${isRtl ? 'mr-64' : 'ml-64'} p-16 overflow-y-auto min-h-screen`}>
            <div className="max-w-7xl mx-auto">
              <h2 className={`text-7xl font-black text-white uppercase tracking-tighter mb-16 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)] ${isRtl ? 'text-right' : 'text-left'}`}>{activeModule === 'Home' ? t.welcome : (t[activeModule.toLowerCase()] || activeModule)}</h2>
              {renderModuleContent()}
            </div>
          </main>
        </div>
      </div>
      <FloatingAssistant user={user} lang={lang} />
      {activeModule === 'Comparison' && <ComparisonTool itemIds={compareItems} lang={lang} user={user} onClose={() => setActiveModule('Home')} onClear={() => setCompareItems([])} />}
      {showSignUpModal && <SignUpModal lang={lang} onClose={() => setShowSignUpModal(false)} onSignUp={(name, email) => { setUser(prev => ({ ...prev, name, email, id: Math.random().toString(36).substr(2, 9) })); setIsAuthenticated(true); setShowSignUpModal(false); setActiveModule('Profile'); }} />}
    </div>
  );
};

export default App;
