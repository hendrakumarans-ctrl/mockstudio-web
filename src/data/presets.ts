import { ChatMessage, MockupState, Participant } from '../types/mockup';

export const PRESET_AVATARS = [
  { id: 'av1', label: 'Default Biru', url: '/assets/avatars_hd/avatar_1.jpg?v=5' },
  { id: 'av2', label: 'Default Hijau', url: '/assets/avatars_hd/avatar_2.jpg?v=5' },
  { id: 'av3', label: 'Default Pink', url: '/assets/avatars_hd/avatar_3.jpg?v=5' },
  { id: 'av4', label: 'Default Ungu', url: '/assets/avatars_hd/avatar_4.jpg?v=5' },
  { id: 'av5', label: 'Default Oranye', url: '/assets/avatars_hd/avatar_5.jpg?v=5' },
];

export const DEFAULT_PARTICIPANTS: Participant[] = [
  {
    id: 'p1',
    name: 'Maya Putri',
    color: '#00A884',
    avatarUrl: PRESET_AVATARS[0].url,
  },
  {
    id: 'p2',
    name: 'Bima Kusuma',
    color: '#3B82F6',
    avatarUrl: PRESET_AVATARS[1].url,
  },
  {
    id: 'p3',
    name: 'Dina Lestari',
    color: '#E11D48',
    avatarUrl: PRESET_AVATARS[2].url,
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    kind: 'system',
    sender: 'other',
    text: 'Hari Ini',
    time: '',
    receipt: 'none',
  },
  {
    id: 'm2',
    kind: 'text',
    sender: 'other',
    participantId: 'p1',
    text: 'Pagi! Jadi ketemu buat bahas materi presentasi jam 10 kan?',
    time: '09:14',
    receipt: 'none',
  },
  {
    id: 'm3',
    kind: 'text',
    sender: 'me',
    text: 'Jadi dong, aku sudah di jalan. Sebentar lagi sampai sekitar 10 menitan lagi.',
    time: '09:16',
    receipt: 'read',
  },
  {
    id: 'm4',
    kind: 'voice',
    sender: 'other',
    participantId: 'p1',
    text: 'Pesan suara',
    time: '09:17',
    receipt: 'none',
    voiceDuration: '0:14',
  },
  {
    id: 'm5',
    kind: 'text',
    sender: 'me',
    text: 'Sip aman, pesanin kopi susu gula aren satu ya buat aku 🙌',
    time: '09:18',
    receipt: 'read',
    replyToSender: 'Maya Putri',
    replyToText: 'Pesan suara (0:14)',
    reaction: '❤️',
  },
  {
    id: 'm6',
    kind: 'location',
    sender: 'other',
    participantId: 'p1',
    text: 'Lokasi dibagikan',
    locationTitle: 'Kopi Nalar · Senopati',
    locationAddress: 'Jl. Cikajang No. 48, Kebayoran Baru',
    time: '09:20',
    receipt: 'none',
  },
  {
    id: 'm7',
    kind: 'text',
    sender: 'me',
    text: 'Oke meluncur, tunggu di meja dekat jendela ya!',
    time: '09:21',
    receipt: 'delivered',
  },
];

export const DEFAULT_WALLPAPER_URL = '/assets/wallpaper_hd_1080.jpg';
export const DEFAULT_DARK_WALLPAPER_URL = '/assets/wallpaper_dark_hd_1080.png?v=3';

export const DEFAULT_MOCKUP_STATE: MockupState = {
  os: 'android',
  theme: 'light',
  frame: 'android',
  chatType: 'direct',
  wallpaperType: 'default',
  wallpaperColor: '#EFEAE2',
  contactName: 'Maya Putri',
  contactNameType: 'text',
  contactTextName: 'Maya Putri',
  phoneRegionMode: 'id',
  phoneCountryId: 'ID',
  contactStatus: 'online',
  contactAvatar: PRESET_AVATARS[0].url,
  isVerifiedBusiness: false,
  unreadBadgeCount: 3,
  myName: 'Anda',
  participants: DEFAULT_PARTICIPANTS,
  messages: INITIAL_MESSAGES,
  statusBar: {
    visible: true,
    time: '9:09',
    battery: 40,
    batteryVariant: 'pill-blue',
    signal: 4,
    showSignal: true,
    show4G: true,
    showWifi: true,
    showAirplane: false,
    showSilent: true,
    showNotifIcons: true,
    network: '4G',
    dualSim: true,
  },
};

export interface ConversationPreset {
  id: string;
  label: string;
  description: string;
  patch: Partial<MockupState>;
}

export const CONVERSATION_PRESETS: ConversationPreset[] = [
  {
    id: 'casual',
    label: 'Chat Pribadi',
    description: 'Obrolan santai 1-on-1 dengan voice note & lokasi',
    patch: {
      chatType: 'direct',
      contactName: 'Maya Putri',
      contactNameType: 'text',
      contactTextName: 'Maya Putri',
      contactStatus: 'online',
      contactAvatar: PRESET_AVATARS[0].url,
      isVerifiedBusiness: false,
      messages: INITIAL_MESSAGES,
    },
  },
  {
    id: 'order',
    label: 'Toko Online',
    description: 'Simulasi CS bisnis terverifikasi & konfirmasi paket',
    patch: {
      chatType: 'direct',
      contactName: 'Kopi Nusantara Official',
      contactNameType: 'text',
      contactTextName: 'Kopi Nusantara Official',
      contactStatus: 'Akun Bisnis',
      contactAvatar: PRESET_AVATARS[1].url,
      isVerifiedBusiness: true,
      messages: [
        {
          id: 'o1',
          kind: 'system',
          sender: 'other',
          text: 'Hari Ini',
          time: '',
          receipt: 'none',
        },
        {
          id: 'o2',
          kind: 'text',
          sender: 'me',
          text: 'Halo min, pesanan #KN-4082 yang Arabica Gayo apakah sudah dikirim hari ini?',
          time: '13:05',
          receipt: 'read',
        },
        {
          id: 'o3',
          kind: 'text',
          sender: 'other',
          participantId: 'p2',
          text: 'Halo Kak! Sudah kami serahkan ke kurir instan barusan ya. Estimasi tiba dalam 45 menit 📦',
          time: '13:06',
          receipt: 'none',
          replyToSender: 'Anda',
          replyToText: 'Halo min, pesanan #KN-4082 yang Arabica Gayo apakah sudah dikirim hari ini?',
        },
        {
          id: 'o4',
          kind: 'text',
          sender: 'me',
          text: 'Wah cepat banget, terima kasih banyak min!',
          time: '13:07',
          receipt: 'read',
          reaction: '🙏',
        },
      ],
    },
  },
  {
    id: 'group',
    label: 'Obrolan Grup',
    description: 'Simulasi grup dengan beberapa anggota & warna nama',
    patch: {
      chatType: 'group',
      contactName: 'Tim Desain & Produk',
      contactNameType: 'text',
      contactTextName: 'Tim Desain & Produk',
      contactStatus: 'Maya, Bima, Dina, Anda',
      contactAvatar: PRESET_AVATARS[2].url,
      isVerifiedBusiness: false,
      messages: [
        {
          id: 'g1',
          kind: 'system',
          sender: 'other',
          text: 'Hari Ini',
          time: '',
          receipt: 'none',
        },
        {
          id: 'g2',
          kind: 'text',
          sender: 'other',
          participantId: 'p2',
          text: 'Guys, revisi landing page sudah aku push ke staging ya. Bisa dicek sekarang.',
          time: '15:10',
          receipt: 'none',
        },
        {
          id: 'g3',
          kind: 'text',
          sender: 'other',
          participantId: 'p3',
          text: 'Mantap! Bagian hero sudah jauh lebih rapi di layar mobile.',
          time: '15:12',
          receipt: 'none',
          reaction: '🔥',
        },
        {
          id: 'g4',
          kind: 'text',
          sender: 'me',
          text: 'Siap, aku bantu QA flow checkout-nya sore ini biar besok pagi siap rilis.',
          time: '15:14',
          receipt: 'read',
        },
      ],
    },
  },
];
