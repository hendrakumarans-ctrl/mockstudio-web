import React, { useState } from 'react';
import {
  BatteryVariant,
  DeviceFrameStyle,
  MockupTheme,
  StatusBarConfig,
} from '../../types/mockup';

interface DeviceFrameProps {
  frame: DeviceFrameStyle;
  theme: MockupTheme;
  statusBar: StatusBarConfig;
  onTimeChange?: (newTime: string) => void;
  isExporting?: boolean;
  hideHomeIndicator?: boolean;
  children: React.ReactNode;
  statusBarBgClass?: string;
}

export const BatteryIcon: React.FC<{
  level: number;
  variant: BatteryVariant;
  isDark?: boolean;
}> = ({ level, variant, isDark = false }) => {
  const clamped = Math.max(5, Math.min(100, Math.round(level)));

  if (variant === 'no-number') {
    return (
      <div
        className={`relative flex items-center justify-end w-[24px] h-[13px] rounded-[4px] border-[1.5px] p-[1.5px] overflow-hidden shrink-0 ${
          isDark ? 'border-[#FFFFFF]/90 text-[#FFFFFF]' : 'border-current'
        }`}
      >
        <div
          className="h-full rounded-[1px] transition-all"
          style={{
            width: `${clamped}%`,
            backgroundColor: clamped <= 15 ? '#EF4444' : isDark ? '#FFFFFF' : 'currentColor',
          }}
        />
      </div>
    );
  }

  if (variant === 'classic') {
    return (
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[10px] font-medium tabular-nums leading-none">
          {clamped}%
        </span>
        <div className="flex items-center gap-[1.5px]">
          <div className="relative flex items-center w-[21px] h-[11px] rounded-[2.5px] border-[1.4px] border-current p-[1.5px]">
            <div
              className={`h-full rounded-[1px] ${
                clamped <= 15 ? 'bg-red-500' : 'bg-current'
              }`}
              style={{ width: `${clamped}%` }}
            />
          </div>
          <div className="w-[1.5px] h-[4.5px] rounded-r-sm bg-current" />
        </div>
      </div>
    );
  }

  const fillColor =
    variant === 'pill-blue'
      ? '#5C96FF'
      : variant === 'pill-green' || variant === 'charging'
      ? '#22C55E'
      : isDark
      ? 'rgba(255,255,255,0.42)'
      : 'rgba(15,23,42,0.28)';

  return (
    <div
      className={`relative flex items-center justify-center w-[24px] h-[13px] rounded-[4px] border-[1.5px] overflow-hidden shrink-0 ${
        isDark ? 'border-[#FFFFFF]/90 text-[#FFFFFF]' : 'border-current'
      }`}
    >
      <div
        className="absolute left-[1px] top-[1px] bottom-[1px] rounded-[2px] transition-all"
        style={{
          width: `calc(${clamped}% - 2px)`,
          backgroundColor: clamped <= 15 ? '#EF4444' : fillColor,
        }}
      />
      <span className="relative z-10 flex items-center gap-[1px] text-[9.5px] font-bold tracking-tight tabular-nums leading-none">
        <span>{clamped}</span>
        {variant === 'charging' && (
          <svg
            className="w-[6px] h-[7px] shrink-0"
            viewBox="0 0 10 14"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M5.8 0.5L1 7.6h3.4L3.8 13.5 9 6.4H5.6L5.8 0.5z" />
          </svg>
        )}
      </span>
    </div>
  );
};

const SignalBarsSvg: React.FC<{
  signal: 1 | 2 | 3 | 4;
  networkLabel?: '4G' | '5G' | null;
}> = ({ signal, networkLabel = null }) => {
  const showDataPrefix = networkLabel === '4G' || networkLabel === '5G';

  if (showDataPrefix) {
    return (
      <svg
        className="h-[13px] w-auto shrink-0"
        viewBox="0 0 47 30"
        fill="currentColor"
        aria-label={`Sinyal ${networkLabel}`}
      >
        {/* 4G / 5G label at top-left */}
        <text
          x="0"
          y="12.5"
          fontSize="13.5"
          fontWeight="800"
          letterSpacing="-0.5"
          fontFamily="'Roboto', sans-serif"
        >
          {networkLabel}
        </text>
        {/* Upload (top, dim) & Download (bottom, active) indicators under 4G/5G */}
        <circle cx="4.2" cy="18.2" r="2.35" opacity={0.28} />
        <circle cx="4.2" cy="25.6" r="2.35" opacity={1} />

        {/* 4 rounded pill signal bars matching reference */}
        <rect x="13" y="16.5" width="4.8" height="11.5" rx="2.4" opacity={signal >= 1 ? 1 : 0.28} />
        <rect x="21.5" y="15.5" width="4.8" height="12.5" rx="2.4" opacity={signal >= 2 ? 1 : 0.28} />
        <rect x="30" y="3.5" width="4.8" height="24.5" rx="2.4" opacity={signal >= 3 ? 1 : 0.28} />
        <circle cx="40.9" cy="4.2" r="2.65" opacity={signal >= 4 ? 1 : 0.28} />
        <rect x="38.5" y="9.8" width="4.8" height="18.2" rx="2.4" opacity={signal >= 4 ? 1 : 0.28} />
      </svg>
    );
  }

  return (
    <svg
      className="h-[13px] w-auto shrink-0"
      viewBox="0 0 33 30"
      fill="currentColor"
      aria-label="Sinyal seluler"
    >
      <rect x="0.5" y="16.5" width="4.8" height="11.5" rx="2.4" opacity={signal >= 1 ? 1 : 0.28} />
      <rect x="9" y="15.5" width="4.8" height="12.5" rx="2.4" opacity={signal >= 2 ? 1 : 0.28} />
      <rect x="17.5" y="3.5" width="4.8" height="24.5" rx="2.4" opacity={signal >= 3 ? 1 : 0.28} />
      <circle cx="28.4" cy="4.2" r="2.65" opacity={signal >= 4 ? 1 : 0.28} />
      <rect x="26" y="9.8" width="4.8" height="18.2" rx="2.4" opacity={signal >= 4 ? 1 : 0.28} />
    </svg>
  );
};

export const StatusBar: React.FC<{
  config: StatusBarConfig;
  theme: MockupTheme;
  onTimeChange?: (newTime: string) => void;
  isExporting?: boolean;
  isFrameless?: boolean;
}> = ({ config, theme, onTimeChange, isExporting = false, isFrameless = false }) => {
  const [editingTime, setEditingTime] = useState(false);

  if (!config.visible) return null;

  const isDark = theme === 'dark';
  const textColor = isDark ? 'text-[#FFFFFF]' : 'text-[#111B21]';
  const iconBaseDir = isDark ? '/assets/icons_dark_hd' : '/assets/icons_hd';
  const iconToneClass = isDark ? 'opacity-95' : 'mix-blend-multiply opacity-95';
  const activeNetworkLabel: '4G' | '5G' | null =
    config.network === '4G' || config.network === '5G' ? config.network : null;

  return (
    <div
      className={`relative z-20 flex items-center justify-between ${
        isFrameless ? 'px-4 pt-2 pb-1' : 'px-5 pt-2.5 pb-1'
      } select-none ${textColor}`}
      style={{ fontFamily: "'Roboto', sans-serif" }}
    >
      {/* Left: Editable Time + WhatsApp Notification Icons */}
      <div className="flex items-center gap-[5px] min-w-0">
        {editingTime && !isExporting && onTimeChange ? (
          <input
            type="text"
            autoFocus
            value={config.time}
            onChange={(e) => onTimeChange(e.target.value)}
            onBlur={() => setEditingTime(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                setEditingTime(false);
              }
            }}
            maxLength={8}
            aria-label="Edit jam status bar"
            className="w-12 bg-black/10 dark:bg-white/15 rounded px-1 py-0.5 text-[13.5px] font-medium tracking-[-0.01em] tabular-nums leading-none focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        ) : (
          <button
            type="button"
            onClick={() => onTimeChange && setEditingTime(true)}
            title="Klik untuk ganti jam"
            className="text-[13.5px] font-medium tracking-[-0.01em] tabular-nums leading-none hover:opacity-70 transition-opacity cursor-pointer"
          >
            {config.time || '9:09'}
          </button>
        )}

        {config.showNotifIcons && (
          <div className="flex items-center gap-[4px] shrink-0">
            <img
              src={`${iconBaseDir}/wa_icon.png`}
              alt="Notifikasi WhatsApp"
              referrerPolicy="no-referrer"
              className="h-[12px] w-[12px] object-contain pointer-events-none select-none shrink-0 opacity-95"
            />
            <div className="flex items-center gap-[2.2px]" aria-hidden="true">
              <span className="w-[2.1px] h-[2.1px] rounded-full bg-current opacity-90" />
              <span className="w-[2.1px] h-[2.1px] rounded-full bg-current opacity-90" />
              <span className="w-[2.1px] h-[2.1px] rounded-full bg-current opacity-90" />
            </div>
          </div>
        )}
      </div>

      {/* Right: Silent Bell, Airplane Mode, 4G/5G + Signal (Single / Dual SIM), Wi-Fi, Battery */}
      <div className="flex items-center gap-[5px] shrink-0">
        {config.showSilent && (
          <img
            src={`${iconBaseDir}/silent.png`}
            alt="Mode hening"
            referrerPolicy="no-referrer"
            className={`h-[12px] w-auto object-contain pointer-events-none select-none shrink-0 ${iconToneClass}`}
          />
        )}

        {config.showAirplane && (
          <svg
            className="w-[13px] h-[13px] shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M21 12c0-.9-.7-1.6-1.6-1.6h-5.3L9.3 3.2H7.5l2.4 7.2H5.1L3.3 8.1H1.9l1 3.9-1 3.9h1.4l1.8-2.3h4.8l-2.4 7.2h1.8l4.8-7.2h5.3c.9 0 1.6-.7 1.6-1.6Z" />
          </svg>
        )}

        {config.showSignal && (
          <div className="flex items-center gap-[3.5px] shrink-0">
            <SignalBarsSvg
              signal={config.signal}
              networkLabel={activeNetworkLabel}
            />
            {config.dualSim && <SignalBarsSvg signal={config.signal} />}
          </div>
        )}

        {config.showWifi && (
          <img
            src={`${iconBaseDir}/wifi.png`}
            alt="Wi-Fi"
            referrerPolicy="no-referrer"
            className={`h-[11.5px] w-auto object-contain pointer-events-none select-none shrink-0 ${iconToneClass}`}
          />
        )}

        <BatteryIcon
          level={config.battery}
          variant={config.batteryVariant}
          isDark={isDark}
        />
      </div>
    </div>
  );
};

export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  frame,
  theme,
  statusBar,
  onTimeChange,
  isExporting = false,
  hideHomeIndicator = false,
  children,
  statusBarBgClass = '',
}) => {
  const isFrameless = frame === 'none';
  const isIphone = frame === 'iphone';

  if (isFrameless) {
    return (
      <div
        className={`relative w-[375px] h-[740px] flex flex-col overflow-hidden rounded-none shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] ring-1 ${
          theme === 'dark' ? 'ring-white/10 bg-[#0B141A]' : 'ring-slate-900/10 bg-white'
        }`}
      >
        <div className={statusBarBgClass}>
          <StatusBar
            config={statusBar}
            theme={theme}
            onTimeChange={onTimeChange}
            isExporting={isExporting}
            isFrameless
          />
        </div>
        <div className="flex-1 flex flex-col min-h-0 relative">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`relative p-[11px] transition-colors ${
        isIphone
          ? 'rounded-[52px] bg-[#1C1D21] shadow-[0_32px_70px_-18px_rgba(15,23,42,0.45),inset_0_0_0_2px_rgba(255,255,255,0.14)]'
          : 'rounded-[36px] bg-[#17191D] shadow-[0_30px_65px_-18px_rgba(15,23,42,0.42),inset_0_0_0_2px_rgba(255,255,255,0.1)]'
      }`}
    >
      {/* Side hardware buttons */}
      <div className="absolute -left-[3px] top-[110px] w-[3px] h-[28px] bg-[#2D3039] rounded-l-sm" />
      <div className="absolute -left-[3px] top-[154px] w-[3px] h-[52px] bg-[#2D3039] rounded-l-sm" />
      <div className="absolute -left-[3px] top-[216px] w-[3px] h-[52px] bg-[#2D3039] rounded-l-sm" />
      <div className="absolute -right-[3px] top-[172px] w-[3px] h-[72px] bg-[#2D3039] rounded-r-sm" />

      {/* Inner Screen */}
      <div
        className={`relative w-[375px] h-[760px] flex flex-col overflow-hidden ${
          isIphone ? 'rounded-[41px]' : 'rounded-[26px]'
        } ${theme === 'dark' ? 'bg-[#0B141A]' : 'bg-white'}`}
      >
        <div className={statusBarBgClass}>
          {statusBar.visible ? (
            <StatusBar
              config={statusBar}
              theme={theme}
              onTimeChange={onTimeChange}
              isExporting={isExporting}
            />
          ) : (
            <div className={`${isIphone ? 'h-3' : 'h-2'} shrink-0`} />
          )}
        </div>
        <div className="flex-1 flex flex-col min-h-0 relative">{children}</div>

        {/* Home indicator bar */}
        {!hideHomeIndicator && (
          <div
            className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[124px] h-[4.5px] rounded-full z-30 ${
              theme === 'dark' ? 'bg-white/75' : 'bg-slate-900/75'
            }`}
          />
        )}
      </div>
    </div>
  );
};
