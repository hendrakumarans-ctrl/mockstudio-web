import React, { useState } from 'react';
import {
  Clipboard,
  CornerDownLeft,
  Delete,
  Languages,
  LayoutGrid,
  Mic,
  Settings,
  Smile,
  Sticker,
} from 'lucide-react';

interface GoogleKeyboardProps {
  value: string;
  onChange: (next: string) => void;
  onSend: () => void;
  onClose: () => void;
}

const NUM_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const ROW_1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const ROW_2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const ROW_3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

const SYM_ROW_1 = ['@', '#', 'Rp', '_', '&', '-', '+', '(', ')', '/'];
const SYM_ROW_2 = ['*', '"', "'", ':', ';', '!', '?', '~', '`'];
const SYM_ROW_3 = ['%', '=', '<', '>', '[', ']', '\\'];

export const GoogleKeyboard: React.FC<GoogleKeyboardProps> = ({
  value,
  onChange,
  onSend,
  onClose,
}) => {
  const [shifted, setShifted] = useState(true);
  const [symbolMode, setSymbolMode] = useState(false);

  const handleKeyPress = (char: string) => {
    const output = !symbolMode ? (shifted ? char.toUpperCase() : char.toLowerCase()) : char;
    onChange(value + output);
    if (shifted && !symbolMode && char !== ' ') {
      setShifted(false);
    }
  };

  const handleBackspace = () => {
    if (!value.length) return;
    onChange(value.slice(0, -1));
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative z-30 w-full select-none bg-[#1B1D1C] text-[#F1F3F2] pt-1.5 pb-2 px-1.5"
    >
      {/* Top Gboard Utility Bar */}
      <div className="flex items-center justify-between px-2 pb-2.5 pt-0.5">
        <button
          type="button"
          onClick={() => setSymbolMode((s) => !s)}
          className="w-7 h-7 flex items-center justify-center text-[#E3E5E4] hover:opacity-80"
          aria-label="Menu papan ketik"
        >
          <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={() => handleKeyPress('😊')}
          className="w-7 h-7 flex items-center justify-center text-[#E3E5E4] hover:opacity-80"
          aria-label="Stiker"
        >
          <Sticker className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>

        <button
          type="button"
          className="w-7 h-7 flex items-center justify-center text-[#E3E5E4] hover:opacity-80"
          aria-label="Papan klip"
        >
          <Clipboard className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>

        <button
          type="button"
          className="px-1.5 h-7 flex items-center justify-center text-[11px] font-extrabold tracking-tight text-[#E3E5E4] hover:opacity-80"
          aria-label="GIF"
        >
          GIF
        </button>

        <button
          type="button"
          className="w-7 h-7 flex items-center justify-center text-[#E3E5E4] hover:opacity-80"
          aria-label="Pengaturan"
        >
          <Settings className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>

        <button
          type="button"
          className="w-7 h-7 flex items-center justify-center text-[#E3E5E4] hover:opacity-80"
          aria-label="Terjemahkan"
        >
          <Languages className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>

        <button
          type="button"
          className="w-8 h-8 rounded-full bg-[#353836] flex items-center justify-center text-[#E3E5E4] active:bg-[#464A47]"
          aria-label="Dikte suara"
        >
          <Mic className="w-[16px] h-[16px]" strokeWidth={2} />
        </button>
      </div>

      {/* Keys Grid */}
      <div className="flex flex-col gap-[6px]">
        {/* Number Row: 1 2 3 4 5 6 7 8 9 0 */}
        <div className="grid grid-cols-10 gap-[5px]">
          {NUM_ROW.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="h-[34px] rounded-[6px] bg-[#333634] active:bg-[#484C49] text-[#F1F3F2] flex items-center justify-center text-[16px] font-normal tabular-nums transition-colors"
            >
              {num}
            </button>
          ))}
        </div>

        {/* Row 1: Q W E R T Y U I O P */}
        <div className="grid grid-cols-10 gap-[5px]">
          {(symbolMode ? SYM_ROW_1 : ROW_1).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleKeyPress(ch)}
              className="h-[37px] rounded-[6px] bg-[#333634] active:bg-[#484C49] text-[#F1F3F2] flex items-center justify-center text-[17px] font-normal transition-colors"
            >
              {!symbolMode ? (shifted ? ch : ch.toLowerCase()) : ch}
            </button>
          ))}
        </div>

        {/* Row 2: A S D F G H J K L */}
        <div className="grid grid-cols-9 gap-[5px] px-[17px]">
          {(symbolMode ? SYM_ROW_2 : ROW_2).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleKeyPress(ch)}
              className="h-[37px] rounded-[6px] bg-[#333634] active:bg-[#484C49] text-[#F1F3F2] flex items-center justify-center text-[17px] font-normal transition-colors"
            >
              {!symbolMode ? (shifted ? ch : ch.toLowerCase()) : ch}
            </button>
          ))}
        </div>

        {/* Row 3: Shift + Z X C V B N M + Backspace */}
        <div className="flex items-center gap-[5px]">
          <button
            type="button"
            onClick={() => {
              if (!symbolMode) setShifted((s) => !s);
            }}
            className={`w-[46px] h-[37px] rounded-[8px] flex items-center justify-center shrink-0 transition-colors ${
              shifted && !symbolMode
                ? 'bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE]'
                : 'bg-[#2C3B34] active:bg-[#384A42] text-[#C8DBD3]'
            }`}
            aria-label="Shift"
          >
            {symbolMode ? (
              <span className="text-[11px] font-semibold">=\\&lt;</span>
            ) : (
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 4l-8 8h5v7h6v-7h5l-8-8z" />
              </svg>
            )}
          </button>

          <div className="flex-1 grid grid-cols-7 gap-[5px]">
            {(symbolMode ? SYM_ROW_3 : ROW_3).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleKeyPress(ch)}
                className="h-[37px] rounded-[6px] bg-[#333634] active:bg-[#484C49] text-[#F1F3F2] flex items-center justify-center text-[17px] font-normal transition-colors"
              >
                {!symbolMode ? (shifted ? ch : ch.toLowerCase()) : ch}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleBackspace}
            className="w-[46px] h-[37px] rounded-[8px] bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE] flex items-center justify-center shrink-0 transition-colors"
            aria-label="Hapus karakter"
          >
            <Delete className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>
        </div>

        {/* Row 4: ?123 | , | Emoji | Indonesia | . | Return */}
        <div className="flex items-center gap-[5px]">
          <button
            type="button"
            onClick={() => setSymbolMode((s) => !s)}
            className="w-[48px] h-[38px] rounded-full bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE] flex items-center justify-center text-[12px] font-medium shrink-0 transition-colors"
          >
            {symbolMode ? 'ABC' : '?123'}
          </button>

          <button
            type="button"
            onClick={() => handleKeyPress(',')}
            className="w-[33px] h-[38px] rounded-[8px] bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE] flex items-center justify-center text-[17px] shrink-0 transition-colors"
          >
            ,
          </button>

          <button
            type="button"
            onClick={() => handleKeyPress('😊')}
            className="w-[34px] h-[38px] rounded-[8px] bg-[#333634] active:bg-[#484C49] text-[#E3E5E4] flex items-center justify-center shrink-0 transition-colors"
            aria-label="Emoji"
          >
            <Smile className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={() => handleKeyPress(' ')}
            className="flex-1 h-[38px] rounded-[8px] bg-[#333634] active:bg-[#484C49] text-[#E3E5E4] flex items-center justify-center text-[12px] font-normal transition-colors"
          >
            Indonesia
          </button>

          <button
            type="button"
            onClick={() => handleKeyPress('.')}
            className="w-[33px] h-[38px] rounded-[8px] bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE] flex items-center justify-center text-[17px] shrink-0 transition-colors"
          >
            .
          </button>

          <button
            type="button"
            onClick={() => {
              if (value.trim()) {
                onSend();
              } else {
                onChange(value + '\n');
              }
            }}
            className="w-[48px] h-[38px] rounded-full bg-[#31473E] active:bg-[#3D584D] text-[#E6F4EE] flex items-center justify-center shrink-0 transition-colors"
            aria-label="Kirim atau baris baru"
          >
            <CornerDownLeft className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Android Bottom Navigation Bar (Recents, Home, Back/Hide Keyboard) */}
      <div className="flex items-center justify-around pt-3 pb-1 px-8 text-[#A3A6A5]">
        <span
          className="w-[13px] h-[13px] rounded-[2.5px] bg-[#A3A6A5]/85 inline-block"
          aria-hidden="true"
        />
        <span
          className="w-[15px] h-[15px] rounded-full border-[1.8px] border-[#A3A6A5]/85 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="w-[8px] h-[8px] rounded-full bg-[#A3A6A5]/85" />
        </span>
        <button
          type="button"
          onClick={onClose}
          title="Tutup keyboard"
          aria-label="Tutup keyboard"
          className="p-1 hover:text-white transition-colors"
        >
          <svg className="w-[14px] h-[14px]" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2.5 4.5h11L8 12.5 2.5 4.5z" />
          </svg>
        </button>
      </div>
    </div>
  );
};
