export type DesignTier = 'classic' | 'signature' | 'premium';

export type OpeningStyle =
  | 'palace-doors'
  | 'wax-envelope'
  | 'floral-gatefold'
  | 'silk-curtains'
  | 'cloth-book'
  | 'lantern-sweep'
  | 'newspaper-fold'
  | 'lace-doors';

export type EventCategory = 'wedding' | 'birthday' | 'anniversary' | 'engagement';

export type FaithBlessing = 'islamic' | 'hindu' | 'christian' | 'custom' | 'none';

export type MusicPreset = 'shehnai-royal' | 'piano-serenade' | 'sitar-dawn' | 'acoustic-waltz' | 'none';

export type OrderStatus = 'draft' | 'unpaid' | 'paid-live' | 'archived';

export type MotifType =
  | 'palace'
  | 'peacock'
  | 'alpona'
  | 'silk'
  | 'lantern'
  | 'santorini'
  | 'floral'
  | 'lace'
  | 'jharokha'
  | 'news'
  | 'book'
  | 'celeste'
  | 'coffret'
  | 'marble'
  | 'moon';

export interface DesignPalette {
  id: string;
  name: string;
  bg: string;
  surface: string;
  fg: string;
  accent: string;
  muted: string;
}

export interface DesignTemplate {
  id: string;
  name: string;
  subtitle: string;
  tier: DesignTier;
  priceBdt: number;
  category: EventCategory;
  defaultOpening: OpeningStyle;
  availableOpenings: { id: OpeningStyle; label: string }[];
  palettes: DesignPalette[];
  imageUrl?: string;
  motifType: MotifType;
  description: string;
}

export interface InvitationEvent {
  id: string;
  name: string;
  dateLabel: string;
  isoDateTime: string;
  timeLabel: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  dressCodeTitle: string;
  dressColors: string[];
}

export interface StoryMoment {
  id: string;
  year: string;
  title: string;
  caption: string;
}

export interface PersonalGuestLink {
  id: string;
  guestName: string;
  phone?: string;
  side: 'bride' | 'groom' | 'both';
  invitedEventIds: string[];
  openedAt?: string;
}

export interface RsvpEntry {
  id: string;
  guestName: string;
  side: 'bride' | 'groom';
  attending: boolean;
  guestCount: number;
  eventIds: string[];
  createdAt: string;
}

export interface WishEntry {
  id: string;
  guestName: string;
  message: string;
  approved: boolean;
  createdAt: string;
}

export interface InvitationSections {
  blessing: boolean;
  families: boolean;
  story: boolean;
  events: boolean;
  dressCode: boolean;
  gifts: boolean;
  rsvp: boolean;
  wishes: boolean;
  contacts: boolean;
}

export interface InvitationRecord {
  id: string;
  slug: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  orderStatus: OrderStatus;
  paymentMethod?: 'bKash' | 'Nagad' | 'Rocket' | 'Card' | 'Cash';
  designId: string;
  designName: string;
  tier: DesignTier;
  basePriceBdt: number;
  paletteId: string;
  openingStyle: OpeningStyle;
  category: EventCategory;
  language: 'en' | 'bn' | 'bilingual';
  musicPreset: MusicPreset;

  // Couple / Celebrant & Family Info
  headlineLabel: string;
  partnerOneName: string;
  partnerTwoName: string;
  eventDateISO: string;
  eventDateDisplay: string;
  hashtag: string;

  blessingType: FaithBlessing;
  blessingText: string;

  enableSideLinks: boolean;
  brideFamilyTitle: string;
  brideParents: string;
  groomFamilyTitle: string;
  groomParents: string;
  eldersLine: string;

  storyTitle: string;
  storyMoments: StoryMoment[];

  events: InvitationEvent[];

  giftsLine: string;
  brideContactName: string;
  brideContactPhone: string;
  groomContactName: string;
  groomContactPhone: string;

  farewellNote: string;
  sections: InvitationSections;

  guests: PersonalGuestLink[];
  rsvps: RsvpEntry[];
  wishes: WishEntry[];

  views: number;
  createdAt: string;
  updatedAt: string;
}
