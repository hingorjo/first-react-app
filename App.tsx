
import React, { useState, useEffect } from 'react';
import {
  Download,
  Settings,
  History,
  Link as LinkIcon,
  Youtube,
  Instagram,
  Twitter,
  Facebook,
  Play,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  FolderOpen,
  Smartphone,
  Terminal,
  Code2,
  Github,
  Globe,
  Plus,
  ArrowUpRight
} from 'lucide-react';
import { DownloadStatus, VideoMetadata, DownloadItem } from './types';
import { extractVideoMetadata } from './services/geminiService';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'settings'>('home');
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.error("Failed to read clipboard:", err);
    }
  };

  const startDownload = async () => {
    if (!url || !url.startsWith('http')) {
      setError("Please enter a valid URL");
      setTimeout(() => setError(null), 3000);
      return;
    }

    setIsExtracting(true);
    const metadata = await extractVideoMetadata(url);
    setIsExtracting(false);

    const newItem: DownloadItem = {
      id: Math.random().toString(36).substr(2, 9),
      url,
      metadata,
      status: DownloadStatus.DOWNLOADING,
      progress: 0,
      timestamp: Date.now()
    };

    setDownloads(prev => [newItem, ...prev]);
    setUrl('');
    setActiveTab('history');

    try {
      const response = await fetch('http://localhost:3001/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: newItem.url }),
      });

      const data = await response.json();

      if (data.success) {
        setDownloads(prev => prev.map(item =>
          item.id === newItem.id
            ? { ...item, status: DownloadStatus.COMPLETED, progress: 100, downloadUrl: data.downloadUrl }
            : item
        ));
      } else {
        throw new Error(data.error || 'Download failed');
      }
    } catch (err) {
      console.error("Download error:", err);
      setDownloads(prev => prev.map(item =>
        item.id === newItem.id
          ? { ...item, status: DownloadStatus.ERROR }
          : item
      ));
    }
  };

  const deleteDownload = (id: string) => {
    setDownloads(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl border-x border-zinc-900">
      {/* App Header */}
      <header className="p-6 flex justify-between items-center bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Download className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Vortex</h1>
        </div>
        <button
          onClick={() => setActiveTab('settings')}
          className={`p-2 rounded-full transition-colors ${activeTab === 'settings' ? 'bg-zinc-800 text-indigo-400' : 'text-zinc-400 hover:bg-zinc-800'}`}
        >
          <Settings size={22} />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-32">
        {activeTab === 'home' && (
          <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Ready to download?</h2>
              <p className="text-zinc-400 text-sm">Paste a link from your favorite platform below.</p>
            </div>

            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <LinkIcon size={18} className="text-zinc-500 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Paste video URL here..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-sm placeholder:text-zinc-600"
                />
                <button
                  onClick={handlePaste}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-zinc-800 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-zinc-700 transition-colors"
                >
                  PASTE
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-rose-500 text-xs px-2 animate-bounce">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}

              <button
                onClick={startDownload}
                disabled={isExtracting}
                className={`w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white font-semibold py-4 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 ${isExtracting ? 'cursor-not-allowed' : 'active:scale-[0.98]'}`}
              >
                {isExtracting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    <span>Download Video</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Supported Platforms</h3>
              <div className="grid grid-cols-4 gap-4">
                {[
                  { icon: Youtube, color: 'text-red-500', label: 'YouTube' },
                  { icon: Instagram, color: 'text-pink-500', label: 'Instagram' },
                  { icon: Twitter, color: 'text-blue-400', label: 'Twitter' },
                  { icon: Facebook, color: 'text-blue-600', label: 'Facebook' },
                ].map((p, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center hover:border-zinc-700 transition-colors">
                      <p.icon className={p.color} size={24} />
                    </div>
                    <span className="text-[10px] text-zinc-500 font-medium">{p.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-6 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Downloads</h2>
              <button
                onClick={() => setDownloads([])}
                className="text-zinc-500 hover:text-rose-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>

            {downloads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4 text-zinc-600">
                <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center">
                  <History size={40} />
                </div>
                <p className="text-sm">No recent downloads found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {downloads.map((item) => (
                  <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group">
                    <div className="flex p-3 gap-3">
                      <div className="w-24 h-16 bg-zinc-800 rounded-lg flex-shrink-0 relative overflow-hidden">
                        <img src={item.metadata.thumbnail} className="w-full h-full object-cover opacity-80" alt="" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h4 className="text-sm font-medium truncate pr-6">{item.metadata.title}</h4>
                        <p className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1">
                          <span className="font-bold text-indigo-400 uppercase">{item.metadata.platform}</span>
                          <span>•</span>
                          <span>{item.metadata.duration}</span>
                        </p>
                      </div>
                      <button onClick={() => deleteDownload(item.id)} className="p-1 text-zinc-500 hover:text-rose-500"><Trash2 size={16} /></button>
                    </div>
                    <div className="px-3 pb-3 space-y-3">
                      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-300 ${item.status === DownloadStatus.COMPLETED ? 'bg-emerald-500' : item.status === DownloadStatus.ERROR ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${item.status === DownloadStatus.COMPLETED ? 100 : item.status === DownloadStatus.ERROR ? 100 : 50}%` }} />
                      </div>

                      {item.status === DownloadStatus.COMPLETED && item.downloadUrl && (
                        <a
                          href={item.downloadUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded-xl transition-all active:scale-95"
                        >
                          <Download size={14} />
                          SAVE TO DEVICE
                        </a>
                      )}

                      {item.status === DownloadStatus.DOWNLOADING && (
                        <div className="flex items-center justify-center gap-2 text-indigo-400 text-[10px] font-bold animate-pulse">
                          <Loader2 size={12} className="animate-spin" />
                          DOWNLOADING FROM SERVER...
                        </div>
                      )}

                      {item.status === DownloadStatus.ERROR && (
                        <div className="text-rose-500 text-[10px] font-bold text-center">
                          DOWNLOAD FAILED. CHECK SERVER console.
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-6 space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
            <h2 className="text-2xl font-semibold">Deployment & Install</h2>

            <div className="space-y-8">
              {/* GitHub Deployment Section */}
              <section className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-zinc-800 flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Github size={20} />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Host on GitHub (Free)</h3>
                </div>
                <div className="p-5 space-y-5">
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold shrink-0">1</div>
                      <p className="text-xs text-zinc-400">Create a new <b>Public Repository</b> on <a href="https://github.com/new" target="_blank" className="text-indigo-400 font-bold underline">GitHub.com</a>.</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold shrink-0">2</div>
                      <p className="text-xs text-zinc-400">Click <b>"uploading an existing file"</b> and drag all your project files there.</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold shrink-0">3</div>
                      <div className="text-xs text-zinc-400 space-y-2">
                        <p>Go to <b>Settings</b> {'>'} <b>Pages</b>.</p>
                        <p className="bg-indigo-500/10 p-2 rounded border border-indigo-500/20 text-indigo-300">
                          Build and deployment {'>'} Source: <b>Deploy from a branch</b><br />
                          Branch: <b>main</b> / <b>(root)</b>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold shrink-0">4</div>
                      <p className="text-xs text-zinc-400">Wait 1 minute, then visit your new URL on your phone!</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Install on Mobile Section */}
              <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <Smartphone className="text-indigo-400" size={24} />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300">Download to Home Screen</h3>
                </div>
                <div className="space-y-4 text-xs text-zinc-300 leading-relaxed">
                  <p>Once your site is live on GitHub:</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      Open your link in <b>Chrome</b> (Android) or <b>Safari</b> (iOS).
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      Tap the menu <b>(⋮)</b> and select <b>"Install App"</b>.
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      It will appear as a <b>real app</b> on your home screen!
                    </li>
                  </ul>
                </div>
              </section>

              <div className="pt-4 flex flex-col items-center gap-2 opacity-50">
                <Download size={20} className="text-zinc-600" />
                <p className="text-[10px] text-zinc-700 font-mono">APP_VERSION_1.2.0_STABLE</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800 px-8 py-4 z-50 safe-bottom">
        <div className="flex justify-between items-center">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-indigo-500' : 'text-zinc-500'}`}>
            <Download size={22} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase">Search</span>
          </button>
          <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-indigo-500' : 'text-zinc-500'}`}>
            <History size={22} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase">Archive</span>
          </button>
          <button onClick={() => setActiveTab('settings')} className={`flex flex-col items-center gap-1 ${activeTab === 'settings' ? 'text-indigo-500' : 'text-zinc-500'}`}>
            <Globe size={22} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase">Deploy</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;
