export type HourId =
  | 'kinh-sang'
  | 'kinh-trua'
  | 'kinh-chieu'
  | 'kinh-toi'
  | 'kinh-sach';

export type LiturgicalSeason =
  | 'thuong-nien'
  | 'vong-chay'
  | 'giang-sinh-phuc-sinh'
  | 'tu-dao';

export type SpeakerRole =
  | 'all'
  | 'leader'
  | 'response'
  | 'choir1'
  | 'choir2'
  | 'antiphon'
  | 'rubric'
  | 'xd'
  | 'star'
  | 'x';

export type SlideLayout = 'standard' | 'tabular' | 'intercession';

export interface SlideLine {
  text: string;
  role?: SpeakerRole;
  /** Optional explicit left-column label (e.g. "Chủ sự", "Cộng đoàn", "ĐC", "XĐ", "*", "X") */
  label?: string;
  isItalic?: boolean;
  isBold?: boolean;
  /** Adds extra breathing space above this line (e.g. before ĐC in Giáo đầu or between 2 paragraphs in Lời cầu) */
  gapBefore?: boolean;
}

export interface LiturgySlide {
  id: string;
  section: string;
  subtitle?: string;
  layout?: SlideLayout;
  lines: SlideLine[];
  note?: string;
  roleCue?: SpeakerRole;
}

export interface LiturgyHourDeck {
  id: HourId;
  name: string;
  latinName: string;
  timeHint: string;
  feastTitle: string;
  season: LiturgicalSeason;
  slides: LiturgySlide[];
  sourceLabel?: string;
  updatedAt?: string;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type TvTheme = 'sanctuary-dark' | 'parchment-warm' | 'photo-sanctuary' | 'custom-color';
export type TvFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type TvFontFamily = 'sans' | 'serif';
export type TvScreenState = 'live' | 'standby' | 'blackout';

export interface TvDisplaySettings {
  tvTheme: TvTheme;
  customBgRgb: RgbColor;
  tvFontSize: TvFontSize;
  tvFontFamily: TvFontFamily;
  screenState: TvScreenState;
  showRoleCues: boolean;
  parishName: string;
  standbyMessage: string;
  season: LiturgicalSeason;
}

export interface PresentationSyncPayload {
  hourId: HourId;
  hourName: string;
  feastTitle: string;
  slideIndex: number;
  totalSlides: number;
  slide: LiturgySlide | null;
  settings: TvDisplaySettings;
  timestamp: number;
}
