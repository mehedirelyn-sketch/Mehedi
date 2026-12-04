import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Globe,
  Layers,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Music,
  Palette,
  Pause,
  Play,
  Search,
  Sliders,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  DESIGN_TEMPLATES,
  calculateGuestAddonPrice,
  createStarterInvitationFromTemplate,
} from '../data/designs';
import type { DesignTemplate, DesignTier, EventCategory, OpeningStyle } from '../types/invitation';
import { CardArtwork3D } from './CardArtwork3D';
import { IPhone17Mockup } from './IPhone17Mockup';
import { InvitationPlayer } from './InvitationPlayer';

const CHIITRA_LOGO_SRC =
  '/assets/aistudio/409447392_122127171338059765_4038010136626463260_n__1__7b4ba4c7.png';
const HERO_ATELIER_BACKDROP = '/src/assets/images/hero_royal_wedding_atelier_1796363158647.jpg';
const HERO_STATIONERY_PLATE = '/src/assets/images/hero_chiitra_wedding_suite_1796358685205.jpg';

interface StorefrontProps {
  onOpenStudio: () => void;
  onOpenDesignDetail: (designId: string, paletteId?: string, openingStyle?: OpeningStyle) => void;
  onCustomizeTemplate: (template: DesignTemplate, paletteId: string, openingStyle: OpeningStyle) => void;
  onOpenSampleInvite: (slug: string) => void;
}

type SiteMoodId = 'royal-sindoor' | 'midnight-peacock' | 'emerald-darbar';

interface SiteMoodTheme {
  id: SiteMoodId;
  label: string;
  heroBg: string;
  heroSurface: string;
  pageBg: string;
  sectionAlt: string;
  ink: string;
  mutedInk: string;
  gold: string;
  primaryBtn: string;
  primaryHover: string;
  borderLight: string;
}

const SITE_MOODS: SiteMoodTheme[] = [
  {
    id: 'royal-sindoor',
    label: 'Royal Sindoor',
    heroBg: '#1D0910',
    heroSurface: '#2C0F19',
    pageBg: '#FBF7F0',
    sectionAlt: '#F3ECE0',
    ink: '#1A1311',
    mutedInk: '#594A45',
    gold: '#DFB668',
    primaryBtn: '#7C1D2E',
    primaryHover: '#631523',
    borderLight: '#E4D8C8',
  },
  {
    id: 'midnight-peacock',
    label: 'Midnight Mayur',
    heroBg: '#0B1C2C',
    heroSurface: '#122B42',
    pageBg: '#F5F8FB',
    sectionAlt: '#EAEFF5',
    ink: '#101B26',
    mutedInk: '#4A5B6B',
    gold: '#E2C06B',
    primaryBtn: '#144166',
    primaryHover: '#0F324F',
    borderLight: '#D5DEE8',
  },
  {
    id: 'emerald-darbar',
    label: 'Emerald Darbar',
    heroBg: '#0B241B',
    heroSurface: '#12382B',
    pageBg: '#F7F8F3',
    sectionAlt: '#ECEFE5',
    ink: '#111E18',
    mutedInk: '#4B5B53',
    gold: '#E0BB68',
    primaryBtn: '#13523D',
    primaryHover: '#0D3E2E',
    borderLight: '#D6DFD7',
  },
];

const HERO_MOTES = [
  { left: '8%', top: '16%', size: 5, dur: 6.4, delay: 0 },
  { left: '24%', top: '68%', size: 4, dur: 7.2, delay: 1.2 },
  { left: '46%', top: '22%', size: 4.5, dur: 5.8, delay: 0.6 },
  { left: '62%', top: '78%', size: 5, dur: 6.8, delay: 1.5 },
  { left: '88%', top: '28%', size: 4, dur: 6.1, delay: 0.9 },
  { left: '76%', top: '12%', size: 3.5, dur: 5.4, delay: 2.0 },
];

const FEATURE_SHOWCASE = [
  {
    id: '3d-gates',
    icon: Palette,
    title: '3D Doors, Wax Seals & Envelopes',
    bangla: '৩ডি দরজা, রাজকীয় খাম ও ওয়াক্স সিল',
    desc: 'Every theme opens in real 3D perspective—palace doors swing open, silk envelopes slide out, and gold wax seals gleam with light.',
    previewHeading: 'Interactive Opening Selector',
    previewBody:
      'Pick Royal Peacock Wax Seal, Carved Palace Doors, Embroidered Silk, Silk Organza Drapes, or Hardcover Linen Folio—each paired with animated corner bells and watercolor couple keepsakes.',
    sampleMetrics: [
      { label: '3D Opening Mechanisms', value: '8 Styles' },
      { label: 'Curated Wedding Editions', value: '18 Themes' },
    ],
  },
  {
    id: 'side-links',
    icon: Users,
    title: 'Separate Bride & Groom Links',
    bangla: 'কনে ও বর পক্ষের আলাদা আমন্ত্রণ লিঙ্ক',
    desc: 'Generate a dedicated URL for each family listing their elders first, while collecting every RSVP cleanly in one dashboard.',
    previewHeading: 'Dual-Family Host Links',
    previewBody:
      'Share ?side=bride with Chowdhury Family guests and ?side=groom with Rahman Family guests—names & parents automatically reorder per link.',
    sampleMetrics: [
      { label: 'Bride Family URL', value: '/invite/...?side=bride' },
      { label: 'Groom Family URL', value: '/invite/...?side=groom' },
    ],
  },
  {
    id: 'personal-links',
    icon: Globe,
    title: 'Personal Guest Links (Name on Card)',
    bangla: 'প্রতিটি অতিথির নামসহ পার্সোনাল লিঙ্ক',
    desc: 'Create custom links per guest or family and pick which ceremonies (Holud, Biye, or Walima) appear inside their card.',
    previewHeading: 'Personalized Card Greeting',
    previewBody:
      'When Karim Chacha opens his WhatsApp link, the front wax nameplate & inner letter personally greet "For Karim Chacha & Family" and show only his invited events.',
    sampleMetrics: [
      { label: 'Up to 50 Guests', value: 'Included Free' },
      { label: 'Auto WhatsApp Share', value: '1-Tap Send' },
    ],
  },
  {
    id: 'live-rsvp',
    icon: CalendarCheck,
    title: 'Live RSVP & Caterer CSV Export',
    bangla: 'লাইভ RSVP ও গেস্ট হেডকাউন্ট এক্সপোর্ট',
    desc: 'Guests confirm attendance, headcount, and send blessings right inside the invitation. Export final guest counts to CSV anytime.',
    previewHeading: 'Real-Time Attendance & Wishes',
    previewBody:
      'Track confirmed headcounts per ceremony, approve guest wishes before they go public, and download a ready spreadsheet for the venue caterer.',
    sampleMetrics: [
      { label: 'Confirmed Headcount', value: 'Real-Time' },
      { label: 'Export Format', value: 'Excel / CSV' },
    ],
  },
  {
    id: 'maps-calendar',
    icon: MapPin,
    title: 'Google Maps, Dress Code & Calendar',
    bangla: 'ম্যাপ ডিরেকশন, ড্রেস কোড ও ক্যালেন্ডার',
    desc: 'Each ceremony card includes venue directions, colour-coded dress code swatches, and one-tap Add to Calendar (.ics).',
    previewHeading: 'Ceremony Logistics Built In',
    previewBody:
      'Guests tap Directions to launch Radisson Blu or Sena Malancha in Google Maps, match attire to palette swatches, and save the exact time on their phone.',
    sampleMetrics: [
      { label: 'Calendar Format', value: '.ICS Sync' },
      { label: 'Dress Code Swatches', value: 'Per Event' },
    ],
  },
  {
    id: 'live-edits',
    icon: Music,
    title: 'Shehnai Music & Anytime Live Edits',
    bangla: 'সানাই মিউজিক ও তাৎক্ষণিক লাইভ এডিট',
    desc: 'Change a venue time, toggle any section ON/OFF, or switch languages after sending—every shared WhatsApp link updates immediately.',
    previewHeading: 'Instant Cloud Updates',
    previewBody:
      'Made a typo or shifted Walima by 30 minutes? Save once in Chiitra Studio and all previously shared guest links show the updated schedule instantly.',
    sampleMetrics: [
      { label: 'Update Latency', value: 'Instant' },
      { label: 'Languages', value: 'EN / বাংলা' },
    ],
  },
];

const RIBBON_ITEMS = [
  'শুভ বিবাহ · Biye',
  'গায়ে হলুদ · Gaye Holud',
  'Nikah & Akht',
  'Walima Reception · ওয়ালিমা',
  '3D Peacock Seal',
  'Personal Guest Links',
  'Live WhatsApp RSVP',
  'One Payment · Stays Live',
];

function getContrastButtonColors(bgHex: string, fgHex: string, accentHex: string) {
  return {
    bg: fgHex,
    text: bgHex,
    border: `${accentHex}88`,
  };
}

export const Storefront: React.FC<StorefrontProps> = ({
  onOpenStudio,
  onOpenDesignDetail,
  onCustomizeTemplate,
  onOpenSampleInvite,
}) => {
  const [siteMoodId, setSiteMoodId] = useState<SiteMoodId>('royal-sindoor');
  const [heroDesignId, setHeroDesignId] = useState<string>('royal-peacock');
  const [tierFilter, setTierFilter] = useState<'all' | DesignTier>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [spotlightDesignId, setSpotlightDesignId] = useState<string>('royal-wedding');
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [autoCycleSpotlight, setAutoCycleSpotlight] = useState<boolean>(true);
  const [isSpotlightHovered, setIsSpotlightHovered] = useState<boolean>(false);
  const [pricingGuestTier, setPricingGuestTier] = useState<number>(50);
  const [activeFeatureId, setActiveFeatureId] = useState(FEATURE_SHOWCASE[0].id);

  const [selectedPalettes, setSelectedPalettes] = useState<Record<string, string>>({});
  const [selectedOpenings, setSelectedOpenings] = useState<Record<string, OpeningStyle>>({});
  const [openedTiles, setOpenedTiles] = useState<Record<string, boolean>>({});

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const mood = useMemo(
    () => SITE_MOODS.find((m) => m.id === siteMoodId) || SITE_MOODS[0],
    [siteMoodId]
  );

  const heroTemplate = useMemo(
    () => DESIGN_TEMPLATES.find((d) => d.id === heroDesignId) || DESIGN_TEMPLATES[0],
    [heroDesignId]
  );

  const heroDemoInvitation = useMemo(
    () => createStarterInvitationFromTemplate(heroTemplate),
    [heroTemplate]
  );

  const heroShowcaseChoices = useMemo(
    () =>
      ['royal-peacock', 'royal-wedding', 'alpona-heritage', 'shahi-darbar', 'lake-palace']
        .map((id) => DESIGN_TEMPLATES.find((d) => d.id === id))
        .filter((d): d is DesignTemplate => Boolean(d)),
    []
  );

  const filteredDesigns = useMemo(() => {
    return DESIGN_TEMPLATES.filter((d) => {
      if (tierFilter !== 'all' && d.tier !== tierFilter) return false;
      if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.subtitle.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tierFilter, categoryFilter, searchTerm]);

  const spotlightIndex = useMemo(() => {
    if (filteredDesigns.length === 0) return 0;
    const found = filteredDesigns.findIndex((d) => d.id === spotlightDesignId);
    return found >= 0 ? found : 0;
  }, [filteredDesigns, spotlightDesignId]);

  const activeSpotlight = filteredDesigns[spotlightIndex] || null;

  const handleStepSpotlight = (dir: -1 | 1) => {
    if (filteredDesigns.length === 0) return;
    const nextIdx = (spotlightIndex + dir + filteredDesigns.length) % filteredDesigns.length;
    setSpotlightDesignId(filteredDesigns[nextIdx].id);
  };

  const activeFeature = useMemo(
    () => FEATURE_SHOWCASE.find((f) => f.id === activeFeatureId) || FEATURE_SHOWCASE[0],
    [activeFeatureId]
  );

  const isSpotlightCardOpen = activeSpotlight ? Boolean(openedTiles[activeSpotlight.id]) : false;

  useEffect(() => {
    if (
      !autoCycleSpotlight ||
      showAllGrid ||
      isSpotlightHovered ||
      isSpotlightCardOpen ||
      filteredDesigns.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      const nextIdx = (spotlightIndex + 1) % filteredDesigns.length;
      setSpotlightDesignId(filteredDesigns[nextIdx].id);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [
    autoCycleSpotlight,
    showAllGrid,
    isSpotlightHovered,
    isSpotlightCardOpen,
    filteredDesigns,
    spotlightIndex,
  ]);

  const guestAddonBdt = calculateGuestAddonPrice(pricingGuestTier);

  return (
    <div
      className="min-h-screen transition-colors duration-500"
      style={{ backgroundColor: mood.pageBg, color: mood.ink }}
    >
      {/* MODERN FLOATING GLASS ARCHITECTURAL HEADER (3-zone Top Bar Contract) */}
      <header className="fixed top-0 left-0 right-0 z-40 pt-2.5 sm:pt-3.5 px-4 sm:px-8 lg:px-10 pointer-events-none">
        <div
          className="pointer-events-auto max-w-7xl mx-auto rounded-2xl border backdrop-blur-xl overflow-hidden transition-colors duration-500"
          style={{
            backgroundColor: `${mood.heroBg}CC`,
            borderColor: `${mood.gold}42`,
            color: '#FAF6EE',
            boxShadow: `0 18px 42px -12px rgba(8, 3, 5, 0.55), inset 0 1px 0 ${mood.gold}38`,
          }}
        >
          <div className="px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
            <a
              href="#top"
              className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group"
            >
              <div
                className="w-9 h-9 rounded-full bg-[#FAF6EE] p-1 shrink-0 shadow-inner transition-transform duration-200 group-hover:scale-105"
                style={{ boxShadow: `0 0 0 1.5px ${mood.gold}88` }}
              >
                <img
                  src={CHIITRA_LOGO_SRC}
                  alt="Chiitra logo"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#FAF6EE]">
                Chiitra · চিত্রা
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-7 lg:gap-8 text-sm font-medium text-[#E8DDD1]">
              <a
                href="#designs"
                className="relative py-1 hover:text-[#FAF6EE] whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200 after:bg-[#DFB668]"
              >
                Designs
              </a>
              <a
                href="#features"
                className="relative py-1 hover:text-[#FAF6EE] whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200 after:bg-[#DFB668]"
              >
                Atelier Craft
              </a>
              <a
                href="#how-it-works"
                className="relative py-1 hover:text-[#FAF6EE] whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200 after:bg-[#DFB668]"
              >
                Workflow
              </a>
              <a
                href="#pricing"
                className="relative py-1 hover:text-[#FAF6EE] whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200 after:bg-[#DFB668]"
              >
                Pricing
              </a>
            </nav>

            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: mood.gold,
                  color: mood.heroBg,
                  boxShadow: `0 6px 18px -4px ${mood.gold}66`,
                }}
              >
                <span>Client Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <motion.div
            className="h-[2px] w-full origin-left"
            style={{ scaleX: smoothProgress, backgroundColor: mood.gold }}
          />
        </div>
      </header>

      {/* FULL-BLEED ANIMATED LUXURY WEDDING HERO */}
      <section
        id="top"
        className="relative overflow-hidden transition-colors duration-500"
        style={{ backgroundColor: mood.heroBg, color: '#FAF5EC' }}
      >
        {/* Architectural Mandap Backdrop Photography with Measured Scrim */}
        <img
          src={HERO_ATELIER_BACKDROP}
          alt="Luxury South Asian wedding mandap and wax-sealed invitation atelier"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(105deg, ${mood.heroBg}FA 0%, ${mood.heroBg}E0 48%, ${mood.heroBg}C8 100%)`,
          }}
        />

        {/* Delicate Animated Swaying Brass Corner Lanterns & Floating Gold Motes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.svg
            width="44"
            height="68"
            viewBox="0 0 36 56"
            fill="none"
            className="hidden lg:block absolute top-0 left-8 origin-top opacity-80"
            animate={{ rotate: [-3.5, 3.5, -3.5] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="18" y1="0" x2="18" y2="26" stroke={mood.gold} strokeWidth="1.2" />
            <polygon points="12,26 24,26 27,39 18,46 9,39" fill={`${mood.gold}35`} stroke={mood.gold} strokeWidth="1.2" />
            <circle cx="18" cy="34" r="2.2" fill="#FFF4D9" />
          </motion.svg>

          <motion.svg
            width="44"
            height="68"
            viewBox="0 0 36 56"
            fill="none"
            className="hidden lg:block absolute top-0 right-8 origin-top opacity-80"
            animate={{ rotate: [3.5, -3.5, 3.5] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="18" y1="0" x2="18" y2="26" stroke={mood.gold} strokeWidth="1.2" />
            <polygon points="12,26 24,26 27,39 18,46 9,39" fill={`${mood.gold}35`} stroke={mood.gold} strokeWidth="1.2" />
            <circle cx="18" cy="34" r="2.2" fill="#FFF4D9" />
          </motion.svg>

          {HERO_MOTES.map((m, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full"
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                backgroundColor: mood.gold,
                boxShadow: `0 0 12px ${mood.gold}`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.22, 0.78, 0.22],
                scale: [0.9, 1.3, 0.9],
              }}
              transition={{
                duration: m.dur,
                repeat: Infinity,
                delay: m.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-24 pb-12 lg:pt-28 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
            {/* Hero Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 xl:col-span-7 space-y-6"
            >
              <p
                className="text-xs font-medium tracking-[0.22em] uppercase"
                style={{ color: mood.gold }}
              >
                Chiitra Dhaka Atelier · Bespoke 3D Digital Invitations
              </p>

              <h1 className="font-display text-[clamp(2.4rem,4.5vw,4.15rem)] leading-[1.06] font-semibold text-[#FAF5EC] [text-wrap:balance]">
                More Than a Gift. A Royal Memory to Cherish.
              </h1>

              <p className="text-base leading-relaxed text-[#E6DBD0] max-w-[68ch]">
                Interactive 3D digital wedding invitations sculpted for Bangladeshi Biye, Gaye
                Holud, Nikah, Walima, and milestone celebrations. Customize names, ceremony
                timelines, Shehnai music, and personal family links—then deliver live via WhatsApp.
              </p>

              <p className="text-sm text-[#CDBFAD] leading-relaxed max-w-[64ch]">
                বাংলা ও ইংরেজি উভয় ভাষায় সম্পূর্ণ কাস্টমাইজযোগ্য—প্রতিটি অতিথির জন্য আলাদা লিঙ্ক,
                লাইভ RSVP এবং প্রিমিয়াম ৩ডি ওপেনিং অ্যানিমেশনসহ।
              </p>

              {/* Dynamic Website Mood Switcher (Lives inside Hero) */}
              <div className="pt-1 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#CDBFAD]">
                  Live Website Wedding Theme
                </p>
                <div
                  className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg border"
                  style={{
                    backgroundColor: `${mood.heroSurface}CC`,
                    borderColor: `${mood.gold}35`,
                  }}
                >
                  {SITE_MOODS.map((item) => {
                    const active = item.id === siteMoodId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSiteMoodId(item.id)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap"
                        style={{
                          backgroundColor: active ? item.gold : 'transparent',
                          color: active ? item.heroBg : '#EFE7DB',
                        }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/50"
                          style={{ backgroundColor: item.primaryBtn }}
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg transition-transform hover:-translate-y-0.5 whitespace-nowrap shadow-xl"
                  style={{
                    backgroundColor: mood.gold,
                    color: mood.heroBg,
                  }}
                >
                  <span>Open Client Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#designs"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: `${mood.heroSurface}CC`,
                    borderColor: `${mood.gold}44`,
                    color: '#FAF5EC',
                  }}
                >
                  <span>Explore 18 3D Designs</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenSampleInvite('ishani-weds-souvik')}
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium hover:underline underline-offset-4 whitespace-nowrap"
                  style={{ color: mood.gold }}
                >
                  <span>Open Full-Screen Sample</span>
                </button>
              </div>

              {/* Luxury Editorial Craftsmanship Plate + Key Studio Numbers */}
              <div
                className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 items-stretch rounded-xl p-3 border"
                style={{
                  backgroundColor: `${mood.heroSurface}B8`,
                  borderColor: `${mood.gold}30`,
                }}
              >
                <div className="sm:col-span-5 relative rounded-lg overflow-hidden aspect-[16/10] sm:aspect-auto sm:min-h-[120px]">
                  <img
                    src={HERO_STATIONERY_PLATE}
                    alt="Chiitra embossed South Asian wedding stationery flat-lay"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 flex flex-col justify-between py-1 px-1 space-y-3">
                  <div>
                    <p
                      className="text-[11px] uppercase tracking-[0.18em]"
                      style={{ color: mood.gold }}
                    >
                      Crafted in Farmgate, Dhaka
                    </p>
                    <p className="font-display text-lg font-medium text-[#FAF5EC] mt-0.5 leading-snug">
                      One Payment · Instant Customization · Ready for WhatsApp
                    </p>
                  </div>
                  <div
                    className="grid grid-cols-3 gap-3 pt-2 border-t text-xs"
                    style={{ borderColor: `${mood.gold}28` }}
                  >
                    <div>
                      <p className="font-mono-tabular text-base font-semibold" style={{ color: mood.gold }}>
                        18
                      </p>
                      <p className="text-[11px] text-[#CDBFAD]">3D Themes</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-base font-semibold" style={{ color: mood.gold }}>
                        50+
                      </p>
                      <p className="text-[11px] text-[#CDBFAD]">Guest Links</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-base font-semibold" style={{ color: mood.gold }}>
                        ৳790
                      </p>
                      <p className="text-[11px] text-[#CDBFAD]">Starts From</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Hero Right Column: Floating 3D Titanium iPhone 17 with Interactive Theme Selector */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 xl:col-span-5 flex flex-col items-center relative"
            >
              <p
                className="relative z-10 text-xs font-medium mb-2 tracking-wide text-center"
                style={{ color: mood.gold }}
              >
                {heroTemplate.name} inside iPhone 17 — Tap seal to open
              </p>

              <div className="relative z-10 w-full flex justify-center">
                <IPhone17Mockup
                  accentHex={heroTemplate.palettes[0].accent}
                  screenBgHex={heroTemplate.palettes[0].bg}
                >
                  <InvitationPlayer
                    key={heroTemplate.id}
                    invitation={heroDemoInvitation}
                    mode="phone"
                    frameless
                  />
                </IPhone17Mockup>
              </div>

              {/* Dynamic Multi-Design Selector directly beneath iPhone 17 */}
              <div
                className="relative z-10 mt-2 inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl border backdrop-blur-md"
                style={{
                  backgroundColor: `${mood.heroSurface}CC`,
                  borderColor: `${mood.gold}38`,
                }}
              >
                {heroShowcaseChoices.map((choice) => {
                  const active = choice.id === heroTemplate.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setHeroDesignId(choice.id)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap"
                      style={{
                        backgroundColor: active ? mood.gold : 'transparent',
                        color: active ? mood.heroBg : '#E6DBD0',
                      }}
                    >
                      {choice.name}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Continuous Ceremonial Heritage Ticker Ribbon */}
        <div
          className="border-t py-3 overflow-hidden"
          style={{
            backgroundColor: mood.heroSurface,
            borderColor: `${mood.gold}30`,
          }}
        >
          <motion.div
            className="flex items-center gap-8 whitespace-nowrap text-xs tracking-[0.2em] uppercase"
            style={{ color: mood.gold }}
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          >
            {[...RIBBON_ITEMS, ...RIBBON_ITEMS].map((txt, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 shrink-0">
                <span>{txt}</span>
                <span aria-hidden="true" className="opacity-50">
                  ✦
                </span>
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3D THEMED DESIGN COLLECTION CATALOG (Full-Width 4-Column Dynamic Grid) */}
      <section
        id="designs"
        className="py-16 lg:py-20 border-b transition-colors duration-500"
        style={{
          backgroundColor: mood.sectionAlt,
          borderColor: mood.borderLight,
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10"
          >
            <div className="space-y-2">
              <p
                className="text-xs font-semibold tracking-[0.2em] uppercase"
                style={{ color: mood.primaryBtn }}
              >
                Curated 3D Bridal &amp; Celebration Editions
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold [text-wrap:balance]">
                Tap Any Card to Open It in 3D, Then Customize &amp; Sell
              </h2>
            </div>

            {/* Dynamic Filter Bar: Tier + Event Category + Live Search */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Tier Tabs */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg border overflow-x-auto max-w-full"
                style={{
                  backgroundColor: mood.pageBg,
                  borderColor: mood.borderLight,
                }}
              >
                {(
                  [
                    { id: 'all', label: `All (${DESIGN_TEMPLATES.length})` },
                    { id: 'premium', label: 'Premium · ৳3,190' },
                    { id: 'signature', label: 'Signature · ৳1,490' },
                    { id: 'classic', label: 'Classic · ৳790' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTierFilter(tab.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: tierFilter === tab.id ? mood.primaryBtn : 'transparent',
                      color: tierFilter === tab.id ? '#FFFFFF' : mood.mutedInk,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Event Category Tabs */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg border overflow-x-auto max-w-full"
                style={{
                  backgroundColor: mood.pageBg,
                  borderColor: mood.borderLight,
                }}
              >
                {(
                  [
                    { id: 'all', label: 'All Events' },
                    { id: 'wedding', label: 'Wedding' },
                    { id: 'engagement', label: 'Holud / Engagement' },
                    { id: 'anniversary', label: 'Anniversary' },
                    { id: 'birthday', label: 'Birthday' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: categoryFilter === cat.id ? mood.heroBg : 'transparent',
                      color: categoryFilter === cat.id ? mood.gold : mood.mutedInk,
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Instant Search Input */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-55" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Peacock, Alpona..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border outline-none bg-white"
                  style={{ borderColor: mood.borderLight, color: mood.ink }}
                />
              </div>
            </div>
          </motion.div>

          {/* Dynamic Spotlight + Interactive Horizontal Carousel (or Optional Full Grid) */}
          {filteredDesigns.length === 0 ? (
            <div
              className="rounded-2xl border p-12 text-center space-y-3 bg-white"
              style={{ borderColor: mood.borderLight }}
            >
              <p className="font-display text-xl font-semibold">No matching 3D themes found</p>
              <p className="text-sm" style={{ color: mood.mutedInk }}>
                Reset your filters to explore all {DESIGN_TEMPLATES.length} Chiitra wedding editions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTierFilter('all');
                  setCategoryFilter('all');
                  setSearchTerm('');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-white"
                style={{ backgroundColor: mood.primaryBtn }}
              >
                Show All Designs
              </button>
            </div>
          ) : !showAllGrid && activeSpotlight ? (
            (() => {
              const spPaletteId =
                selectedPalettes[activeSpotlight.id] || activeSpotlight.palettes[0].id;
              const spPalette =
                activeSpotlight.palettes.find((p) => p.id === spPaletteId) ||
                activeSpotlight.palettes[0];
              const spOpening =
                selectedOpenings[activeSpotlight.id] || activeSpotlight.defaultOpening;
              const isSpOpen = Boolean(openedTiles[activeSpotlight.id]);
              const spBtnTone = getContrastButtonColors(
                spPalette.bg,
                spPalette.fg,
                spPalette.accent
              );

              return (
                <div className="space-y-8">
                  {/* 1. GRAND DYNAMIC SPOTLIGHT STAGE (Transforms Palette Live per Card) */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSpotlight.id + spPalette.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      onMouseEnter={() => setIsSpotlightHovered(true)}
                      onMouseLeave={() => setIsSpotlightHovered(false)}
                      className="rounded-3xl border p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden"
                      style={{
                        backgroundColor: spPalette.bg,
                        color: spPalette.fg,
                        borderColor: `${spPalette.accent}55`,
                      }}
                    >
                      {/* Subtle Radial Glow Matching Active Card */}
                      <div
                        className="absolute -right-24 -top-24 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
                        style={{ backgroundColor: spPalette.accent }}
                      />

                      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* Spotlight Left: Large 3D Interactive Card Pedestal */}
                        <div className="lg:col-span-5 flex flex-col items-center space-y-4">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setOpenedTiles((prev) => ({
                                ...prev,
                                [activeSpotlight.id]: !prev[activeSpotlight.id],
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setOpenedTiles((prev) => ({
                                  ...prev,
                                  [activeSpotlight.id]: !prev[activeSpotlight.id],
                                }));
                              }
                            }}
                            className="group relative w-full max-w-[330px] aspect-[3/4] rounded-2xl overflow-hidden phone-3d-shadow cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
                            style={{
                              backgroundColor: spPalette.surface,
                              border: `2px solid ${spPalette.accent}88`,
                              boxShadow:
                                '0 28px 56px -14px rgba(0, 0, 0, 0.6), 0 8px 20px -4px rgba(0, 0, 0, 0.32)',
                            }}
                            aria-label={`${activeSpotlight.name} live 3D card stage`}
                          >
                            <CardArtwork3D
                              motifType={activeSpotlight.motifType}
                              openingStyle={spOpening}
                              palette={spPalette}
                              isOpen={isSpOpen}
                              partnerOne={activeSpotlight.category === 'birthday' ? 'Zara' : 'Ishani'}
                              partnerTwo={
                                activeSpotlight.category === 'birthday' ? 'Turns 21' : 'Souvik'
                              }
                              dateDisplay="24 Dec 2026"
                              headline={
                                activeSpotlight.category === 'birthday'
                                  ? 'Join Us'
                                  : 'Wedding Invitation'
                              }
                              designName={activeSpotlight.name}
                              ctaLabel={
                                activeSpotlight.id === 'royal-peacock'
                                  ? 'Tap Peacock Seal'
                                  : 'Tap to Open 3D'
                              }
                              imageUrl={activeSpotlight.imageUrl}
                            />

                            <span
                              className="absolute top-3 right-3 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold backdrop-blur-md border pointer-events-none"
                              style={{
                                backgroundColor: 'rgba(18, 14, 13, 0.8)',
                                color: '#FAF9F6',
                                borderColor: `${spPalette.accent}66`,
                              }}
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>{isSpOpen ? 'Reset Card' : 'Tap to Try 3D'}</span>
                            </span>
                          </div>

                          {/* Spotlight Navigation Controls */}
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() => handleStepSpotlight(-1)}
                              className="p-2.5 rounded-full border transition-colors hover:bg-white/10"
                              style={{ borderColor: `${spPalette.fg}44`, color: spPalette.fg }}
                              aria-label="Previous design"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span
                              className="font-mono-tabular text-xs font-semibold tracking-wider"
                              style={{ color: spPalette.accent }}
                            >
                              {String(spotlightIndex + 1).padStart(2, '0')} /{' '}
                              {String(filteredDesigns.length).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStepSpotlight(1)}
                              className="p-2.5 rounded-full border transition-colors hover:bg-white/10"
                              style={{ borderColor: `${spPalette.fg}44`, color: spPalette.fg }}
                              aria-label="Next design"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Spotlight Right: Rich Details, Live Colour & Opening Switchers */}
                        <div className="lg:col-span-7 space-y-6">
                          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b pb-5" style={{ borderColor: `${spPalette.accent}30` }}>
                            <div className="space-y-1.5">
                              <p
                                className="text-xs font-semibold uppercase tracking-[0.22em]"
                                style={{ color: spPalette.accent }}
                              >
                                {activeSpotlight.tier} Edition · {activeSpotlight.category}
                              </p>
                              <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                                {activeSpotlight.name}
                              </h3>
                              <p className="font-display italic text-base opacity-90">
                                {activeSpotlight.subtitle}
                              </p>
                            </div>

                            <div className="text-left sm:text-right">
                              <p
                                className="font-mono-tabular text-3xl font-semibold"
                                style={{ color: spPalette.accent }}
                              >
                                ৳{activeSpotlight.priceBdt.toLocaleString()}
                              </p>
                              <p className="text-[11px] opacity-75 mt-0.5">
                                One payment · Unlimited edits
                              </p>
                            </div>
                          </div>

                          <p className="text-sm sm:text-base leading-relaxed opacity-90 max-w-[66ch]">
                            {activeSpotlight.description} Customize with your buyer’s names, bilingual
                            Bangla/English schedule, Shehnai music, and personal guest links.
                          </p>

                          {/* Interactive Palette & Opening Row */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                            <div
                              className="p-4 rounded-xl border space-y-2.5"
                              style={{
                                backgroundColor: `${spPalette.surface}B0`,
                                borderColor: `${spPalette.accent}35`,
                              }}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="uppercase tracking-wider opacity-75">
                                  Colour Theme
                                </span>
                                <span className="font-medium" style={{ color: spPalette.accent }}>
                                  {spPalette.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                {activeSpotlight.palettes.map((pal) => {
                                  const isSel = pal.id === spPalette.id;
                                  return (
                                    <button
                                      key={pal.id}
                                      type="button"
                                      title={pal.name}
                                      aria-label={`Select ${pal.name} palette`}
                                      onClick={() =>
                                        setSelectedPalettes((prev) => ({
                                          ...prev,
                                          [activeSpotlight.id]: pal.id,
                                        }))
                                      }
                                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                                        isSel
                                          ? 'scale-110 ring-2 ring-white/85'
                                          : 'opacity-85 hover:opacity-100'
                                      }`}
                                      style={{
                                        borderColor: isSel ? spPalette.fg : 'rgba(255,255,255,0.35)',
                                        background: `linear-gradient(135deg, ${pal.bg} 55%, ${pal.accent} 55%)`,
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            </div>

                            <div
                              className="p-4 rounded-xl border space-y-2.5"
                              style={{
                                backgroundColor: `${spPalette.surface}B0`,
                                borderColor: `${spPalette.accent}35`,
                              }}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="uppercase tracking-wider opacity-75">
                                  3D Opening Style
                                </span>
                                <span className="opacity-85">Interactive</span>
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {activeSpotlight.availableOpenings.map((op) => {
                                  const isSel = op.id === spOpening;
                                  return (
                                    <button
                                      key={op.id}
                                      type="button"
                                      onClick={() => {
                                        setSelectedOpenings((prev) => ({
                                          ...prev,
                                          [activeSpotlight.id]: op.id,
                                        }));
                                        setOpenedTiles((prev) => ({
                                          ...prev,
                                          [activeSpotlight.id]: false,
                                        }));
                                      }}
                                      className="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap"
                                      style={{
                                        backgroundColor: isSel ? spPalette.accent : 'transparent',
                                        color: isSel ? spPalette.bg : spPalette.fg,
                                        borderColor: isSel
                                          ? spPalette.accent
                                          : `${spPalette.fg}44`,
                                      }}
                                    >
                                      {op.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Primary Spotlight CTAs */}
                          <div className="flex flex-wrap items-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                onCustomizeTemplate(activeSpotlight, spPalette.id, spOpening)
                              }
                              className="px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 shadow-xl whitespace-nowrap"
                              style={{
                                backgroundColor: spBtnTone.bg,
                                color: spBtnTone.text,
                              }}
                            >
                              <span>Customize &amp; Sell This Design</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onOpenDesignDetail(activeSpotlight.id, spPalette.id, spOpening)
                              }
                              className="px-5 py-3.5 rounded-xl text-sm font-medium border inline-flex items-center gap-2 transition-colors hover:bg-white/10 whitespace-nowrap"
                              style={{
                                borderColor: `${spPalette.fg}55`,
                                color: spPalette.fg,
                              }}
                            >
                              <Eye className="w-4 h-4" />
                              <span>Open Live Full View</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setOpenedTiles((prev) => ({
                                  ...prev,
                                  [activeSpotlight.id]: !prev[activeSpotlight.id],
                                }))
                              }
                              className="px-4 py-3.5 rounded-xl text-sm font-medium border transition-colors hover:bg-white/10 whitespace-nowrap"
                              style={{
                                borderColor: `${spPalette.accent}55`,
                                color: spPalette.accent,
                              }}
                            >
                              {isSpOpen ? 'Close 3D Preview' : 'Open 3D Card Here'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* 2. CONTINUOUS SLOW-SCROLLING 3D CARD CAROUSEL DECK */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: mood.mutedInk }}>
                        Hover to Pause or Tap Any Card to Preview Above ({filteredDesigns.length} Editions)
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAutoCycleSpotlight((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap"
                          style={{
                            backgroundColor: autoCycleSpotlight ? mood.primaryBtn : '#FFFFFF',
                            borderColor: autoCycleSpotlight ? mood.primaryBtn : mood.borderLight,
                            color: autoCycleSpotlight ? '#FFFFFF' : mood.ink,
                          }}
                        >
                          {autoCycleSpotlight ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          <span>{autoCycleSpotlight ? 'Auto Scrolling' : 'Paused'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepSpotlight(-1)}
                          className="p-2 rounded-lg border bg-white hover:bg-[#FAF5EC] transition-colors"
                          style={{ borderColor: mood.borderLight, color: mood.ink }}
                          aria-label="Previous spotlight card"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepSpotlight(1)}
                          className="p-2 rounded-lg border bg-white hover:bg-[#FAF5EC] transition-colors"
                          style={{ borderColor: mood.borderLight, color: mood.ink }}
                          aria-label="Next spotlight card"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAllGrid(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border bg-white text-xs font-medium hover:bg-[#FAF5EC] transition-colors whitespace-nowrap"
                          style={{ borderColor: mood.borderLight, color: mood.ink }}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          <span>View All ({filteredDesigns.length})</span>
                        </button>
                      </div>
                    </div>

                    <div className="chiitra-deck-viewport relative overflow-hidden py-3">
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14 z-10"
                        style={{
                          background: `linear-gradient(to right, ${mood.sectionAlt}, transparent)`,
                        }}
                      />
                      <div
                        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14 z-10"
                        style={{
                          background: `linear-gradient(to left, ${mood.sectionAlt}, transparent)`,
                        }}
                      />

                      <div
                        className="chiitra-deck-track gap-4 px-2"
                        data-paused={!autoCycleSpotlight || filteredDesigns.length <= 1 ? 'true' : 'false'}
                      >
                        {(filteredDesigns.length > 1
                          ? [...filteredDesigns, ...filteredDesigns]
                          : filteredDesigns
                        ).map((design, loopIdx) => {
                          const isSelected = design.id === activeSpotlight.id;
                          const palId = selectedPalettes[design.id] || design.palettes[0].id;
                          const pal = design.palettes.find((p) => p.id === palId) || design.palettes[0];

                          return (
                            <button
                              key={`${design.id}-${loopIdx}`}
                              type="button"
                              onClick={() => setSpotlightDesignId(design.id)}
                              className={`w-[205px] sm:w-[225px] shrink-0 rounded-2xl p-3 text-left transition-all duration-300 border-2 flex flex-col gap-3 ${
                                isSelected
                                  ? '-translate-y-1 shadow-xl'
                                  : 'opacity-90 hover:opacity-100 hover:-translate-y-1'
                              }`}
                              style={{
                                backgroundColor: pal.bg,
                                color: pal.fg,
                                borderColor: isSelected ? pal.accent : `${pal.accent}35`,
                                boxShadow: isSelected
                                  ? `0 16px 32px -10px rgba(0,0,0,0.45), 0 0 0 2px ${pal.accent}`
                                  : undefined,
                              }}
                            >
                              <div
                                className="w-full aspect-[3/4] rounded-xl overflow-hidden pointer-events-none"
                                style={{ border: `1px solid ${pal.accent}66` }}
                              >
                                <CardArtwork3D
                                  motifType={design.motifType}
                                  openingStyle={selectedOpenings[design.id] || design.defaultOpening}
                                  palette={pal}
                                  isOpen={false}
                                  partnerOne={design.category === 'birthday' ? 'Zara' : 'Ishani'}
                                  partnerTwo={design.category === 'birthday' ? 'Turns 21' : 'Souvik'}
                                  dateDisplay="24 Dec 2026"
                                  headline={design.category === 'birthday' ? 'Join Us' : 'Invitation'}
                                  designName={design.name}
                                  imageUrl={design.imageUrl}
                                  compact
                                />
                              </div>

                              <div className="flex items-baseline justify-between gap-2 px-1">
                                <div className="min-w-0">
                                  <p className="font-display text-sm font-semibold truncate">
                                    {design.name}
                                  </p>
                                  <p className="text-[10px] capitalize opacity-75">{design.tier}</p>
                                </div>
                                <span
                                  className="font-mono-tabular text-xs font-semibold shrink-0"
                                  style={{ color: pal.accent }}
                                >
                                  ৳{design.priceBdt.toLocaleString()}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: mood.mutedInk }}>
                  Showing All {filteredDesigns.length} Editions
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllGrid(false)}
                  className="px-3.5 py-2 rounded-lg border bg-white text-xs font-medium whitespace-nowrap"
                  style={{ borderColor: mood.borderLight, color: mood.ink }}
                >
                  Back to Dynamic Spotlight
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDesigns.map((design, idx) => {
                  const activePaletteId = selectedPalettes[design.id] || design.palettes[0].id;
                  const activePalette =
                    design.palettes.find((p) => p.id === activePaletteId) || design.palettes[0];
                  const activeOpening = selectedOpenings[design.id] || design.defaultOpening;
                  const isTileOpen = Boolean(openedTiles[design.id]);
                  const btnTone = getContrastButtonColors(
                    activePalette.bg,
                    activePalette.fg,
                    activePalette.accent
                  );

                  return (
                    <motion.article
                      key={design.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.42, delay: Math.min(idx % 4, 3) * 0.05 }}
                      className="rounded-2xl p-6 flex flex-col justify-between gap-5 transition-transform duration-300 shadow-lg hover:-translate-y-1.5"
                      style={{
                        backgroundColor: activePalette.bg,
                        color: activePalette.fg,
                        border: `1px solid ${activePalette.accent}40`,
                      }}
                    >
                      <div className="flex flex-col items-center">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            setOpenedTiles((prev) => ({ ...prev, [design.id]: !prev[design.id] }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setOpenedTiles((prev) => ({
                                ...prev,
                                [design.id]: !prev[design.id],
                              }));
                            }
                          }}
                          className="group relative w-full max-w-[300px] aspect-[3/4] rounded-xl overflow-hidden phone-3d-shadow cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
                          style={{
                            backgroundColor: activePalette.bg,
                            border: `1.5px solid ${activePalette.accent}77`,
                          }}
                        >
                          <CardArtwork3D
                            motifType={design.motifType}
                            openingStyle={activeOpening}
                            palette={activePalette}
                            isOpen={isTileOpen}
                            partnerOne={design.category === 'birthday' ? 'Zara' : 'Ishani'}
                            partnerTwo={design.category === 'birthday' ? 'Turns 21' : 'Souvik'}
                            dateDisplay="24 Dec 2026"
                            headline={
                              design.category === 'birthday' ? 'Join Us' : 'Wedding Invitation'
                            }
                            designName={design.name}
                            ctaLabel={
                              design.id === 'royal-peacock' ? 'Tap Peacock Seal' : 'Tap to Open 3D'
                            }
                            imageUrl={design.imageUrl}
                            compact
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <p
                              className="text-[11px] uppercase tracking-[0.18em] opacity-85"
                              style={{ color: activePalette.accent }}
                            >
                              {design.tier} · {design.category}
                            </p>
                            <h3 className="font-display text-2xl font-semibold mt-0.5">
                              {design.name}
                            </h3>
                          </div>
                          <span className="font-mono-tabular text-lg font-semibold">
                            ৳{design.priceBdt.toLocaleString()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenDesignDetail(design.id, activePalette.id, activeOpening)
                            }
                            className="py-2.5 px-3 rounded-lg text-xs font-medium border inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                            style={{
                              borderColor: `${activePalette.fg}55`,
                              color: activePalette.fg,
                            }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>See Design</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onCustomizeTemplate(design, activePalette.id, activeOpening)
                            }
                            className="py-2.5 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                            style={{
                              backgroundColor: btnTone.bg,
                              color: btnTone.text,
                            }}
                          >
                            <span>Customize &amp; Sell</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* INTERACTIVE ROYAL ATELIER EXPERIENCE SHOWCASE */}
      <section
        id="features"
        className="relative overflow-hidden py-16 lg:py-24 transition-colors duration-500"
        style={{ backgroundColor: mood.heroBg, color: '#FAF5EC' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
          <div className="max-w-3xl space-y-2 mb-12">
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase"
              style={{ color: mood.gold }}
            >
              Interactive Studio Experience
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#FAF5EC] [text-wrap:balance]">
              Everything Your Bride, Groom &amp; Families Experience Inside One Link
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Interactive Feature Selector List */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FEATURE_SHOWCASE.map((feat) => {
                const Icon = feat.icon;
                const isActive = feat.id === activeFeature.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveFeatureId(feat.id)}
                    className="text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-2.5"
                    style={{
                      backgroundColor: isActive ? mood.heroSurface : 'rgba(255,255,255,0.03)',
                      borderColor: isActive ? mood.gold : `${mood.gold}26`,
                      boxShadow: isActive ? `0 16px 32px -10px rgba(0,0,0,0.45)` : undefined,
                    }}
                  >
                    <div className="space-y-2">
                      <Icon
                        className="w-5 h-5"
                        style={{ color: isActive ? mood.gold : '#CDBFAD' }}
                      />
                      <h3 className="font-display text-lg font-semibold text-[#FAF5EC] leading-snug">
                        {feat.title}
                      </h3>
                      <p className="text-[11px]" style={{ color: mood.gold }}>
                        {feat.bangla}
                      </p>
                    </div>
                    <p className="text-xs text-[#D5C9BC] leading-relaxed">{feat.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Live Dynamic Preview Stage for Active Feature */}
            <motion.div
              key={activeFeature.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 rounded-2xl border p-8 flex flex-col justify-between gap-8 relative overflow-hidden"
              style={{
                backgroundColor: mood.heroSurface,
                borderColor: `${mood.gold}55`,
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className="text-xs uppercase tracking-[0.2em] font-semibold"
                    style={{ color: mood.gold }}
                  >
                    Live Feature Preview
                  </span>
                  <Sparkles className="w-4 h-4" style={{ color: mood.gold }} />
                </div>

                <h3 className="font-display text-3xl font-semibold text-[#FAF5EC]">
                  {activeFeature.previewHeading}
                </h3>

                <p className="text-sm text-[#E2D6C9] leading-relaxed max-w-[58ch]">
                  {activeFeature.previewBody}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                  {activeFeature.sampleMetrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-4 rounded-xl border"
                      style={{
                        backgroundColor: mood.heroBg,
                        borderColor: `${mood.gold}35`,
                      }}
                    >
                      <p className="text-[11px] uppercase tracking-wider text-[#CDBFAD]">
                        {m.label}
                      </p>
                      <p
                        className="font-mono-tabular text-base font-semibold mt-1 truncate"
                        style={{ color: mood.gold }}
                      >
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="pt-6 border-t flex flex-wrap items-center justify-between gap-4"
                style={{ borderColor: `${mood.gold}28` }}
              >
                <p className="text-xs text-[#CDBFAD]">
                  Try customizing this live for your next wedding client.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenSampleInvite('ishani-weds-souvik')}
                    className="px-4 py-2.5 rounded-lg text-xs font-medium border whitespace-nowrap"
                    style={{ borderColor: `${mood.gold}55`, color: '#FAF5EC' }}
                  >
                    View Live Card
                  </button>
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap"
                    style={{ backgroundColor: mood.gold, color: mood.heroBg }}
                  >
                    Open Client Studio
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* HOW CHITRA WORKFLOW WORKS FOR YOUR BUSINESS */}
      <section
        id="how-it-works"
        className="border-y py-16 transition-colors duration-500"
        style={{
          backgroundColor: mood.sectionAlt,
          borderColor: mood.borderLight,
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl space-y-2 mb-10">
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase"
              style={{ color: mood.primaryBtn }}
            >
              For Chiitra Team &amp; Client Sales
            </p>
            <h2 className="font-display text-3xl font-semibold">
              Customize &amp; Deliver to Any Customer in Minutes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Pick 3D Design & Palette',
                desc: 'Select Classic, Signature, or Premium and click Customize & Sell to open a new client draft.',
              },
              {
                step: '02',
                title: 'Edit Client Details Live',
                desc: 'Change couple names, families, Bangla/English text, events, maps, and music with instant phone preview.',
              },
              {
                step: '03',
                title: 'Generate Guest & Side Links',
                desc: 'Paste your client’s guest list, assign events per family, and send personalized links on WhatsApp.',
              },
              {
                step: '04',
                title: 'Collect Payment & Track RSVPs',
                desc: 'Mark bKash/Nagad/Card payment received, approve guest wishes, and export caterer headcounts.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="p-6 bg-white rounded-xl border space-y-2.5 shadow-sm"
                style={{ borderColor: mood.borderLight }}
              >
                <span
                  className="font-mono-tabular text-xs font-semibold"
                  style={{ color: mood.primaryBtn }}
                >
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: mood.mutedInk }}>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING TIERS WITH LIVE GUEST COUNT CALCULATOR */}
      <section id="pricing" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl space-y-2">
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase"
              style={{ color: mood.primaryBtn }}
            >
              Transparent Pricing
            </p>
            <h2 className="font-display text-3xl font-semibold">
              One Payment. No Subscription. Stays Live.
            </h2>
            <p className="text-sm" style={{ color: mood.mutedInk }}>
              Personal guest links are free up to 50 guests, +৳500 up to 200 guests, and +৳1,000
              for 200+ guests. Pay via bKash, Nagad, Rocket, or Visa / Mastercard / Amex.
            </p>
          </div>

          {/* Interactive Guest Link Estimator */}
          <div className="space-y-1.5 shrink-0">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: mood.mutedInk }}
            >
              Calculate Total by Guest List Size
            </p>
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border"
              style={{ backgroundColor: mood.sectionAlt, borderColor: mood.borderLight }}
            >
              {[
                { count: 50, label: 'Up to 50 Guests · Free' },
                { count: 150, label: '51–200 Guests · +৳500' },
                { count: 300, label: '201+ Guests · +৳1,000' },
              ].map((opt) => {
                const active = pricingGuestTier === opt.count;
                return (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => setPricingGuestTier(opt.count)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: active ? mood.primaryBtn : 'transparent',
                      color: active ? '#FFFFFF' : mood.ink,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              name: 'Classic',
              audience: 'For intimate birthdays & simple weddings',
              basePrice: 790,
              features: [
                '3D cloth book, stars & coffret openings',
                'RSVPs, Google Maps & music',
                'English & Bangla support',
                'Up to 50 personal links free',
              ],
              highlight: false,
              tier: 'classic' as DesignTier,
            },
            {
              name: 'Signature',
              audience: 'For multi-event Holud & Reception suites',
              basePrice: 1490,
              features: [
                '3D gold seal, silk curtains & lace doors',
                'Separate Bride & Groom family links',
                'Our Story timeline & dress codes',
                'Live edits anytime after sending',
              ],
              highlight: false,
              tier: 'signature' as DesignTier,
            },
            {
              name: 'Premium',
              audience: 'Our most loved 3D royal & heritage editions',
              basePrice: 3190,
              features: [
                '3D palace doors, Alpona & embroidered silk',
                'Multi-palette bespoke themes',
                'Full RSVP dashboard & CSV export',
                'Host-approved guest wishes wall',
              ],
              highlight: true,
              tier: 'premium' as DesignTier,
            },
            {
              name: 'Customized',
              audience: 'Bespoke theme crafted from your story',
              basePrice: null,
              features: [
                'Custom illustrated motif & palette',
                'Dedicated design & setup by Chiitra',
                'Unlimited event cards & sections',
                'Priority WhatsApp support',
              ],
              highlight: false,
              tier: null,
            },
          ].map((plan, idx) => {
            const totalBdt = plan.basePrice !== null ? plan.basePrice + guestAddonBdt : null;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="p-6 rounded-xl border flex flex-col justify-between space-y-5 shadow-sm"
                style={
                  plan.highlight
                    ? {
                        backgroundColor: mood.heroBg,
                        color: '#FAF5EC',
                        borderColor: mood.gold,
                      }
                    : {
                        backgroundColor: '#FFFFFF',
                        color: mood.ink,
                        borderColor: mood.borderLight,
                      }
                }
              >
                <div className="space-y-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
                    <p
                      className="text-xs mt-1"
                      style={{ color: plan.highlight ? '#D5C7BA' : mood.mutedInk }}
                    >
                      {plan.audience}
                    </p>
                  </div>

                  <div>
                    <div
                      className="font-mono-tabular text-3xl font-semibold"
                      style={plan.highlight ? { color: mood.gold } : undefined}
                    >
                      {totalBdt !== null ? `৳${totalBdt.toLocaleString()}` : 'Quoted'}
                    </div>
                    {totalBdt !== null && guestAddonBdt > 0 && (
                      <p
                        className="text-[11px] font-mono-tabular mt-0.5"
                        style={{ color: plan.highlight ? '#D5C7BA' : mood.mutedInk }}
                      >
                        Base ৳{plan.basePrice?.toLocaleString()} + ৳{guestAddonBdt.toLocaleString()}{' '}
                        guest pack
                      </p>
                    )}
                  </div>

                  <ul className="space-y-2 pt-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs leading-relaxed">
                        <Check
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: plan.highlight ? mood.gold : mood.primaryBtn }}
                        />
                        <span style={{ color: plan.highlight ? '#EDE2D7' : mood.mutedInk }}>
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (plan.tier) {
                      const match = DESIGN_TEMPLATES.find((d) => d.tier === plan.tier);
                      if (match) {
                        onCustomizeTemplate(match, match.palettes[0].id, match.defaultOpening);
                        return;
                      }
                    }
                    onOpenStudio();
                  }}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                  style={
                    plan.highlight
                      ? { backgroundColor: mood.gold, color: mood.heroBg }
                      : { backgroundColor: mood.sectionAlt, color: mood.ink }
                  }
                >
                  {plan.tier ? `Customize ${plan.name}` : 'Create Custom Order'}
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* GRAND FOOTER WITH REAL CHIITRA LOGO & DETAILS */}
      <footer
        className="border-t py-14 text-[#FAF5EC] transition-colors duration-500"
        style={{ backgroundColor: mood.heroBg, borderColor: `${mood.gold}30` }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-lg shrink-0">
                <img
                  src={CHIITRA_LOGO_SRC}
                  alt="Chiitra logo"
                  className="h-10 w-10 object-contain"
                />
              </div>
              <p className="font-display text-2xl font-semibold">Chiitra · চিত্রা</p>
            </div>
            <p className="text-xs text-[#D5C7BA] leading-relaxed max-w-sm">
              More Than a Gift. A Memory to Cherish. Thoughtfully created personalized 3D digital
              wedding invitations and keepsakes in Dhaka, Bangladesh.
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#E3D7CA]">
            <p
              className="font-semibold uppercase tracking-wider text-[11px]"
              style={{ color: mood.gold }}
            >
              Contact Chiitra
            </p>
            <p>Farmgate, Dhaka, Bangladesh</p>
            <p className="font-mono-tabular">WhatsApp / Phone: +880 1601-641561</p>
            <p>Email: chiitra@gmail.com</p>
            <a
              href="https://www.facebook.com/chiitrbd"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:underline pt-1"
              style={{ color: mood.gold }}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>facebook.com/chiitrbd</span>
            </a>
          </div>

          <div className="space-y-3 text-xs">
            <p
              className="font-semibold uppercase tracking-wider text-[11px]"
              style={{ color: mood.gold }}
            >
              Quick Actions
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-semibold whitespace-nowrap"
                style={{ backgroundColor: mood.gold, color: mood.heroBg }}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Open Client Studio</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSampleInvite('ishani-weds-souvik')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border text-[#FAF5EC] hover:bg-white/10 whitespace-nowrap"
                style={{ borderColor: `${mood.gold}44` }}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>View Sample Card</span>
              </button>
              <a
                href="/chiitra-full-code.zip"
                download="chiitra-full-code.zip"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border text-[#FAF5EC] hover:bg-white/10 whitespace-nowrap"
                style={{ borderColor: `${mood.gold}44` }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Code (.zip)</span>
              </a>
            </div>
            <p className="text-[11px] text-[#B8A99D] pt-2">
              © 2026 Chiitra · চিত্রা. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
