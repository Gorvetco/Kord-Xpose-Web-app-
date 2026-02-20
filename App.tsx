
import React, { useState, useCallback, useEffect } from 'react';
import { AppState, YouTubeVideo, SongAnalysis } from './types';
import { searchYouTube, analyzeSong } from './services/geminiService';
import VideoPlayer from './components/VideoPlayer';
import KaraokeDisplay from './components/KaraokeDisplay';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [analysis, setAnalysis] = useState<SongAnalysis | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [transpose, setTranspose] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Handle Android Install Prompt
  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  const triggerHaptic = (pattern: number | number[] = 10) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    triggerHaptic(20);
    setError(null);
    setState(AppState.SEARCHING);
    try {
      const data = await searchYouTube(query);
      setResults(data);
      setState(AppState.SELECTING);
    } catch (err) {
      setError("Search failed. Check your connection.");
      setState(AppState.IDLE);
    }
  };

  const handleSelectVideo = async (video: YouTubeVideo) => {
    triggerHaptic([30, 50, 30]);
    setSelectedVideo(video);
    setState(AppState.ANALYZING);
    try {
      const data = await analyzeSong(video.title);
      setAnalysis(data);
      setState(AppState.PLAYING);
    } catch (err) {
      setError("Audio analysis failed. Try another version.");
      setState(AppState.SELECTING);
    }
  };

  const handleTimeUpdate = useCallback((ms: number) => {
    setCurrentTime(ms);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50 overflow-x-hidden selection:bg-sky-500/30">
      {/* Native-Style Header */}
      <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-2xl border-b border-slate-800 px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-center gap-3">
        <div className="flex items-center justify-between w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/30">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
            </div>
            <h1 className="text-xl font-black tracking-tight text-white">Kord Xpose</h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Install APK Shortcut */}
            {deferredPrompt && (
              <button 
                onClick={handleInstall}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg shadow-emerald-500/20 active:scale-95 transition-all uppercase tracking-wider"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Install APK
              </button>
            )}

            {state === AppState.PLAYING && (
              <div className="flex items-center gap-2 bg-slate-800 rounded-full px-3 py-1.5 border border-slate-700">
                <button onClick={() => { setTranspose(p => p - 1); triggerHaptic(10); }} className="p-1 active:scale-90 text-slate-400 hover:text-white transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M20 12H4" strokeWidth="3" strokeLinecap="round" /></svg>
                </button>
                <span className="text-xs font-mono font-black text-sky-400 w-6 text-center">{transpose > 0 ? `+${transpose}` : transpose}</span>
                <button onClick={() => { setTranspose(p => p + 1); triggerHaptic(10); }} className="p-1 active:scale-90 text-slate-400 hover:text-white transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" /></svg>
                </button>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSearch} className="w-full sm:flex-1 sm:max-w-xl relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search song, artist..."
            className="w-full bg-slate-800/50 border border-slate-700/50 text-white px-5 py-2.5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all pl-10 text-sm placeholder:text-slate-500"
          />
          <svg className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </form>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 pb-24 sm:pb-6">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-300 flex items-center gap-3 text-xs font-medium">
            <svg className="w-5 h-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {state === AppState.IDLE && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-32 text-center px-4">
            <div className="w-28 h-28 sm:w-36 sm:h-36 bg-slate-900 rounded-[2.5rem] flex items-center justify-center mb-10 border border-slate-800 shadow-2xl shadow-sky-500/5 transform rotate-3">
               <svg className="w-14 h-14 sm:w-18 sm:h-18 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
               </svg>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight text-white">Your stage is ready.</h2>
            <p className="text-slate-500 max-w-xs sm:max-w-sm text-sm sm:text-lg font-medium leading-relaxed">
               Search for any song to extract AI-perfected chords and lyrics.
            </p>
          </div>
        )}

        {state === AppState.SEARCHING && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-slate-400 font-bold tracking-widest text-xs uppercase">Connecting to YouTube...</p>
          </div>
        )}

        {state === AppState.SELECTING && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {results.map((video) => (
              <button
                key={video.id}
                onClick={() => handleSelectVideo(video)}
                className="group flex flex-col text-left bg-slate-900/50 border border-slate-800/60 hover:border-sky-500/50 rounded-[2rem] overflow-hidden transition-all active:scale-[0.97] hover:shadow-2xl hover:shadow-sky-500/10"
              >
                <div className="aspect-video relative overflow-hidden">
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <h3 className="text-white text-sm sm:text-base font-black line-clamp-2 leading-tight">{video.title}</h3>
                  </div>
                </div>
                <div className="p-4 pt-2">
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">{video.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {state === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center py-24 text-center max-w-sm mx-auto">
            <div className="relative mb-12 scale-90 sm:scale-110">
               <div className="w-36 h-36 border-4 border-pink-500/20 rounded-full animate-ping absolute inset-0"></div>
               <div className="w-36 h-36 border-[6px] border-pink-500 border-t-transparent rounded-full animate-spin flex items-center justify-center relative bg-slate-950">
                  <svg className="w-14 h-14 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
               </div>
            </div>
            <h2 className="text-2xl font-black mb-6 tracking-tight">AI Audio Extraction</h2>
            <div className="space-y-3 w-full">
              <div className="flex items-center gap-4 text-left p-4 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse">
                <div className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Spectral Isolation</p>
              </div>
              <div className="flex items-center gap-4 text-left p-4 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse delay-200">
                <div className="w-2 h-2 rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.6)]"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pitch Detection</p>
              </div>
            </div>
          </div>
        )}

        {state === AppState.PLAYING && selectedVideo && analysis && (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Native Video Layout */}
            <div className="w-full lg:w-[420px] lg:sticky lg:top-24 mobile-sticky-video">
               <VideoPlayer 
                  videoId={selectedVideo.id} 
                  onTimeUpdate={handleTimeUpdate}
                  onReady={() => triggerHaptic(15)}
               />
               <div className="hidden lg:block mt-8 p-6 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl">
                  <div className="flex items-start justify-between mb-6">
                     <div className="max-w-[75%]">
                        <h3 className="font-black text-xl text-white leading-tight">{analysis.title}</h3>
                        <p className="text-slate-500 text-sm mt-1 font-medium">{analysis.artist}</p>
                     </div>
                     <div className="bg-sky-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-sky-500/20">
                        {analysis.key}
                     </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-slate-800 rounded-full text-slate-400 border border-slate-700">60FPS SYNC</span>
                     <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-slate-800 rounded-full text-slate-400 border border-slate-700">AI DETECTED</span>
                  </div>
               </div>
            </div>

            {/* Karaoke Area */}
            <div className="flex-1 w-full">
              <KaraokeDisplay 
                analysis={analysis} 
                currentTimeMs={currentTime} 
                transpose={transpose}
              />
            </div>
          </div>
        )}
      </main>

      {/* OS Branding Bar */}
      <footer className="p-5 text-center text-slate-700 text-[9px] font-black uppercase tracking-[0.2em] border-t border-slate-900/50 bg-slate-950/90 backdrop-blur-xl">
        <div className="flex justify-center items-center gap-4">
          <span>KORD XPOSE 2025</span>
          <div className="w-1 h-1 rounded-full bg-slate-800"></div>
          <span className="text-slate-600">ANDROID 16 OPTIMIZED</span>
          <div className="w-1 h-1 rounded-full bg-slate-800"></div>
          <span>WEBAPK v1.0.4</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
