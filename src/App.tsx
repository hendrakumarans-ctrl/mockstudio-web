import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toBlob, toPng } from 'html-to-image';
import {
  Check,
  Clock,
  Copy,
  Download,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import { DeviceFrame } from './components/phone/DeviceFrame';
import { WhatsAppView } from './components/phone/WhatsAppView';
import { InspectorPanel } from './components/studio/InspectorPanel';
import { CONVERSATION_PRESETS, DEFAULT_MOCKUP_STATE, PRESET_AVATARS } from './data/presets';
import { MockupState, Participant } from './types/mockup';
import { parsePhoneFromContactName } from './utils/phoneFormat';

const STORAGE_KEY = 'mockstudio_wa_state_v2';
const TAB_SESSION_KEY = 'mockstudio_wa_tab_state_v2';

function sanitizeDefaultAvatar(url: string | undefined, fallbackIdx = 0): string {
  const fallback = PRESET_AVATARS[fallbackIdx % PRESET_AVATARS.length].url;
  if (!url) return fallback;
  if (url.includes('/assets/avatars_hd/') && !url.includes('?v=5')) {
    return fallback;
  }
  if (url.startsWith('data:image/png;base64,') && url.length < 12000) {
    return fallback;
  }
  return url;
}

function loadInitialState(): MockupState {
  try {
    const saved =
      sessionStorage.getItem(TAB_SESSION_KEY) || localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_MOCKUP_STATE;
    const parsed = JSON.parse(saved);
    const hasStatusIconPack = typeof parsed?.statusBar?.show4G === 'boolean';
    const participants: Participant[] = Array.isArray(parsed.participants)
      ? parsed.participants.map((p: Participant, idx: number) => ({
          ...p,
          avatarUrl: sanitizeDefaultAvatar(p.avatarUrl, idx),
        }))
      : DEFAULT_MOCKUP_STATE.participants;
    const parsedPhone =
      typeof parsed.contactName === 'string' && parsed.contactName.trim().startsWith('+')
        ? parsePhoneFromContactName(parsed.contactName)
        : null;
    return {
      ...DEFAULT_MOCKUP_STATE,
      ...parsed,
      contactNameType: parsed.contactNameType || (parsedPhone ? 'phone' : 'text'),
      phoneRegionMode: parsed.phoneRegionMode || parsedPhone?.regionMode || 'id',
      phoneCountryId: parsed.phoneCountryId || parsedPhone?.countryId || 'ID',
      contactAvatar: sanitizeDefaultAvatar(parsed.contactAvatar, 0),
      participants,
      wallpaperType: parsed.wallpaperType || 'default',
      statusBar: hasStatusIconPack
        ? { ...DEFAULT_MOCKUP_STATE.statusBar, ...parsed.statusBar }
        : DEFAULT_MOCKUP_STATE.statusBar,
    };
  } catch {
    return DEFAULT_MOCKUP_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<MockupState>(loadInitialState);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [showKeyboard, setShowKeyboard] = useState<boolean>(false);
  const [studioDark, setStudioDark] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(0.92);
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'preview'>('preview');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const exportTargetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (studioDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [studioDark]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      sessionStorage.setItem(TAB_SESSION_KEY, serialized);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const handleQuickSend = useCallback((text: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          kind: 'text',
          sender: 'me',
          text,
          time: `${hh}:${mm}`,
          receipt: 'read',
        },
      ],
    }));
  }, []);

  const handleMoveMessage = useCallback(
    (draggedId: string, targetId: string, position: 'before' | 'after') => {
      if (draggedId === targetId) return;
      setState((prev) => {
        const fromIdx = prev.messages.findIndex((m) => m.id === draggedId);
        if (fromIdx < 0) return prev;
        const next = [...prev.messages];
        const [moved] = next.splice(fromIdx, 1);
        const targetIdx = next.findIndex((m) => m.id === targetId);
        if (targetIdx < 0) return prev;
        const insertIdx = position === 'before' ? targetIdx : targetIdx + 1;
        next.splice(insertIdx, 0, moved);
        return { ...prev, messages: next };
      });
    },
    []
  );

  const handleExportPng = async () => {
    if (!exportTargetRef.current || isExporting) return;
    setExportError(null);
    setIsExporting(true);

    try {
      await new Promise((r) => setTimeout(r, 60));
      const exportPixelRatio = state.frame === 'none' ? 2.88 : 3;
      const dataUrl = await toPng(exportTargetRef.current, {
        pixelRatio: exportPixelRatio,
        cacheBust: true,
      });

      const link = document.createElement('a');
      link.download = `whatsapp-chat-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setExportError('Gagal mengekspor PNG. Coba lagi atau gunakan gambar beresolusi lebih kecil.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (!exportTargetRef.current || isExporting) return;
    setExportError(null);
    setIsExporting(true);

    try {
      await new Promise((r) => setTimeout(r, 60));
      const exportPixelRatio = state.frame === 'none' ? 2.88 : 3;
      const blob = await toBlob(exportTargetRef.current, {
        pixelRatio: exportPixelRatio,
        cacheBust: true,
      });
      if (blob && navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedNotice(true);
        window.setTimeout(() => setCopiedNotice(false), 2200);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      setExportError('Salin otomatis tidak didukung di browser ini. Gunakan tombol Unduh PNG.');
    } finally {
      setIsExporting(false);
    }
  };

  const getStatusBarBg = () => {
    if (state.os === 'ios') {
      return state.theme === 'dark' ? 'bg-[#1F2C34]/95' : 'bg-[#F6F6F6]/95';
    }
    return state.theme === 'dark' ? 'bg-[#1F2C34]' : 'bg-[#FFFFFF]';
  };

  return (
    <div className="h-screen flex flex-col bg-[#F6F7F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Bar Contract: Brand wordmark — 4 concise template/action links — 1 primary CTA */}
      <header className="h-14 shrink-0 px-5 lg:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-8 z-30">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setState(DEFAULT_MOCKUP_STATE);
            setSelectedMessageId(null);
          }}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-display whitespace-nowrap shrink-0"
        >
          MockStudio
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {CONVERSATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setState((p) => ({ ...p, ...preset.patch }));
                setSelectedMessageId(null);
              }}
              className="py-4 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setState(DEFAULT_MOCKUP_STATE);
              setSelectedMessageId(null);
            }}
            className="py-4 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0"
          >
            Reset Awal
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleExportPng}
            disabled={isExporting}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Mengekspor...' : 'Unduh PNG'}</span>
          </button>
        </div>
      </header>

      {/* Mobile View Switcher (<1024px) */}
      <div className="lg:hidden px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Chat WhatsApp
        </span>
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setMobilePanel('editor')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              mobilePanel === 'editor'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel('preview')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              mobilePanel === 'preview'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            Pratinjau
          </button>
        </div>
      </div>

      {/* Main Studio Split Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        <div
          className={`${
            mobilePanel === 'editor' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-auto h-full min-h-0`}
        >
          <InspectorPanel
            state={state}
            onChange={setState}
            selectedMessageId={selectedMessageId}
            onSelectMessage={setSelectedMessageId}
            onReset={() => {
              setState(DEFAULT_MOCKUP_STATE);
              setSelectedMessageId(null);
            }}
          />
        </div>

        <main
          className={`${
            mobilePanel === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 flex-col min-w-0 min-h-0 studio-canvas-bg`}
        >
          {/* Workspace Toolbar */}
          <div className="px-4 lg:px-6 py-2.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              {/* OS Toggle */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['ios', 'android'] as const).map((os) => (
                  <button
                    key={os}
                    type="button"
                    onClick={() => setState((p) => ({ ...p, os }))}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      state.os === os
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {os === 'ios' ? 'iOS' : 'Android'}
                  </button>
                ))}
              </div>

              {/* Light / Dark */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['light', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setState((p) => ({ ...p, theme: t }))}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      state.theme === t
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t === 'light' ? 'Terang' : 'Gelap'}
                  </button>
                ))}
              </div>

              {/* Frame Toggle */}
              <button
                type="button"
                onClick={() =>
                  setState((p) => ({
                    ...p,
                    frame:
                      p.frame === 'iphone'
                        ? 'android'
                        : p.frame === 'android'
                        ? 'none'
                        : 'iphone',
                  }))
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                title="Ganti bingkai perangkat"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>
                  {state.frame === 'iphone'
                    ? 'Bingkai iPhone'
                    : state.frame === 'android'
                    ? 'Bingkai Android'
                    : 'Tanpa Bingkai'}
                </span>
              </button>

              {/* Quick Clock Editor */}
              <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <input
                  type="text"
                  value={state.statusBar.time}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      statusBar: { ...p.statusBar, time: e.target.value },
                    }))
                  }
                  maxLength={8}
                  aria-label="Jam status bar"
                  className="w-12 bg-transparent font-semibold text-slate-900 dark:text-white tabular-nums focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                {[0.78, 0.92, 1].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoom(z)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold tabular-nums ${
                      zoom === z
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    {Math.round(z * 100)}%
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyPng}
                disabled={isExporting}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
              >
                {copiedNotice ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin PNG</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStudioDark((d) => !d)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                title={studioDark ? 'Canvas Studio Terang' : 'Canvas Studio Gelap'}
                aria-label="Ubah tema canvas studio"
              >
                {studioDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {exportError && (
            <div className="mx-6 mt-3 px-3.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-200">
              {exportError}
            </div>
          )}

          {/* Centered Phone Canvas */}
          <div className="flex-1 overflow-auto studio-scroll flex items-center justify-center p-6">
            <div
              className="origin-center transition-transform duration-150"
              style={{ transform: `scale(${zoom})` }}
            >
              <div
                ref={exportTargetRef}
                className={state.frame === 'none' ? 'inline-block' : 'inline-block p-2'}
              >
                <DeviceFrame
                  frame={state.frame}
                  theme={state.theme}
                  statusBar={state.statusBar}
                  onTimeChange={(newTime) =>
                    setState((p) => ({
                      ...p,
                      statusBar: { ...p.statusBar, time: newTime },
                    }))
                  }
                  isExporting={isExporting}
                  hideHomeIndicator={showKeyboard}
                  statusBarBgClass={getStatusBarBg()}
                >
                  <WhatsAppView
                    state={state}
                    selectedMessageId={selectedMessageId}
                    onSelectMessage={setSelectedMessageId}
                    onQuickSend={handleQuickSend}
                    onMoveMessage={handleMoveMessage}
                    showKeyboard={showKeyboard}
                    onShowKeyboardChange={setShowKeyboard}
                    isExporting={isExporting}
                  />
                </DeviceFrame>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
