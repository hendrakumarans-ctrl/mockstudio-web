export type DeviceOS = 'ios' | 'android';
export type MockupTheme = 'light' | 'dark';
export type DeviceFrameStyle = 'iphone' | 'android' | 'none';
export type ChatType = 'direct' | 'group';
export type ReadReceipt = 'none' | 'sent' | 'delivered' | 'read';
export type MessageKind = 'text' | 'voice' | 'image' | 'location' | 'system';

export interface Participant {
  id: string;
  name: string;
  color: string;
  avatarUrl: string;
}

export interface ChatMessage {
  id: string;
  kind: MessageKind;
  sender: 'me' | 'other';
  participantId?: string;
  text: string;
  time: string;
  receipt: ReadReceipt;
  voiceDuration?: string;
  imageUrl?: string;
  locationTitle?: string;
  locationAddress?: string;
  replyToText?: string;
  replyToSender?: string;
  reaction?: string;
}

export type BatteryVariant =
  | 'pill-blue'
  | 'pill-green'
  | 'pill-mono'
  | 'charging'
  | 'classic'
  | 'no-number';

export interface StatusBarConfig {
  visible: boolean;
  time: string;
  battery: number;
  batteryVariant: BatteryVariant;
  signal: 1 | 2 | 3 | 4;
  showSignal: boolean;
  show4G: boolean;
  showWifi: boolean;
  showAirplane: boolean;
  showSilent: boolean;
  showNotifIcons: boolean;
  network: '5G' | '4G' | 'Wi-Fi';
  dualSim?: boolean;
}

export type WallpaperType = 'default' | 'custom' | 'solid';

export interface MockupState {
  os: DeviceOS;
  theme: MockupTheme;
  frame: DeviceFrameStyle;
  chatType: ChatType;
  wallpaperType: WallpaperType;
  customWallpaperUrl?: string;
  wallpaperColor?: string;
  contactName: string;
  contactNameType?: 'text' | 'phone';
  contactTextName?: string;
  phoneRegionMode?: 'id' | 'intl';
  phoneCountryId?: string;
  phoneCustomDialCode?: string;
  contactStatus: string;
  contactAvatar: string;
  isVerifiedBusiness: boolean;
  unreadBadgeCount: number;
  myName: string;
  participants: Participant[];
  messages: ChatMessage[];
  statusBar: StatusBarConfig;
}
