import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageSquarePlus,
  Mic,
  Phone,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  Type,
  Upload,
  UserPlus,
} from 'lucide-react';
import { CONVERSATION_PRESETS, PRESET_AVATARS } from '../../data/presets';
import {
  BatteryVariant,
  ChatMessage,
  MessageKind,
  MockupState,
  ReadReceipt,
} from '../../types/mockup';
import {
  formatWhatsAppPhone,
  generateRandomPhoneLocal,
  getCountryRule,
  INDONESIA_PHONE_RULE,
  INTERNATIONAL_PHONE_RULES,
  parsePhoneFromContactName,
} from '../../utils/phoneFormat';
import { BatteryIcon } from '../phone/DeviceFrame';

interface InspectorPanelProps {
  state: MockupState;
  onChange: (updater: (prev: MockupState) => MockupState) => void;
  selectedMessageId: string | null;
  onSelectMessage: (id: string | null) => void;
  onReset: () => void;
}

type InspectorTab = 'messages' | 'contact' | 'device';

const QUICK_REACTIONS = ['', '❤️', '😂', '😮', '😢', '🙏', '🔥', '👍'];
const STATUS_QUICK_VALUES = [
  'online',
  'mengetik...',
  'terakhir dilihat hari ini pukul 09:30',
  'Akun Bisnis',
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  state,
  onChange,
  selectedMessageId,
  onSelectMessage,
  onReset,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('messages');
  const [draftKind, setDraftKind] = useState<MessageKind>('text');
  const [draftSender, setDraftSender] = useState<'me' | 'other'>('me');
  const [draftParticipantId, setDraftParticipantId] = useState<string>(
    state.participants[0]?.id || 'p1'
  );
  const [draftText, setDraftText] = useState('');
  const [draftTime, setDraftTime] = useState('09:24');
  const [draftReceipt, setDraftReceipt] = useState<ReadReceipt>('read');
  const [draftVoiceDuration, setDraftVoiceDuration] = useState('0:18');
  const [draftLocationTitle, setDraftLocationTitle] = useState('Stasiun MRT Senayan');
  const [draftLocationAddress, setDraftLocationAddress] = useState('Jl. Jend. Sudirman, Jakarta');
  const [draftImageUrl, setDraftImageUrl] = useState<string>('');
  const [draftReplyId, setDraftReplyId] = useState<string>('');

  const draftImageInputRef = useRef<HTMLInputElement>(null);
  const contactAvatarInputRef = useRef<HTMLInputElement>(null);
  const wallpaperInputRef = useRef<HTMLInputElement>(null);

  const readFileAsDataUrl = (file: File, cb: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftKind === 'text' && !draftText.trim()) return;
    if (draftKind === 'system' && !draftText.trim()) return;
    if (draftKind === 'image' && !draftImageUrl) return;

    const replyTarget = state.messages.find((m) => m.id === draftReplyId);
    const replySenderName = replyTarget
      ? replyTarget.sender === 'me'
        ? state.myName
        : state.chatType === 'group'
        ? state.participants.find((p) => p.id === replyTarget.participantId)?.name ||
          state.contactName
        : state.contactName
      : undefined;

    const newMsg: ChatMessage = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: draftKind,
      sender: draftKind === 'system' ? 'other' : draftSender,
      participantId:
        draftSender === 'other' && state.chatType === 'group'
          ? draftParticipantId
          : state.participants[0]?.id,
      text:
        draftKind === 'voice'
          ? 'Pesan suara'
          : draftKind === 'location'
          ? 'Lokasi dibagikan'
          : draftText.trim(),
      time: draftKind === 'system' ? '' : draftTime || '09:25',
      receipt: draftSender === 'me' ? draftReceipt : 'none',
      voiceDuration: draftKind === 'voice' ? draftVoiceDuration : undefined,
      imageUrl: draftKind === 'image' ? draftImageUrl : undefined,
      locationTitle: draftKind === 'location' ? draftLocationTitle : undefined,
      locationAddress: draftKind === 'location' ? draftLocationAddress : undefined,
      replyToText: replyTarget
        ? replyTarget.kind === 'voice'
          ? `Pesan suara (${replyTarget.voiceDuration || '0:14'})`
          : replyTarget.text
        : undefined,
      replyToSender: replySenderName,
    };

    onChange((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));

    setDraftText('');
    setDraftImageUrl('');
    setDraftReplyId('');
    onSelectMessage(newMsg.id);
  };

  const updateMessage = (id: string, patch: Partial<ChatMessage>) => {
    onChange((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const moveMessage = (id: string, dir: -1 | 1) => {
    onChange((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.messages.length) return prev;
      const next = [...prev.messages];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, messages: next };
    });
  };

  const duplicateMessage = (msg: ChatMessage) => {
    const copy: ChatMessage = {
      ...msg,
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    onChange((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === msg.id);
      const next = [...prev.messages];
      next.splice(idx + 1, 0, copy);
      return { ...prev, messages: next };
    });
    onSelectMessage(copy.id);
  };

  const deleteMessage = (id: string) => {
    onChange((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
    if (selectedMessageId === id) onSelectMessage(null);
  };

  return (
    <aside className="w-full lg:w-[420px] shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full min-h-0">
      {/* Segmented Inspector Tabs */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {[
            { id: 'messages' as const, label: 'Pesan' },
            { id: 'contact' as const, label: 'Kontak' },
            { id: 'device' as const, label: 'Jam & Perangkat' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-5">
        {activeTab === 'messages' && (
          <>
            {/* Template Presets */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Templat Percakapan
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      messages: [],
                    }))
                  }
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Kosongkan
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {CONVERSATION_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onChange((p) => ({ ...p, ...preset.patch }));
                      onSelectMessage(null);
                    }}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-left transition-colors"
                  >
                    <span className="block text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add New Message Form */}
            <form
              onSubmit={handleAddMessage}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-emerald-600" />
                  Tambah Gelembung Pesan
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {[
                  { id: 'text' as const, label: 'Teks', icon: Type },
                  { id: 'voice' as const, label: 'Suara', icon: Mic },
                  { id: 'image' as const, label: 'Foto', icon: ImageIcon },
                  { id: 'location' as const, label: 'Lokasi', icon: MapPin },
                  { id: 'system' as const, label: 'Info', icon: Plus },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setDraftKind(k.id)}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-medium flex flex-col items-center gap-0.5 border transition-colors ${
                        draftKind === k.id
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{k.label}</span>
                    </button>
                  );
                })}
              </div>

              {draftKind !== 'system' && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraftSender('me')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                      draftSender === 'me'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Pengirim (Saya)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftSender('other')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                      draftSender === 'other'
                        ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Lawan Bicara
                  </button>
                </div>
              )}

              {draftKind !== 'system' &&
                draftSender === 'other' &&
                state.chatType === 'group' && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Anggota Grup
                    </label>
                    <select
                      value={draftParticipantId}
                      onChange={(e) => setDraftParticipantId(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {state.participants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              {(draftKind === 'text' || draftKind === 'system' || draftKind === 'image') && (
                <textarea
                  rows={draftKind === 'system' ? 1 : 2}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder={
                    draftKind === 'system'
                      ? 'Contoh: Hari Ini atau Kemarin'
                      : draftKind === 'image'
                      ? 'Keterangan foto (opsional)...'
                      : 'Tulis isi pesan di sini...'
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              )}

              {draftKind === 'image' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => draftImageInputRef.current?.click()}
                    className="flex-1 py-2 px-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-emerald-500 flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {draftImageUrl ? 'Foto Dipilih (Ganti)' : 'Pilih Gambar dari Perangkat'}
                  </button>
                  <input
                    ref={draftImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readFileAsDataUrl(f, setDraftImageUrl);
                    }}
                  />
                </div>
              )}

              {draftKind === 'voice' && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Durasi Rekaman
                  </label>
                  <input
                    type="text"
                    value={draftVoiceDuration}
                    onChange={(e) => setDraftVoiceDuration(e.target.value)}
                    placeholder="0:18"
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              )}

              {draftKind === 'location' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draftLocationTitle}
                    onChange={(e) => setDraftLocationTitle(e.target.value)}
                    placeholder="Nama tempat"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={draftLocationAddress}
                    onChange={(e) => setDraftLocationAddress(e.target.value)}
                    placeholder="Alamat singkat"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              {draftKind !== 'system' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Jam Pesan
                    </label>
                    <input
                      type="text"
                      value={draftTime}
                      onChange={(e) => setDraftTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums"
                    />
                  </div>
                  {draftSender === 'me' && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Status Centang
                      </label>
                      <select
                        value={draftReceipt}
                        onChange={(e) => setDraftReceipt(e.target.value as ReadReceipt)}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="read">Centang 2 Biru (Dibaca)</option>
                        <option value="delivered">Centang 2 Abu (Terkirim)</option>
                        <option value="sent">Centang 1 (Proses)</option>
                        <option value="none">Tanpa Centang</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              {draftKind !== 'system' && state.messages.length > 0 && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Balas Pesan Sebelumnya (Opsional)
                  </label>
                  <select
                    value={draftReplyId}
                    onChange={(e) => setDraftReplyId(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="">Tidak membalas pesan tertentu</option>
                    {state.messages
                      .filter((m) => m.kind !== 'system')
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.sender === 'me' ? 'Saya' : state.contactName}:{' '}
                          {m.text.slice(0, 34)}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                Tambah ke Obrolan
              </button>
            </form>

            {/* Existing Messages List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Daftar Pesan ({state.messages.length})
                </span>
                <span className="text-[11px] text-slate-500">Klik pesan untuk edit</span>
              </div>

              {state.messages.length === 0 ? (
                <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs text-slate-500">
                    Belum ada pesan. Tambahkan gelembung pesan di atas atau muat templat.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {state.messages.map((msg) => {
                    const isSelected = selectedMessageId === msg.id;
                    const senderLabel =
                      msg.kind === 'system'
                        ? 'Pembatas'
                        : msg.sender === 'me'
                        ? 'Saya'
                        : state.chatType === 'group'
                        ? state.participants.find((p) => p.id === msg.participantId)?.name ||
                          state.contactName
                        : state.contactName;

                    return (
                      <div
                        key={msg.id}
                        className={`rounded-xl border transition-colors ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectMessage(isSelected ? null : msg.id)}
                          className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {senderLabel}
                              </span>
                              {msg.time && (
                                <>
                                  <span>·</span>
                                  <span className="tabular-nums">{msg.time}</span>
                                </>
                              )}
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 truncate mt-0.5">
                              {msg.kind === 'voice'
                                ? `Pesan suara (${msg.voiceDuration || '0:14'})`
                                : msg.kind === 'location'
                                ? msg.locationTitle || 'Lokasi'
                                : msg.text || 'Foto'}
                            </p>
                          </div>
                        </button>

                        {isSelected && (
                          <div className="px-3 pb-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                            {msg.kind !== 'voice' && msg.kind !== 'location' && (
                              <textarea
                                rows={2}
                                value={msg.text}
                                onChange={(e) => updateMessage(msg.id, { text: e.target.value })}
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                              />
                            )}

                            {msg.kind === 'voice' && (
                              <input
                                type="text"
                                value={msg.voiceDuration || '0:14'}
                                onChange={(e) =>
                                  updateMessage(msg.id, { voiceDuration: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                              />
                            )}

                            {msg.kind !== 'system' && (
                              <div className="grid grid-cols-3 gap-1.5">
                                <select
                                  value={msg.sender}
                                  onChange={(e) =>
                                    updateMessage(msg.id, {
                                      sender: e.target.value as 'me' | 'other',
                                    })
                                  }
                                  className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                >
                                  <option value="me">Saya</option>
                                  <option value="other">Lawan</option>
                                </select>
                                <input
                                  type="text"
                                  value={msg.time}
                                  onChange={(e) => updateMessage(msg.id, { time: e.target.value })}
                                  className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                                />
                                {msg.sender === 'me' && (
                                  <select
                                    value={msg.receipt}
                                    onChange={(e) =>
                                      updateMessage(msg.id, {
                                        receipt: e.target.value as ReadReceipt,
                                      })
                                    }
                                    className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                  >
                                    <option value="read">Biru ✓✓</option>
                                    <option value="delivered">Abu ✓✓</option>
                                    <option value="sent">Satu ✓</option>
                                    <option value="none">Kosong</option>
                                  </select>
                                )}
                              </div>
                            )}

                            {msg.kind !== 'system' && (
                              <div>
                                <span className="block text-[10.5px] text-slate-500 mb-1">
                                  Reaksi Emoji
                                </span>
                                <div className="flex items-center gap-1 flex-wrap">
                                  {QUICK_REACTIONS.map((emoji) => (
                                    <button
                                      key={emoji || 'none'}
                                      type="button"
                                      onClick={() =>
                                        updateMessage(msg.id, { reaction: emoji || undefined })
                                      }
                                      className={`px-1.5 py-0.5 rounded text-xs border ${
                                        (msg.reaction || '') === emoji
                                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                                          : 'border-slate-200 dark:border-slate-700'
                                      }`}
                                    >
                                      {emoji || 'Off'}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-1">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => moveMessage(msg.id, -1)}
                                  className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Naikkan"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveMessage(msg.id, 1)}
                                  className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Turunkan"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => duplicateMessage(msg)}
                                  className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Duplikat"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteMessage(msg.id)}
                                className="px-2 py-1 rounded-md text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Hapus
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: CONTACT */}
        {activeTab === 'contact' && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Tipe Obrolan
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'direct' as const, label: 'Chat Pribadi (1-on-1)' },
                  { id: 'group' as const, label: 'Obrolan Grup' },
                ].map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, chatType: ct.id }))}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      state.chatType === ct.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Foto Profil Kontak
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, contactAvatar: av.url }))}
                    className={`relative rounded-full p-0.5 transition-all ${
                      state.contactAvatar === av.url
                        ? 'ring-2 ring-emerald-600'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={av.url}
                      alt={av.label}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shadow-sm bg-slate-200"
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => contactAvatarInputRef.current?.click()}
                  className="w-11 h-11 rounded-full border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-500 hover:border-emerald-500 hover:text-emerald-600 bg-slate-50 dark:bg-slate-800"
                  title="Unggah foto sendiri"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
                <input
                  ref={contactAvatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      readFileAsDataUrl(f, (url) =>
                        onChange((p) => ({ ...p, contactAvatar: url }))
                      );
                    }
                  }}
                />
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {state.chatType === 'group' ? 'Nama Grup' : 'Nama Kontak'}
                  </label>
                  {state.chatType !== 'group' && (
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            contactNameType: 'text',
                            contactName:
                              p.contactTextName && !p.contactTextName.trim().startsWith('+')
                                ? p.contactTextName
                                : !p.contactName.trim().startsWith('+')
                                ? p.contactName
                                : 'Maya Putri',
                          }))
                        }
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                          (state.contactNameType || 'text') === 'text'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <Type className="w-3 h-3" />
                        Huruf
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => {
                            const savedText = !p.contactName.trim().startsWith('+')
                              ? p.contactName
                              : p.contactTextName || 'Maya Putri';
                            const regionMode = p.phoneRegionMode || 'id';
                            const countryId =
                              regionMode === 'id'
                                ? 'ID'
                                : p.phoneCountryId && p.phoneCountryId !== 'ID'
                                ? p.phoneCountryId
                                : 'US';
                            const alreadyPhone = p.contactName.trim().startsWith('+');
                            const nextName = alreadyPhone
                              ? p.contactName
                              : formatWhatsAppPhone(
                                  countryId,
                                  getCountryRule(countryId).sampleLocal,
                                  p.phoneCustomDialCode
                                ).formattedFull;
                            return {
                              ...p,
                              contactNameType: 'phone',
                              contactTextName: savedText,
                              phoneRegionMode: regionMode,
                              phoneCountryId: countryId,
                              contactName: nextName,
                            };
                          })
                        }
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                          state.contactNameType === 'phone'
                            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <Phone className="w-3 h-3" />
                        Angka
                      </button>
                    </div>
                  )}
                </div>

                {state.chatType === 'group' || (state.contactNameType || 'text') === 'text' ? (
                  <input
                    type="text"
                    value={state.contactName}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        contactName: e.target.value,
                        contactTextName:
                          p.chatType === 'direct' ? e.target.value : p.contactTextName,
                      }))
                    }
                    placeholder={state.chatType === 'group' ? 'Nama grup...' : 'Contoh: Maya Putri'}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                ) : (
                  (() => {
                    const regionMode = state.phoneRegionMode || 'id';
                    const countryId =
                      regionMode === 'id'
                        ? 'ID'
                        : state.phoneCountryId && state.phoneCountryId !== 'ID'
                        ? state.phoneCountryId
                        : 'US';
                    const rule = getCountryRule(countryId);
                    const customDial = (state.phoneCustomDialCode || '39')
                      .replace(/\D/g, '')
                      .slice(0, 4);
                    const activeDial = countryId === 'CUSTOM' ? customDial || '1' : rule.dialCode;

                    const rawAfterDial = state.contactName.startsWith(`+${activeDial}`)
                      ? state.contactName.slice(activeDial.length + 1).trim()
                      : state.contactName;
                    const { formattedLocal, formattedFull } = formatWhatsAppPhone(
                      countryId,
                      rawAfterDial,
                      customDial
                    );

                    return (
                      <div className="space-y-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
                        {/* Region format toggle: Indonesia vs Internasional */}
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onChange((p) => ({
                                ...p,
                                phoneRegionMode: 'id',
                                phoneCountryId: 'ID',
                                contactName: formatWhatsAppPhone(
                                  'ID',
                                  INDONESIA_PHONE_RULE.sampleLocal
                                ).formattedFull,
                              }))
                            }
                            className={`py-1.5 px-2 rounded-lg text-[11.5px] font-semibold border transition-colors ${
                              regionMode === 'id'
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Indonesia (+62)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange((p) => {
                                const nextIntlId =
                                  p.phoneCountryId && p.phoneCountryId !== 'ID'
                                    ? p.phoneCountryId
                                    : 'US';
                                const nextRule = getCountryRule(nextIntlId);
                                return {
                                  ...p,
                                  phoneRegionMode: 'intl',
                                  phoneCountryId: nextIntlId,
                                  contactName: formatWhatsAppPhone(
                                    nextIntlId,
                                    nextRule.sampleLocal,
                                    p.phoneCustomDialCode
                                  ).formattedFull,
                                };
                              })
                            }
                            className={`py-1.5 px-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1 transition-colors ${
                              regionMode === 'intl'
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Globe className="w-3 h-3" />
                            Internasional
                          </button>
                        </div>

                        {regionMode === 'intl' && (
                          <select
                            value={countryId}
                            onChange={(e) => {
                              const nextId = e.target.value;
                              const nextRule = getCountryRule(nextId);
                              onChange((p) => ({
                                ...p,
                                phoneRegionMode: 'intl',
                                phoneCountryId: nextId,
                                contactName: formatWhatsAppPhone(
                                  nextId,
                                  nextRule.sampleLocal,
                                  p.phoneCustomDialCode
                                ).formattedFull,
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                          >
                            {INTERNATIONAL_PHONE_RULES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <div className="flex items-center gap-1.5">
                          {regionMode === 'intl' && countryId === 'CUSTOM' ? (
                            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 shrink-0">
                              <span className="text-xs font-semibold text-slate-500 mr-0.5">+</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={customDial}
                                onChange={(e) => {
                                  const nextDial = e.target.value.replace(/\D/g, '').slice(0, 4);
                                  onChange((p) => ({
                                    ...p,
                                    phoneCustomDialCode: nextDial,
                                    contactName: formatWhatsAppPhone(
                                      'CUSTOM',
                                      formattedLocal,
                                      nextDial
                                    ).formattedFull,
                                  }));
                                }}
                                placeholder="39"
                                className="w-10 text-xs font-semibold text-slate-900 dark:text-white bg-transparent focus:outline-none tabular-nums"
                                title="Kode negara"
                              />
                            </div>
                          ) : (
                            <span className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 shrink-0 tabular-nums">
                              +{activeDial}
                            </span>
                          )}

                          <input
                            type="text"
                            inputMode="tel"
                            value={formattedLocal}
                            onKeyDown={(e) => {
                              if (e.key !== 'Backspace') return;
                              const el = e.currentTarget;
                              const pos = el.selectionStart ?? 0;
                              const end = el.selectionEnd ?? 0;
                              if (pos === end && pos > 0 && /\D/.test(formattedLocal[pos - 1])) {
                                e.preventDefault();
                                // Remove the last digit before the separator
                                let cutIdx = pos - 1;
                                while (cutIdx > 0 && /\D/.test(formattedLocal[cutIdx - 1])) {
                                  cutIdx--;
                                }
                                if (cutIdx > 0) {
                                  const nextRaw =
                                    formattedLocal.slice(0, cutIdx - 1) +
                                    formattedLocal.slice(pos);
                                  const res = formatWhatsAppPhone(
                                    countryId,
                                    nextRaw,
                                    customDial
                                  );
                                  onChange((p) => ({ ...p, contactName: res.formattedFull }));
                                }
                              }
                            }}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.trim().startsWith('+')) {
                                const parsed = parsePhoneFromContactName(val);
                                if (parsed) {
                                  const res = formatWhatsAppPhone(
                                    parsed.countryId,
                                    parsed.localDigits,
                                    parsed.dialCode
                                  );
                                  onChange((p) => ({
                                    ...p,
                                    phoneRegionMode: parsed.regionMode,
                                    phoneCountryId: parsed.countryId,
                                    phoneCustomDialCode:
                                      parsed.countryId === 'CUSTOM'
                                        ? parsed.dialCode
                                        : p.phoneCustomDialCode,
                                    contactName: res.formattedFull,
                                  }));
                                  return;
                                }
                              }
                              const res = formatWhatsAppPhone(countryId, val, customDial);
                              onChange((p) => ({ ...p, contactName: res.formattedFull }));
                            }}
                            placeholder={rule.formatLocal(rule.sampleLocal)}
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                          />

                          <button
                            type="button"
                            onClick={() => {
                              const randLocal = generateRandomPhoneLocal(countryId);
                              const res = formatWhatsAppPhone(countryId, randLocal, customDial);
                              onChange((p) => ({ ...p, contactName: res.formattedFull }));
                            }}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 shrink-0"
                            title="Buat nomor acak sesuai format"
                          >
                            <Shuffle className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Hasil tampil:{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {formattedFull}
                          </span>
                        </p>
                      </div>
                    );
                  })()
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Kontak
                </label>
                <input
                  type="text"
                  value={state.contactStatus}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, contactStatus: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {STATUS_QUICK_VALUES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onChange((p) => ({ ...p, contactStatus: st }))}
                      className="text-[11px] px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-emerald-500"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.isVerifiedBusiness}
                    onChange={(e) =>
                      onChange((p) => ({ ...p, isVerifiedBusiness: e.target.checked }))
                    }
                    className="rounded accent-emerald-600"
                  />
                  Centang Bisnis Terverifikasi
                </label>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">Unread:</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={state.unreadBadgeCount}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        unreadBadgeCount: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-14 px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              </div>
            </div>

            {state.chatType === 'group' && (
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Anggota Grup
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        participants: [
                          ...p.participants,
                          {
                            id: `p_${Date.now()}`,
                            name: `Anggota ${p.participants.length + 1}`,
                            color: '#D97706',
                            avatarUrl: PRESET_AVATARS[0].url,
                          },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-emerald-600 flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Tambah
                  </button>
                </div>
                <div className="space-y-2">
                  {state.participants.map((part) => (
                    <div key={part.id} className="flex items-center gap-2">
                      <input
                        type="color"
                        value={part.color}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            participants: p.participants.map((x) =>
                              x.id === part.id ? { ...x, color: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={part.name}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            participants: p.participants.map((x) =>
                              x.id === part.id ? { ...x, name: e.target.value } : x
                            ),
                          }))
                        }
                        className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Wallpaper Chat Controls */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Wallpaper Latar Chat
                </label>
                {state.wallpaperType !== 'default' && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({ ...p, wallpaperType: 'default' }))
                    }
                    className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Pakai Default
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({ ...p, wallpaperType: 'default' }))
                  }
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                    state.wallpaperType === 'default'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Default
                </button>
                <button
                  type="button"
                  onClick={() => wallpaperInputRef.current?.click()}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors flex items-center justify-center gap-1 ${
                    state.wallpaperType === 'custom'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({ ...p, wallpaperType: 'solid' }))
                  }
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                    state.wallpaperType === 'solid'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Warna Polos
                </button>
              </div>

              <input
                ref={wallpaperInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    readFileAsDataUrl(f, (url) =>
                      onChange((p) => ({
                        ...p,
                        wallpaperType: 'custom',
                        customWallpaperUrl: url,
                      }))
                    );
                  }
                }}
              />

              {state.wallpaperType === 'solid' && (
                <div className="flex items-center gap-2 pt-1">
                  {['#EFEAE2', '#DCE8DF', '#E0F2FE', '#FCE7F3', '#0B141A'].map(
                    (hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            wallpaperType: 'solid',
                            wallpaperColor: hex,
                          }))
                        }
                        className={`w-7 h-7 rounded-full border transition-transform ${
                          state.wallpaperColor === hex
                            ? 'ring-2 ring-emerald-600 ring-offset-1 scale-105'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Pilih warna ${hex}`}
                      />
                    )
                  )}
                  <input
                    type="color"
                    value={state.wallpaperColor || '#EFEAE2'}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        wallpaperType: 'solid',
                        wallpaperColor: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent ml-auto"
                    title="Pilih warna kustom"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DEVICE & STATUS BAR */}
        {activeTab === 'device' && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Gaya Antarmuka OS
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'ios' as const, label: 'iOS (iPhone)' },
                  { id: 'android' as const, label: 'Android' },
                ].map((os) => (
                  <button
                    key={os.id}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, os: os.id }))}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                      state.os === os.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {os.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Tema WhatsApp
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'light' as const, label: 'Mode Terang' },
                  { id: 'dark' as const, label: 'Mode Gelap' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, theme: t.id }))}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                      state.theme === t.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Bingkai Ponsel
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'iphone' as const, label: 'iPhone' },
                  { id: 'android' as const, label: 'Android' },
                  { id: 'none' as const, label: 'Tanpa Bingkai' },
                ].map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, frame: fr.id }))}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold border ${
                      state.frame === fr.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>Tampilkan Bar Atas (Status Bar)</span>
                <input
                  type="checkbox"
                  checked={state.statusBar.visible}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      statusBar: { ...p.statusBar, visible: e.target.checked },
                    }))
                  }
                  className="rounded accent-emerald-600"
                />
              </label>

              {state.statusBar.visible && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Angka Jam
                      </label>
                      <input
                        type="text"
                        value={state.statusBar.time}
                        maxLength={8}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            statusBar: { ...p.statusBar, time: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Persen Baterai
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        value={state.statusBar.battery}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            statusBar: {
                              ...p.statusBar,
                              battery: Math.max(
                                5,
                                Math.min(100, Number(e.target.value) || 5)
                              ),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span>Level Baterai</span>
                      <span className="font-semibold tabular-nums">
                        {state.statusBar.battery}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={state.statusBar.battery}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          statusBar: {
                            ...p.statusBar,
                            battery: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
                      Varian Ikon Baterai
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'pill-blue', label: 'Pil Biru' },
                          { id: 'pill-green', label: 'Pil Hijau' },
                          { id: 'pill-mono', label: 'Pil Polos' },
                          { id: 'charging', label: 'Mengisi' },
                          { id: 'classic', label: 'Klasik' },
                          { id: 'no-number', label: 'Tanpa Angka' },
                        ] as { id: BatteryVariant; label: string }[]
                      ).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            onChange((p) => ({
                              ...p,
                              statusBar: { ...p.statusBar, batteryVariant: v.id },
                            }))
                          }
                          className={`py-2 px-2 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                            state.statusBar.batteryVariant === v.id
                              ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <BatteryIcon
                            level={state.statusBar.battery}
                            variant={v.id}
                          />
                          <span>{v.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
                      Jaringan & Sinyal
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 mb-2">
                      {(['5G', '4G', 'Wi-Fi'] as const).map((net) => (
                        <button
                          key={net}
                          type="button"
                          onClick={() =>
                            onChange((p) => ({
                              ...p,
                              statusBar: {
                                ...p.statusBar,
                                network: net,
                                show4G: net === '4G',
                                showSignal: net === 'Wi-Fi' ? p.statusBar.showSignal : true,
                                showWifi: net === 'Wi-Fi' ? true : p.statusBar.showWifi,
                              },
                            }))
                          }
                          className={`py-1.5 px-2 rounded-lg border text-xs font-semibold ${
                            state.statusBar.network === net
                              ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {net}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { key: 'dualSim', label: 'Dual SIM' },
                          { key: 'showSignal', label: 'Sinyal Seluler' },
                          { key: 'showWifi', label: 'Wi-Fi' },
                          { key: 'showAirplane', label: 'Mode Pesawat' },
                          { key: 'showSilent', label: 'Mode Hening' },
                          { key: 'showNotifIcons', label: 'Ikon Notif WA' },
                        ] as const
                      ).map((item) => {
                        const active = Boolean(state.statusBar[item.key]);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() =>
                              onChange((p) => ({
                                ...p,
                                statusBar: {
                                  ...p.statusBar,
                                  [item.key]: !p.statusBar[item.key],
                                },
                              }))
                            }
                            className={`py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center justify-between transition-colors ${
                              active
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <span>{item.label}</span>
                            <span className="text-[10px] font-bold">
                              {active ? 'ON' : 'OFF'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {state.statusBar.showSignal && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
                        Kekuatan Sinyal
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {([1, 2, 3, 4] as const).map((bars) => (
                          <button
                            key={bars}
                            type="button"
                            onClick={() =>
                              onChange((p) => ({
                                ...p,
                                statusBar: { ...p.statusBar, signal: bars },
                              }))
                            }
                            className={`py-1.5 rounded-lg border text-xs font-semibold ${
                              state.statusBar.signal === bars
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {bars} Bar
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onReset}
                className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Semua ke Pengaturan Awal
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
