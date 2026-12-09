import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  MapPin,
  Mic,
  Pause,
  Phone,
  Play,
  Plus,
  Send,
  Sticker,
  Video,
} from 'lucide-react';
import { DEFAULT_DARK_WALLPAPER_URL, DEFAULT_WALLPAPER_URL } from '../../data/presets';
import { ChatMessage, MockupState, ReadReceipt } from '../../types/mockup';
import { GoogleKeyboard } from './GoogleKeyboard';

interface WhatsAppViewProps {
  state: MockupState;
  selectedMessageId: string | null;
  onSelectMessage: (id: string | null) => void;
  onQuickSend: (text: string) => void;
  onMoveMessage?: (
    draggedId: string,
    targetId: string,
    position: 'before' | 'after'
  ) => void;
  showKeyboard: boolean;
  onShowKeyboardChange: (show: boolean) => void;
  isExporting?: boolean;
}

const VerifiedBadge: React.FC = () => (
  <svg
    className="w-3.5 h-3.5 shrink-0 inline-block ml-1"
    viewBox="0 0 24 24"
    fill="none"
    aria-label="Terverifikasi"
  >
    <circle cx="12" cy="12" r="10" fill="#25D366" />
    <path
      d="M8.5 12.3l2.3 2.3 4.8-5.1"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WhatsAppTicks: React.FC<{ receipt: ReadReceipt; isDark: boolean }> = ({
  receipt,
  isDark,
}) => {
  if (receipt === 'none') return null;

  const color =
    receipt === 'read' ? '#53BDEB' : isDark ? '#8696A0' : '#667781';

  if (receipt === 'sent') {
    return (
      <svg className="w-[15px] h-[11px] shrink-0" viewBox="0 0 16 11" fill="none">
        <path
          d="M11.071.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.336-.146.47.47 0 0 0-.343.146l-.311.31a.445.445 0 0 0-.14.337c0 .136.047.25.14.343l2.996 2.996a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.64-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.331-.273Z"
          fill={color}
        />
      </svg>
    );
  }

  return (
    <svg className="w-[16px] h-[11px] shrink-0" viewBox="0 0 18 11" fill="none">
      <path
        d="M17.394.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-1.2-1.134-.65.802 1.56 1.56a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.64-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.44-.187Zm-5.12 0a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.336-.146.47.47 0 0 0-.343.146l-.311.31a.445.445 0 0 0-.14.337c0 .136.047.25.14.343l2.996 2.996a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.64-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.331-.273Z"
        fill={color}
      />
    </svg>
  );
};

const WAVE_HEIGHTS = [
  4, 8, 12, 7, 16, 20, 14, 9, 18, 22, 15, 11, 6, 13, 19, 16, 10, 7, 14, 18, 12, 8, 5, 9,
];

const VoiceBubbleContent: React.FC<{
  msg: ChatMessage;
  isMe: boolean;
  isDark: boolean;
  avatarUrl: string;
}> = ({ msg, isMe, isDark, avatarUrl }) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 0;
        }
        return prev + 8;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeColor = isMe ? '#53BDEB' : '#00A884';
  const inactiveColor = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(17,27,33,0.22)';

  return (
    <div className="flex items-center gap-2.5 min-w-[218px] pt-1 pb-0.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setPlaying((p) => !p);
        }}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
          isDark ? 'text-[#8696A0] hover:text-[#E9EDEF]' : 'text-[#54656F] hover:text-[#111B21]'
        }`}
        aria-label={playing ? 'Jeda pesan suara' : 'Putar pesan suara'}
      >
        {playing ? (
          <Pause className="w-5 h-5 fill-current" />
        ) : (
          <Play className="w-5 h-5 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div className="relative flex items-center gap-[2px] h-6">
          {WAVE_HEIGHTS.map((h, idx) => {
            const pct = (idx / WAVE_HEIGHTS.length) * 100;
            const filled = pct <= progress;
            return (
              <span
                key={idx}
                className="w-[2.5px] rounded-full transition-colors"
                style={{
                  height: `${h}px`,
                  backgroundColor: filled ? activeColor : inactiveColor,
                }}
              />
            );
          })}
          <span
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full transition-all"
            style={{
              left: `calc(${progress}% - 4px)`,
              backgroundColor: activeColor,
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[10.5px] leading-none tabular-nums opacity-75">
          <span>{msg.voiceDuration || '0:14'}</span>
        </div>
      </div>

      <div className="relative shrink-0">
        <img
          src={avatarUrl}
          alt="Avatar pengirim"
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-full object-cover bg-slate-300"
        />
        <span
          className={`absolute -bottom-0.5 -left-1 w-4 h-4 rounded-full flex items-center justify-center ${
            isDark ? 'bg-[#202C33]' : 'bg-white'
          }`}
        >
          <Mic
            className="w-3 h-3"
            style={{ color: isMe ? '#53BDEB' : '#00A884' }}
          />
        </span>
      </div>
    </div>
  );
};

const LocationCard: React.FC<{ msg: ChatMessage; isDark: boolean }> = ({ msg, isDark }) => (
  <div className="w-[228px] overflow-hidden rounded-[8px] mb-1">
    <div
      className={`relative h-[108px] w-full overflow-hidden ${
        isDark ? 'bg-[#1D2B36]' : 'bg-[#E5ECE4]'
      }`}
    >
      <svg className="w-full h-full" viewBox="0 0 240 120" fill="none">
        <rect x="0" y="0" width="240" height="120" fill={isDark ? '#1A2630' : '#EAE6DF'} />
        <rect x="14" y="12" width="64" height="36" rx="4" fill={isDark ? '#22352C' : '#CDE5C8'} />
        <rect x="155" y="64" width="72" height="44" rx="4" fill={isDark ? '#22352C' : '#CDE5C8'} />
        <path
          d="M-10 56 L250 44 M95 -10 L118 130 M0 96 L245 86 M185 -10 L165 130"
          stroke={isDark ? '#2C3D4A' : '#FFFFFF'}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M-10 56 L250 44 M95 -10 L118 130"
          stroke={isDark ? '#3B5160' : '#F8D482'}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-7 h-7 rounded-full bg-rose-500/20 flex items-center justify-center">
          <MapPin className="w-5 h-5 text-rose-600 fill-rose-500 drop-shadow" />
        </div>
      </div>
    </div>
    <div className="pt-1.5 px-0.5">
      <p className="text-[13px] font-semibold leading-snug truncate">
        {msg.locationTitle || 'Lokasi Terkini'}
      </p>
      {msg.locationAddress && (
        <p className="text-[11px] opacity-70 leading-tight truncate mt-0.5">
          {msg.locationAddress}
        </p>
      )}
    </div>
  </div>
);

export const WhatsAppView: React.FC<WhatsAppViewProps> = ({
  state,
  selectedMessageId,
  onSelectMessage,
  onQuickSend,
  onMoveMessage,
  showKeyboard,
  onShowKeyboardChange,
  isExporting = false,
}) => {
  const [composerText, setComposerText] = useState('');
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [hoverScrollTrack, setHoverScrollTrack] = useState(false);
  const [isDraggingScroll, setIsDraggingScroll] = useState(false);
  const [scrollIndicator, setScrollIndicator] = useState({
    canScroll: false,
    visible: false,
    topPct: 0,
    heightPct: 25,
  });
  const [dragState, setDragState] = useState<{
    draggedId: string;
    targetId: string | null;
    position: 'before' | 'after';
  } | null>(null);

  const messageListRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const scrollHideTimerRef = useRef<number | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const isDark = state.theme === 'dark';
  const isIOS = state.os === 'ios';
  const iconBaseDir = isDark ? '/assets/icons_dark_hd' : '/assets/icons_hd';

  const updateScrollState = (triggerIndicator: boolean) => {
    const el = messageListRef.current;
    if (!el) return;

    const maxScroll = el.scrollHeight - el.clientHeight;
    const canScroll = maxScroll > 4;
    const distanceFromBottom = maxScroll - el.scrollTop;
    setShowScrollToBottom(maxScroll > 12 && distanceFromBottom > 24);

    if (canScroll) {
      const heightPct = Math.max(14, Math.min(85, (el.clientHeight / el.scrollHeight) * 100));
      const topPct = (el.scrollTop / maxScroll) * (100 - heightPct);
      setScrollIndicator((prev) => ({
        canScroll: true,
        visible: triggerIndicator ? true : prev.visible,
        topPct,
        heightPct,
      }));

      if (triggerIndicator) {
        if (scrollHideTimerRef.current) {
          window.clearTimeout(scrollHideTimerRef.current);
        }
        scrollHideTimerRef.current = window.setTimeout(() => {
          setScrollIndicator((prev) => ({ ...prev, visible: false }));
        }, 900);
      }
    } else {
      setScrollIndicator({
        canScroll: false,
        visible: false,
        topPct: 0,
        heightPct: 25,
      });
    }
  };

  useEffect(() => {
    const el = messageListRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      updateScrollState(false);
    }
    return () => {
      if (scrollHideTimerRef.current) {
        window.clearTimeout(scrollHideTimerRef.current);
      }
    };
  }, [state.messages.length, showKeyboard]);

  useEffect(() => {
    updateScrollState(false);
  }, [state.messages]);

  useEffect(() => {
    const el = messageListRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => updateScrollState(false));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const handleScrollbarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isExporting) return;
    const listEl = messageListRef.current;
    const trackEl = scrollTrackRef.current;
    if (!listEl || !trackEl) return;

    e.preventDefault();
    e.stopPropagation();

    const maxScroll = listEl.scrollHeight - listEl.clientHeight;
    if (maxScroll <= 4) return;

    const trackRect = trackEl.getBoundingClientRect();
    const thumbHeightPx = (scrollIndicator.heightPct / 100) * trackRect.height;
    const usableTrackPx = Math.max(1, trackRect.height - thumbHeightPx);
    const currentThumbTopPx =
      trackRect.top + (scrollIndicator.topPct / 100) * trackRect.height;
    const clickedInsideThumb =
      e.clientY >= currentThumbTopPx - 4 &&
      e.clientY <= currentThumbTopPx + thumbHeightPx + 4;

    let startClientY = e.clientY;
    let startScrollTop = listEl.scrollTop;

    if (!clickedInsideThumb) {
      const clickOffsetInTrack = e.clientY - trackRect.top - thumbHeightPx / 2;
      const ratio = Math.max(0, Math.min(1, clickOffsetInTrack / usableTrackPx));
      startScrollTop = ratio * maxScroll;
      listEl.scrollTop = startScrollTop;
      updateScrollState(true);
    }

    setIsDraggingScroll(true);
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const latestMax = listEl.scrollHeight - listEl.clientHeight;
      if (latestMax <= 0) return;
      const latestTrackRect = trackEl.getBoundingClientRect();
      const latestThumbPx = (scrollIndicator.heightPct / 100) * latestTrackRect.height;
      const latestUsablePx = Math.max(1, latestTrackRect.height - latestThumbPx);
      const deltaY = moveEvent.clientY - startClientY;
      const nextScrollTop = Math.max(
        0,
        Math.min(latestMax, startScrollTop + (deltaY / latestUsablePx) * latestMax)
      );
      listEl.scrollTop = nextScrollTop;
      updateScrollState(true);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      document.body.style.userSelect = prevUserSelect;
      setIsDraggingScroll(false);
      dragCleanupRef.current = null;
      updateScrollState(true);
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  const handleBubblePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    msgId: string
  ) => {
    if (e.button !== 0 || isExporting || !onMoveMessage) return;
    if ((e.target as HTMLElement).closest('button')) return;

    const listEl = messageListRef.current;
    if (!listEl) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let isActive = false;
    let lastClientY = e.clientY;
    let currentTarget: { targetId: string | null; position: 'before' | 'after' } = {
      targetId: null,
      position: 'before',
    };
    let autoScrollRaf = 0;

    const computeDropTarget = (clientY: number) => {
      const rows = Array.from(
        listEl.querySelectorAll<HTMLElement>('[data-msg-id]')
      );
      if (rows.length === 0) return { targetId: null, position: 'before' as const };

      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (clientY < midY) {
          return {
            targetId: row.dataset.msgId || null,
            position: 'before' as const,
          };
        }
      }
      const lastRow = rows[rows.length - 1];
      return {
        targetId: lastRow.dataset.msgId || null,
        position: 'after' as const,
      };
    };

    const prevUserSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;

    const runAutoScroll = () => {
      if (!isActive) return;
      const listRect = listEl.getBoundingClientRect();
      const edgeThreshold = 36;
      let delta = 0;
      if (lastClientY < listRect.top + edgeThreshold) {
        delta = -6;
      } else if (lastClientY > listRect.bottom - edgeThreshold) {
        delta = 6;
      }
      if (delta !== 0) {
        listEl.scrollTop += delta;
        currentTarget = computeDropTarget(lastClientY);
        setDragState({
          draggedId: msgId,
          targetId: currentTarget.targetId,
          position: currentTarget.position,
        });
      }
      autoScrollRaf = window.requestAnimationFrame(runAutoScroll);
    };

    const handlePointerMove = (moveEvent: PointerEvent) => {
      lastClientY = moveEvent.clientY;
      const dist = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);
      if (!isActive && dist > 5) {
        isActive = true;
        suppressClickRef.current = true;
        onSelectMessage(msgId);
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'grabbing';
        autoScrollRaf = window.requestAnimationFrame(runAutoScroll);
      }

      if (isActive) {
        currentTarget = computeDropTarget(moveEvent.clientY);
        setDragState({
          draggedId: msgId,
          targetId: currentTarget.targetId,
          position: currentTarget.position,
        });
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', cleanup);
      if (autoScrollRaf) window.cancelAnimationFrame(autoScrollRaf);
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
      setDragState(null);
      dragCleanupRef.current = null;
      if (isActive) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    const handlePointerUp = () => {
      if (
        isActive &&
        currentTarget.targetId &&
        currentTarget.targetId !== msgId
      ) {
        onMoveMessage(msgId, currentTarget.targetId, currentTarget.position);
      }
      cleanup();
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', cleanup);
  };

  const scrollToBottom = () => {
    const el = messageListRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  };

  const getParticipant = (participantId?: string) =>
    state.participants.find((p) => p.id === participantId) || state.participants[0];

  const submitComposerText = () => {
    const trimmed = composerText.trim();
    if (!trimmed) return;
    onQuickSend(trimmed);
    setComposerText('');
  };

  const handleComposerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitComposerText();
  };

  const wallpaperImageSrc =
    state.wallpaperType === 'custom' && state.customWallpaperUrl
      ? state.customWallpaperUrl
      : state.wallpaperType !== 'solid'
      ? isDark
        ? DEFAULT_DARK_WALLPAPER_URL
        : DEFAULT_WALLPAPER_URL
      : null;

  return (
    <div
      className="relative flex-1 flex flex-col min-h-0"
      style={{
        fontFamily: "'Roboto', sans-serif",
        backgroundColor:
          state.wallpaperType === 'solid'
            ? state.wallpaperColor || (isDark ? '#0B141A' : '#EFEAE2')
            : isDark
            ? '#0B141A'
            : '#EFEAE2',
      }}
    >
      {wallpaperImageSrc && (
        <img
          src={wallpaperImageSrc}
          alt="Wallpaper WhatsApp"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />
      )}
      {isDark && state.wallpaperType === 'custom' && state.customWallpaperUrl && (
        <div className="absolute inset-0 bg-[#0B141A]/70 pointer-events-none" />
      )}

      {/* WhatsApp Top Bar */}
      <div
        className={`relative z-20 flex items-center justify-between px-2.5 py-2 border-b ${
          isIOS
            ? isDark
              ? 'bg-[#1F2C34]/95 border-white/5 text-[#E9EDEF]'
              : 'bg-[#F6F6F6]/95 border-black/10 text-[#111B21]'
            : isDark
            ? 'bg-[#1F2C34] border-white/5 text-[#E9EDEF]'
            : 'bg-[#FFFFFF] border-black/5 text-[#111B21]'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {isIOS ? (
            <div className="flex items-center text-[#007AFF] dark:text-[#0A84FF] shrink-0">
              <ChevronLeft className="w-6 h-6 -ml-1" />
              {state.unreadBadgeCount > 0 && (
                <span className="text-[14px] font-medium tabular-nums -ml-1 mr-1">
                  {state.unreadBadgeCount}
                </span>
              )}
            </div>
          ) : (
            <img
              src={`${iconBaseDir}/back.png`}
              alt="Kembali"
              referrerPolicy="no-referrer"
              className={`h-[17px] w-auto object-contain shrink-0 mr-1 pointer-events-none select-none ${
                isDark ? 'opacity-95' : 'mix-blend-multiply opacity-90'
              }`}
            />
          )}

          <img
            src={state.contactAvatar}
            alt={state.contactName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover shrink-0 bg-slate-200"
          />

          <div className="ml-1.5 min-w-0">
            <div className="flex items-center">
              <p className="text-[15px] font-semibold leading-tight truncate">
                {state.contactName}
              </p>
              {state.isVerifiedBusiness && <VerifiedBadge />}
            </div>
            <p
              className={`text-[11.5px] leading-tight truncate mt-0.5 ${
                isDark ? 'text-[#8696A0]' : 'text-[#667781]'
              }`}
            >
              {state.contactStatus}
            </p>
          </div>
        </div>

        {/* Action Icons */}
        <div
          className={`flex items-center ${
            isIOS ? 'gap-3.5 pr-1' : 'gap-[18px] pr-1.5'
          } shrink-0 ${
            isIOS
              ? isDark
                ? 'text-[#0A84FF]'
                : 'text-[#007AFF]'
              : isDark
              ? 'text-[#E9EDEF]'
              : 'text-[#54656F]'
          }`}
        >
          {isIOS ? (
            <>
              <Video className="w-[20px] h-[20px]" strokeWidth={1.9} />
              <Phone className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </>
          ) : (
            <>
              <img
                src={`${iconBaseDir}/video.png`}
                alt="Panggilan video"
                referrerPolicy="no-referrer"
                className={`h-[18px] w-auto object-contain pointer-events-none select-none shrink-0 ${
                  isDark ? 'opacity-95' : 'mix-blend-multiply opacity-90'
                }`}
              />
              <img
                src={`${iconBaseDir}/phone.png`}
                alt="Panggilan suara"
                referrerPolicy="no-referrer"
                className={`h-[18px] w-auto object-contain pointer-events-none select-none shrink-0 ${
                  isDark ? 'opacity-95' : 'mix-blend-multiply opacity-90'
                }`}
              />
              <img
                src={`${iconBaseDir}/dots.png`}
                alt="Menu lainnya"
                referrerPolicy="no-referrer"
                className={`h-[17px] w-auto object-contain pointer-events-none select-none shrink-0 ${
                  isDark ? 'opacity-95' : 'mix-blend-multiply opacity-90'
                }`}
              />
            </>
          )}
        </div>
      </div>

      {/* Message List Wrapper */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        <div
          ref={messageListRef}
          onScroll={() => updateScrollState(true)}
          onWheel={() => scrollIndicator.canScroll && updateScrollState(true)}
          className="flex-1 overflow-y-auto phone-scroll px-3 py-2.5 flex flex-col gap-1.5"
          onClick={() => {
            if (suppressClickRef.current) return;
            onSelectMessage(null);
            onShowKeyboardChange(false);
          }}
        >
        {state.messages.map((msg, idx) => {
          const isBeingDragged = !isExporting && dragState?.draggedId === msg.id;
          const showInsertBefore =
            !isExporting &&
            dragState &&
            dragState.draggedId !== msg.id &&
            dragState.targetId === msg.id &&
            dragState.position === 'before';
          const showInsertAfter =
            !isExporting &&
            dragState &&
            dragState.draggedId !== msg.id &&
            dragState.targetId === msg.id &&
            dragState.position === 'after';

          if (msg.kind === 'system') {
            const isSelected = !isExporting && selectedMessageId === msg.id;
            const isFirstSystem =
              state.messages.findIndex((m) => m.kind === 'system') === idx;
            return (
              <React.Fragment key={msg.id}>
                <div
                  data-msg-id={msg.id}
                  onPointerDown={(e) => handleBubblePointerDown(e, msg.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (suppressClickRef.current) return;
                    onSelectMessage(msg.id);
                  }}
                  className={`relative flex justify-center my-1.5 transition-all ${
                    isExporting
                      ? ''
                      : isBeingDragged
                      ? 'cursor-grabbing opacity-45 scale-[0.98]'
                      : 'cursor-grab'
                  }`}
                >
                  {showInsertBefore && (
                    <div className="pointer-events-none absolute -top-1.5 left-2 right-2 h-[2.5px] rounded-full bg-emerald-500 z-30 shadow-sm" />
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium shadow-[0_1px_0.5px_rgba(0,0,0,0.08)] transition-all ${
                      isDark
                        ? 'bg-[#182229] text-[#8696A0]'
                        : 'bg-[#FFFFFF]/95 text-[#54656F]'
                    } ${isSelected ? 'ring-2 ring-emerald-500' : ''}`}
                  >
                    {msg.text}
                  </span>
                  {showInsertAfter && (
                    <div className="pointer-events-none absolute -bottom-1.5 left-2 right-2 h-[2.5px] rounded-full bg-emerald-500 z-30 shadow-sm" />
                  )}
                </div>
                {isFirstSystem && (
                  <div
                    className={`w-full max-w-[294px] mx-auto mt-0.5 mb-1.5 px-3 py-2 rounded-[10px] text-center text-[11px] leading-[1.36] shadow-[0_1px_0.5px_rgba(0,0,0,0.06)] select-none ${
                      isDark
                        ? 'bg-[#182229] text-[#FFD279]'
                        : 'bg-[#FFEECD] text-[#54656F]'
                    }`}
                  >
                    <svg
                      className="w-[10px] h-[11px] inline-block align-[-1px] mr-1"
                      viewBox="0 0 12 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 5.5V3.8C3.5 2.42 4.62 1.3 6 1.3C7.38 1.3 8.5 2.42 8.5 3.8V5.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <rect
                        x="1.5"
                        y="5.5"
                        width="9"
                        height="7"
                        rx="1.8"
                        fill="currentColor"
                      />
                    </svg>
                    Pesan dan telepon terenkripsi secara end-to-end. Hanya orang di obrolan ini yang bisa membaca, mendengarkan, atau membagikannya.{' '}
                    <span className="font-bold">Pelajari selengkapnya</span>.
                  </div>
                )}
              </React.Fragment>
            );
          }

          const isMe = msg.sender === 'me';
          const prev = idx > 0 ? state.messages[idx - 1] : null;
          const isFirstInRun =
            !prev ||
            prev.kind === 'system' ||
            prev.sender !== msg.sender ||
            (state.chatType === 'group' && !isMe && prev.participantId !== msg.participantId);

          const participant = getParticipant(msg.participantId);
          const isSelected = !isExporting && selectedMessageId === msg.id;

          const bubbleBg = isMe
            ? isDark
              ? 'bg-[#005C4B] text-[#E9EDEF]'
              : 'bg-[#D9FDD3] text-[#111B21]'
            : isDark
            ? 'bg-[#202C33] text-[#E9EDEF]'
            : 'bg-[#FFFFFF] text-[#111B21]';

          const tailColor = isMe
            ? isDark
              ? '#005C4B'
              : '#D9FDD3'
            : isDark
            ? '#202C33'
            : '#FFFFFF';

          return (
            <div
              key={msg.id}
              data-msg-id={msg.id}
              onPointerDown={(e) => handleBubblePointerDown(e, msg.id)}
              onClick={(e) => {
                e.stopPropagation();
                if (suppressClickRef.current) return;
                onSelectMessage(msg.id);
              }}
              className={`relative flex flex-col group transition-transform ${
                isMe ? 'items-end' : 'items-start'
              } ${isFirstInRun ? 'mt-1.5' : 'mt-0'} ${msg.reaction ? 'mb-2.5' : ''} ${
                isExporting
                  ? ''
                  : isBeingDragged
                  ? 'cursor-grabbing opacity-45 scale-[0.98]'
                  : 'cursor-grab'
              }`}
            >
              {showInsertBefore && (
                <div className="pointer-events-none absolute -top-1 left-1 right-1 h-[2.5px] rounded-full bg-emerald-500 z-30 shadow-sm flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 -ml-0.5" />
                </div>
              )}
              <div
                className={`relative max-w-[82%] rounded-[10px] pl-2.5 pr-2 pt-[5.5px] pb-[4.5px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] transition-shadow ${bubbleBg} ${
                  isFirstInRun ? (isMe ? 'rounded-tr-[2px]' : 'rounded-tl-[2px]') : ''
                } ${isSelected ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
              >
                {isFirstInRun && (
                  <svg
                    viewBox="0 0 8 13"
                    width="8"
                    height="13"
                    className={`absolute top-0 ${
                      isMe ? '-right-[7px]' : '-left-[7px] -scale-x-100'
                    }`}
                    aria-hidden="true"
                  >
                    <path
                      fill={tailColor}
                      d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"
                    />
                  </svg>
                )}

                {state.chatType === 'group' && !isMe && isFirstInRun && (
                  <p
                    className="text-[12px] font-semibold leading-tight mb-0.5"
                    style={{ color: participant.color }}
                  >
                    {participant.name}
                  </p>
                )}

                {msg.replyToText && (
                  <div
                    className={`mb-1.5 rounded-[6px] px-2 py-1 border-l-[3.5px] ${
                      isDark ? 'bg-black/20' : 'bg-black/[0.045]'
                    }`}
                    style={{ borderLeftColor: '#00A884' }}
                  >
                    <p className="text-[11px] font-semibold text-[#00A884] leading-tight">
                      {msg.replyToSender || state.contactName}
                    </p>
                    <p className="text-[11.5px] opacity-75 leading-tight line-clamp-2 mt-0.5">
                      {msg.replyToText}
                    </p>
                  </div>
                )}

                {msg.kind === 'image' && msg.imageUrl && (
                  <div className="mb-1 overflow-hidden rounded-[7px]">
                    <img
                      src={msg.imageUrl}
                      alt={msg.text || 'Foto chat'}
                      referrerPolicy="no-referrer"
                      className="max-h-[210px] w-full object-cover"
                    />
                  </div>
                )}

                {msg.kind === 'location' && (
                  <LocationCard msg={msg} isDark={isDark} />
                )}

                {msg.kind === 'voice' ? (
                  <div className="relative">
                    <VoiceBubbleContent
                      msg={msg}
                      isMe={isMe}
                      isDark={isDark}
                      avatarUrl={
                        isMe
                          ? state.participants[1]?.avatarUrl || state.contactAvatar
                          : participant.avatarUrl
                      }
                    />
                    <div className="flex items-center justify-end gap-1 -mt-1.5 translate-y-[2px] pr-12">
                      <span
                        className={`text-[10.5px] tabular-nums leading-none ${
                          isDark ? 'text-[#8696A0]' : 'text-[#667781]'
                        }`}
                      >
                        {msg.time}
                      </span>
                      {isMe && <WhatsAppTicks receipt={msg.receipt} isDark={isDark} />}
                    </div>
                  </div>
                ) : (
                  <div className="text-[13.5px] leading-[1.36] whitespace-pre-wrap break-words">
                    {msg.kind !== 'location' && <span>{msg.text}</span>}
                    <span className="relative top-[2.5px] inline-flex items-center gap-1 float-right ml-2 mt-[5px] select-none">
                      <span
                        className={`text-[10.5px] tabular-nums leading-none ${
                          isDark ? 'text-[#8696A0]' : 'text-[#667781]'
                        }`}
                      >
                        {msg.time}
                      </span>
                      {isMe && <WhatsAppTicks receipt={msg.receipt} isDark={isDark} />}
                    </span>
                  </div>
                )}

                {msg.reaction && (
                  <div
                    className={`absolute -bottom-3 ${
                      isMe ? 'right-2' : 'left-2'
                    } px-1.5 py-0.5 rounded-full text-[12px] leading-none shadow-sm border ${
                      isDark
                        ? 'bg-[#202C33] border-white/10'
                        : 'bg-white border-black/5'
                    }`}
                  >
                    {msg.reaction}
                  </div>
                )}
              </div>
              {showInsertAfter && (
                <div className="pointer-events-none absolute -bottom-1 left-1 right-1 h-[2.5px] rounded-full bg-emerald-500 z-30 shadow-sm flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 -ml-0.5" />
                </div>
              )}
            </div>
          );
        })}
        </div>

        {/* Interactive draggable right-edge scrollbar (auto-hides to right edge when idle) */}
        {!isExporting && scrollIndicator.canScroll && (
          <div
            ref={scrollTrackRef}
            onPointerDown={handleScrollbarPointerDown}
            onPointerEnter={() => setHoverScrollTrack(true)}
            onPointerLeave={() => setHoverScrollTrack(false)}
            onClick={(e) => e.stopPropagation()}
            title="Tahan klik kiri dan geser untuk menggulir chat"
            className="absolute right-0 top-1.5 bottom-1.5 w-[16px] z-20 cursor-pointer flex justify-end pr-[2.5px] select-none"
          >
            <div className="relative h-full w-full flex justify-end">
              <div
                className={`rounded-full transition-[transform,width,opacity,background-color] duration-200 ease-out ${
                  isDraggingScroll || hoverScrollTrack
                    ? `w-[5px] translate-x-0 opacity-95 ${isDark ? 'bg-white/60' : 'bg-black/45'}`
                    : scrollIndicator.visible
                    ? `w-[3.5px] translate-x-0 opacity-85 ${isDark ? 'bg-white/40' : 'bg-black/32'}`
                    : `w-[3.5px] translate-x-[10px] opacity-0 pointer-events-none ${isDark ? 'bg-white/30' : 'bg-black/22'}`
                }`}
                style={{
                  position: 'absolute',
                  top: `${scrollIndicator.topPct}%`,
                  height: `${scrollIndicator.heightPct}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Floating Scroll-to-Bottom Button (visible only when scrolled up) */}
        {showScrollToBottom && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              scrollToBottom();
            }}
            aria-label="Gulir ke pesan terbaru"
            title="Gulir ke bawah"
            className={`absolute bottom-2.5 right-3 z-20 w-[34px] h-[34px] rounded-full overflow-hidden flex items-center justify-center shadow-[0_1.5px_4px_rgba(11,20,26,0.28)] transition-transform active:scale-95 ${
              isDark ? 'bg-[#202C33] border border-white/10' : 'bg-white'
            }`}
          >
            {isDark ? (
              <img
                src="/assets/icons_dark_hd/scroll_down.png"
                alt="Gulir ke bawah"
                referrerPolicy="no-referrer"
                className="w-[15px] h-[15px] object-contain pointer-events-none select-none"
              />
            ) : (
              <img
                src="/assets/icons_hd/scroll_down.png"
                alt="Gulir ke bawah"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.24] pointer-events-none select-none"
              />
            )}
          </button>
        )}
      </div>

      {/* Bottom Composer Bar */}
      <form
        onSubmit={handleComposerSubmit}
        className={`relative z-20 w-full max-w-full min-w-0 px-2 pt-1.5 ${
          showKeyboard
            ? 'pb-1.5'
            : state.frame === 'none'
            ? 'pb-2'
            : 'pb-5'
        } flex items-center gap-1.5 ${
          isIOS
            ? isDark
              ? 'bg-[#1F2C34]/95'
              : 'bg-[#F6F6F6]/95'
            : 'bg-transparent'
        }`}
      >
        {isIOS ? (
          <>
            <Plus
              className={`w-6 h-6 shrink-0 ${
                isDark ? 'text-[#0A84FF]' : 'text-[#007AFF]'
              }`}
            />
            <div
              onClick={() => onShowKeyboardChange(true)}
              onTouchStart={() => onShowKeyboardChange(true)}
              className={`flex-1 min-w-0 flex items-center rounded-full px-3 py-1.5 border cursor-text ${
                isDark
                  ? 'bg-[#2A3942] border-white/10 text-[#E9EDEF]'
                  : 'bg-white border-black/10 text-[#111B21]'
              }`}
            >
              <input
                type="text"
                size={1}
                value={composerText}
                onFocus={() => onShowKeyboardChange(true)}
                onClick={() => onShowKeyboardChange(true)}
                onChange={(e) => setComposerText(e.target.value)}
                placeholder="Ketik pesan..."
                className="flex-1 w-full min-w-0 bg-transparent text-[14.5px] focus:outline-none placeholder:text-[#8696A0]"
              />
              <Sticker className="w-[18px] h-[18px] text-[#8696A0] ml-1.5 shrink-0" />
            </div>
            {composerText.trim() ? (
              <button
                type="submit"
                className="w-8 h-8 rounded-full bg-[#1DAB61] text-white flex items-center justify-center shrink-0"
                aria-label="Kirim pesan"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <div
                className={`flex items-center gap-2.5 shrink-0 ${
                  isDark ? 'text-[#0A84FF]' : 'text-[#007AFF]'
                }`}
              >
                <Camera className="w-[21px] h-[21px]" strokeWidth={1.8} />
                <Mic className="w-[21px] h-[21px]" strokeWidth={1.8} />
              </div>
            )}
          </>
        ) : (
          <>
            <div
              onClick={() => onShowKeyboardChange(true)}
              onTouchStart={() => onShowKeyboardChange(true)}
              className={`flex-1 min-w-0 h-[50px] flex items-center gap-2.5 rounded-full px-3.5 shadow-[0_1px_2px_rgba(11,20,26,0.14)] cursor-text ${
                isDark ? 'bg-[#202C33] text-[#E9EDEF]' : 'bg-white text-[#111B21]'
              }`}
            >
              <img
                src={`${iconBaseDir}/sticker.png`}
                alt="Stiker"
                referrerPolicy="no-referrer"
                className={`w-[22px] h-[22px] object-contain shrink-0 pointer-events-none select-none ${
                  isDark ? '' : 'mix-blend-multiply'
                }`}
              />
              <input
                type="text"
                size={1}
                value={composerText}
                onFocus={() => onShowKeyboardChange(true)}
                onClick={() => onShowKeyboardChange(true)}
                onChange={(e) => setComposerText(e.target.value)}
                placeholder="Ketik pesan"
                className={`flex-1 w-full min-w-0 bg-transparent text-[16.5px] font-normal tracking-[-0.01em] caret-[#1DAB61] focus:outline-none ${
                  isDark ? 'placeholder:text-[#8696A0]' : 'placeholder:text-[#5F6D76]'
                }`}
              />
              <div className="flex items-center gap-3.5 pr-0.5 shrink-0">
                <img
                  src={`${iconBaseDir}/attach.png`}
                  alt="Lampirkan file"
                  referrerPolicy="no-referrer"
                  className={`h-[21px] w-auto object-contain shrink-0 pointer-events-none select-none ${
                    isDark ? '' : 'mix-blend-multiply'
                  }`}
                />
                <img
                  src={`${iconBaseDir}/camera.png`}
                  alt="Kamera"
                  referrerPolicy="no-referrer"
                  className={`h-[20px] w-auto object-contain shrink-0 pointer-events-none select-none ${
                    isDark ? '' : 'mix-blend-multiply'
                  }`}
                />
              </div>
            </div>
            <button
              type={composerText.trim() ? 'submit' : 'button'}
              className={`w-[50px] h-[50px] rounded-full overflow-hidden active:opacity-90 flex items-center justify-center shrink-0 shadow-[0_1.5px_3px_rgba(11,20,26,0.22)] transition-opacity ${
                isDark ? 'bg-[#21C063] text-[#0B141A]' : 'bg-[#1DAB61] text-white'
              }`}
              aria-label={composerText.trim() ? 'Kirim pesan' : 'Rekam suara'}
            >
              {composerText.trim() ? (
                <Send className="w-[21px] h-[21px] ml-0.5" />
              ) : isDark ? (
                <img
                  src="/assets/icons_dark_hd/mic.png"
                  alt="Pesan suara"
                  referrerPolicy="no-referrer"
                  className="w-[17px] h-[22px] object-contain pointer-events-none select-none"
                />
              ) : (
                <img
                  src="/assets/icons_hd/mic_fab.png"
                  alt="Pesan suara"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.15] pointer-events-none select-none"
                />
              )}
            </button>
          </>
        )}
      </form>

      {/* Google Keyboard Popup (Gboard) */}
      {showKeyboard && (
        <GoogleKeyboard
          value={composerText}
          onChange={setComposerText}
          onSend={submitComposerText}
          onClose={() => onShowKeyboardChange(false)}
        />
      )}
    </div>
  );
};
