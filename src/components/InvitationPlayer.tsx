import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  Check,
  MapPin,
  MessageCircle,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DESIGN_TEMPLATES } from '../data/designs';
import type {
  DesignPalette,
  InvitationRecord,
  OpeningStyle,
} from '../types/invitation';
import { inviteAudio } from '../utils/audioPlayer';
import { buildWhatsAppShareUrl, downloadEventIcs } from '../utils/calendar';
import { CardArtwork3D } from './CardArtwork3D';
import {
  AnimatedBrideGroomVector,
  ThemeAmbientParticles,
  ThemeCornerFrame,
  ThemeDateRevealCompanion,
  ThemeHeroHeaderArtwork,
  ThemeSectionDivider,
} from './ThemeDecor';

interface InvitationPlayerProps {
  invitation: InvitationRecord;
  mode?: 'phone' | 'fullscreen';
  frameless?: boolean;
  sideOverride?: 'bride' | 'groom';
  guestId?: string;
  liveApi?: boolean;
  onRsvpSubmitted?: (updated: InvitationRecord) => void;
}

function formatCountdown(isoTarget: string) {
  const targetMs = new Date(isoTarget).getTime();
  const diff = Number.isNaN(targetMs) ? 0 : Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

function getOpeningLabel(style: OpeningStyle, isBangla: boolean): string {
  switch (style) {
    case 'palace-doors':
      return isBangla ? 'দরজা খুলতে ট্যাপ করুন' : 'Tap to open the doors';
    case 'lace-doors':
      return isBangla ? 'নকশি দরজা খুলতে ট্যাপ করুন' : 'Tap to open the lace doors';
    case 'wax-envelope':
      return isBangla ? 'খামটি খুলতে সিল-এ ট্যাপ করুন' : 'Tap the wax seal to open';
    case 'floral-gatefold':
      return isBangla ? 'আমন্ত্রণপত্র খুলতে ট্যাপ করুন' : 'Tap to unfold the invitation';
    case 'silk-curtains':
      return isBangla ? 'পর্দা সরাতে ট্যাপ করুন' : 'Tap to part the silk curtains';
    case 'cloth-book':
      return isBangla ? 'বইটি খুলতে ট্যাপ করুন' : 'Tap to open the keepsake';
    case 'lantern-sweep':
      return isBangla ? 'আলো জ্বালিয়ে খুলুন' : 'Tap to illuminate & open';
    case 'newspaper-fold':
      return isBangla ? 'বিশেষ সংখ্যা পড়তে ট্যাপ করুন' : 'Tap to unfold the edition';
  }
}

export const InvitationPlayer: React.FC<InvitationPlayerProps> = ({
  invitation,
  mode = 'phone',
  frameless = false,
  sideOverride,
  guestId,
  liveApi = false,
  onRsvpSubmitted,
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [isAnimatingOpen, setIsAnimatingOpen] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [countdown, setCountdown] = useState(() => formatCountdown(invitation.eventDateISO));
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // RSVP form state
  const activeGuest = useMemo(
    () => (guestId ? invitation.guests.find((g) => g.id === guestId) : undefined),
    [guestId, invitation.guests]
  );

  const visibleEvents = useMemo(() => {
    if (activeGuest && activeGuest.invitedEventIds.length > 0) {
      const allowed = new Set(activeGuest.invitedEventIds);
      return invitation.events.filter((e) => allowed.has(e.id));
    }
    return invitation.events;
  }, [activeGuest, invitation.events]);

  const [rsvpName, setRsvpName] = useState(activeGuest?.guestName || '');
  const [rsvpSide, setRsvpSide] = useState<'bride' | 'groom'>(
    sideOverride || (activeGuest?.side === 'groom' ? 'groom' : 'bride')
  );
  const [rsvpAttending, setRsvpAttending] = useState(true);
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpEventIds, setRsvpEventIds] = useState<string[]>(() => visibleEvents.map((e) => e.id));
  const [rsvpWish, setRsvpWish] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState('');

  useEffect(() => {
    setRsvpName(activeGuest?.guestName || '');
  }, [activeGuest]);

  useEffect(() => {
    setRsvpEventIds(visibleEvents.map((e) => e.id));
  }, [visibleEvents]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(invitation.eventDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [invitation.eventDateISO]);

  useEffect(() => {
    return () => {
      inviteAudio.stop();
    };
  }, []);

  // Gentle Auto-Scroll inside Opened Card (Pauses cleanly on manual wheel, touch, or form focus)
  useEffect(() => {
    if (!isOpened || !autoScroll) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let rafId = 0;
    let lastTime = 0;
    let subPixel = 0;

    const startTimer = window.setTimeout(() => {
      const step = (ts: number) => {
        if (!lastTime) lastTime = ts;
        const dt = Math.min(0.05, (ts - lastTime) / 1000);
        lastTime = ts;

        subPixel += 32 * dt; // Smooth 32px/sec cinematic reading speed
        const delta = Math.floor(subPixel);

        if (delta >= 1) {
          subPixel -= delta;
          if (mode === 'phone') {
            const el = scrollContainerRef.current;
            if (!el) return;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
            if (atBottom) {
              setAutoScroll(false);
              return;
            }
            el.scrollTop += delta;
          } else {
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
            if (atBottom) {
              setAutoScroll(false);
              return;
            }
            window.scrollBy(0, delta);
          }
        }
        rafId = window.requestAnimationFrame(step);
      };
      rafId = window.requestAnimationFrame(step);
    }, 1150);

    const stopOnFullscreenInput = () => {
      if (mode === 'fullscreen') setAutoScroll(false);
    };
    if (mode === 'fullscreen') {
      window.addEventListener('wheel', stopOnFullscreenInput, { passive: true });
      window.addEventListener('touchstart', stopOnFullscreenInput, { passive: true });
    }

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (mode === 'fullscreen') {
        window.removeEventListener('wheel', stopOnFullscreenInput);
        window.removeEventListener('touchstart', stopOnFullscreenInput);
      }
    };
  }, [isOpened, autoScroll, mode]);

  const template = useMemo(
    () => DESIGN_TEMPLATES.find((t) => t.id === invitation.designId) || DESIGN_TEMPLATES[0],
    [invitation.designId]
  );

  const palette: DesignPalette = useMemo(
    () => template.palettes.find((p) => p.id === invitation.paletteId) || template.palettes[0],
    [template, invitation.paletteId]
  );

  const [langOverride, setLangOverride] = useState<'en' | 'bn' | null>(null);
  const isBangla = langOverride ? langOverride === 'bn' : invitation.language === 'bn';
  const isBirthday = invitation.category === 'birthday';

  const handleOpenCard = () => {
    if (isOpened || isAnimatingOpen) return;
    setIsAnimatingOpen(true);
    setAutoScroll(true);
    if (invitation.musicPreset !== 'none') {
      const started = inviteAudio.start(invitation.musicPreset);
      setMusicOn(started);
    }
    window.setTimeout(() => {
      setIsOpened(true);
      setIsAnimatingOpen(false);
    }, 680);
  };

  const handleReplay = () => {
    inviteAudio.stop();
    setMusicOn(false);
    setIsOpened(false);
    setIsAnimatingOpen(false);
    setDateRevealed(false);
    setAutoScroll(true);
  };

  const toggleMusic = () => {
    if (musicOn) {
      inviteAudio.stop();
      setMusicOn(false);
    } else {
      const ok = inviteAudio.start(invitation.musicPreset);
      setMusicOn(ok);
    }
  };

  const toggleEventInRsvp = (id: string) => {
    setRsvpEventIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError('Please enter your name or family name.');
      return;
    }
    setRsvpError('');
    setRsvpSubmitting(true);

    try {
      if (liveApi) {
        const res = await fetch(`/api/invitations/${encodeURIComponent(invitation.slug)}/rsvp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guestName: rsvpName.trim(),
            side: rsvpSide,
            attending: rsvpAttending,
            guestCount: rsvpAttending ? rsvpCount : 0,
            eventIds: rsvpAttending ? rsvpEventIds : [],
            wishMessage: rsvpWish.trim(),
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Could not save RSVP');
        }
        const data = await res.json();
        if (data.invitation && onRsvpSubmitted) {
          onRsvpSubmitted(data.invitation);
        }
      }
      setRsvpDone(true);
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const approvedWishes = invitation.wishes.filter((w) => w.approved);
  const groomFirst = sideOverride === 'groom';

  const containerClass =
    mode === 'phone'
      ? frameless
        ? 'relative w-full h-full overflow-hidden flex flex-col'
        : 'relative w-full max-w-[360px] h-[680px] mx-auto rounded-[36px] border-[8px] border-[#1A1514] shadow-2xl overflow-hidden flex flex-col'
      : 'relative w-full min-h-screen flex flex-col items-stretch';

  const innerFrameClass =
    mode === 'phone'
      ? 'relative w-full h-full overflow-y-auto invite-scroll'
      : 'relative w-full min-h-screen overflow-x-hidden flex flex-col';

  return (
    <div
      className={containerClass}
      style={{ backgroundColor: palette.bg }}
    >
      <div
        ref={scrollContainerRef}
        onWheel={() => {
          if (isOpened && autoScroll) setAutoScroll(false);
        }}
        onTouchStart={() => {
          if (isOpened && autoScroll) setAutoScroll(false);
        }}
        onFocusCapture={() => {
          if (isOpened && autoScroll) setAutoScroll(false);
        }}
        className={innerFrameClass}
        style={{ backgroundColor: palette.bg, color: palette.fg }}
      >
        {/* Top Floating Controls once opened */}
        {isOpened && (
          <div
            className="sticky top-0 z-30 flex items-center justify-between px-3.5 py-2.5 backdrop-blur-md border-b gap-1.5"
            style={{
              backgroundColor: `${palette.bg}E6`,
              borderColor: `${palette.accent}33`,
            }}
          >
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md transition-opacity hover:opacity-80 whitespace-nowrap"
              style={{ color: palette.accent }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isBangla ? 'আবার' : 'Replay'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAutoScroll((prev) => {
                    const next = !prev;
                    if (next) {
                      if (mode === 'phone') {
                        const el = scrollContainerRef.current;
                        if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 12) {
                          el.scrollTop = 0;
                        }
                      } else if (
                        window.innerHeight + window.scrollY >=
                        document.documentElement.scrollHeight - 16
                      ) {
                        window.scrollTo({ top: 0, behavior: 'auto' });
                      }
                    }
                    return next;
                  });
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md border whitespace-nowrap"
                style={{
                  borderColor: autoScroll ? palette.accent : `${palette.accent}44`,
                  backgroundColor: autoScroll ? `${palette.accent}24` : 'transparent',
                  color: palette.fg,
                }}
                title={autoScroll ? 'Pause auto scroll' : 'Resume auto scroll'}
              >
                {autoScroll ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{autoScroll ? (isBangla ? 'অটো' : 'Auto') : (isBangla ? 'থামানো' : 'Paused')}</span>
              </button>

              {invitation.language === 'bilingual' && (
                <button
                  type="button"
                  onClick={() => setLangOverride(isBangla ? 'en' : 'bn')}
                  className="text-[11px] font-medium px-2 py-1 rounded-md border whitespace-nowrap"
                  style={{
                    borderColor: `${palette.accent}44`,
                    color: palette.fg,
                  }}
                >
                  {isBangla ? 'EN' : 'বাংলা'}
                </button>
              )}
            </div>

            {invitation.musicPreset !== 'none' ? (
              <button
                type="button"
                onClick={toggleMusic}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md border transition-colors whitespace-nowrap"
                style={{
                  borderColor: `${palette.accent}55`,
                  color: palette.fg,
                }}
              >
                {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{musicOn ? (isBangla ? 'চালু' : 'On') : (isBangla ? 'মিউজিক' : 'Play')}</span>
              </button>
            ) : (
              <span className="w-10" />
            )}
          </div>
        )}

        {/* SCREEN 01: 3D ANIMATED OPENING GATE */}
        {!isOpened && (
          <div
            className={`relative flex-1 flex flex-col items-center justify-center cursor-pointer ${
              mode === 'phone'
                ? frameless
                  ? 'h-full min-h-[600px]'
                  : 'h-full min-h-[640px]'
                : 'min-h-screen w-full px-4 py-8 sm:py-12'
            }`}
          >
            <div
              className={`relative w-full ${
                mode === 'phone'
                  ? 'flex-1'
                  : 'max-w-[540px] h-[78vh] min-h-[580px] max-h-[820px] rounded-2xl overflow-hidden border shadow-2xl'
              }`}
              style={
                mode === 'fullscreen'
                  ? {
                      borderColor: `${palette.accent}66`,
                      boxShadow: `0 28px 64px -16px rgba(0,0,0,0.58), 0 0 0 1px ${palette.accent}33`,
                    }
                  : undefined
              }
            >
              <CardArtwork3D
                motifType={template.motifType}
                openingStyle={invitation.openingStyle}
                palette={palette}
                isOpen={isAnimatingOpen}
                partnerOne={
                  isBirthday
                    ? invitation.partnerOneName
                    : groomFirst
                    ? invitation.partnerTwoName
                    : invitation.partnerOneName
                }
                partnerTwo={
                  isBirthday
                    ? invitation.partnerTwoName
                    : groomFirst
                    ? invitation.partnerOneName
                    : invitation.partnerTwoName
                }
                dateDisplay={invitation.eventDateDisplay}
                headline={invitation.headlineLabel}
                guestName={activeGuest?.guestName}
                designName={`${invitation.designName} · Chiitra`}
                ctaLabel={getOpeningLabel(invitation.openingStyle, isBangla)}
                imageUrl={template.imageUrl}
                onTriggerOpen={handleOpenCard}
              />
            </div>

            {invitation.musicPreset !== 'none' && (
              <div
                className={`py-2.5 text-[11px] flex items-center justify-center gap-1.5 ${
                  mode === 'phone' ? 'w-full border-t' : 'mt-4 opacity-85'
                }`}
                style={{
                  backgroundColor: mode === 'phone' ? palette.bg : 'transparent',
                  color: palette.muted,
                  borderColor: `${palette.accent}25`,
                }}
              >
                <Music className="w-3 h-3" />
                <span>{isBangla ? 'সাউন্ড সহ উপভোগ করুন' : 'Best experienced with sound'}</span>
              </div>
            )}
          </div>
        )}

        {/* OPENED INVITATION CONTENT (Rises seamlessly into full-screen themed suite) */}
        {isOpened && (
          <div className="relative flex-1 w-full">
            <ThemeCornerFrame motifType={template.motifType} palette={palette} />
            <ThemeAmbientParticles motifType={template.motifType} palette={palette} />

            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className={`relative z-10 ${
                mode === 'phone'
                  ? 'px-6 py-8 space-y-7'
                  : 'w-full max-w-[1040px] mx-auto px-6 sm:px-10 py-10 lg:py-14 space-y-10'
              }`}
            >

            {/* 01. HERO + ANIMATED THEME ARTWORK + DATE REVEAL + COUNTDOWN */}
            <section className="relative z-10 text-center space-y-4">
              <ThemeHeroHeaderArtwork motifType={template.motifType} palette={palette} />

              {invitation.sections.blessing && invitation.blessingType !== 'none' && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.15 }}
                  className="text-xs leading-relaxed px-3 py-2 rounded-lg border"
                  style={{
                    color: palette.muted,
                    borderColor: `${palette.accent}33`,
                    backgroundColor: palette.surface,
                  }}
                >
                  {invitation.blessingText}
                </motion.p>
              )}

              {activeGuest && (
                <p className="text-xs font-medium tracking-wide" style={{ color: palette.accent }}>
                  {isBangla ? `প্রিয় ${activeGuest.guestName},` : `Dear ${activeGuest.guestName},`}
                </p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 }}
              >
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: palette.muted }}>
                  {invitation.headlineLabel}
                </p>
                <h2 className="font-display text-3xl font-semibold mt-2 leading-tight">
                  {isBirthday ? (
                    <>
                      {invitation.partnerOneName}
                      <span className="block text-lg italic font-normal mt-1" style={{ color: palette.accent }}>
                        {invitation.partnerTwoName}
                      </span>
                    </>
                  ) : (
                    <>
                      {groomFirst ? invitation.partnerTwoName : invitation.partnerOneName}
                      <span className="block text-lg italic font-normal my-0.5" style={{ color: palette.accent }}>
                        &amp;
                      </span>
                      {groomFirst ? invitation.partnerOneName : invitation.partnerTwoName}
                    </>
                  )}
                </h2>
              </motion.div>

              {/* Animated South Asian Bride & Groom (বর ও কনে) Vector Illustration */}
              <AnimatedBrideGroomVector palette={palette} isBirthday={isBirthday} />

              {/* Interactive Theme Date Reveal */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="p-4 rounded-xl border transition-all overflow-hidden relative"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: `${palette.accent}55`,
                  boxShadow: `inset 0 0 0 1px ${palette.accent}22`,
                }}
              >
                {!dateRevealed ? (
                  <button
                    type="button"
                    onClick={() => setDateRevealed(true)}
                    className="relative overflow-hidden w-full py-2.5 px-3 rounded-lg border text-xs font-medium tracking-widest uppercase transition-transform active:scale-95"
                    style={{
                      color: palette.bg,
                      backgroundColor: palette.accent,
                      borderColor: palette.accent,
                    }}
                  >
                    <span className="relative z-10">
                      {isBangla ? 'শুভ দিন ও কাউন্টডাউন দেখতে ট্যাপ করুন' : 'Tap to reveal the date & countdown'}
                    </span>
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45 }}
                  >
                    <ThemeDateRevealCompanion motifType={template.motifType} palette={palette} />
                    <p className="text-xs uppercase tracking-widest mb-1" style={{ color: palette.accent }}>
                      {isBangla ? 'শুভ দিন' : 'Save the Date'}
                    </p>
                    <p className="font-display text-lg font-medium">{invitation.eventDateDisplay}</p>
                    <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t" style={{ borderColor: `${palette.accent}25` }}>
                      {[
                        { label: isBangla ? 'দিন' : 'Days', val: countdown.days },
                        { label: isBangla ? 'ঘণ্টা' : 'Hours', val: countdown.hours },
                        { label: isBangla ? 'মিনিট' : 'Mins', val: countdown.mins },
                        { label: isBangla ? 'সেকেন্ড' : 'Secs', val: countdown.secs },
                      ].map((item) => (
                        <div key={item.label} className="text-center">
                          <div className="font-mono-tabular text-lg font-semibold" style={{ color: palette.accent }}>
                            {String(item.val).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider" style={{ color: palette.muted }}>
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </section>

            <div className="relative z-10">
              <ThemeSectionDivider motifType={template.motifType} palette={palette} />
            </div>

            {/* 02. TWO FAMILIES */}
            {invitation.sections.families && !isBirthday && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 space-y-3 text-center"
              >
                <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                  {isBangla ? 'দুই পরিবারের পক্ষ থেকে' : 'Two Families'}
                </p>
                <div
                  className="p-4 rounded-xl border space-y-3"
                  style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}33` }}
                >
                  {(groomFirst
                    ? [
                        { title: invitation.groomFamilyTitle, parents: invitation.groomParents },
                        { title: invitation.brideFamilyTitle, parents: invitation.brideParents },
                      ]
                    : [
                        { title: invitation.brideFamilyTitle, parents: invitation.brideParents },
                        { title: invitation.groomFamilyTitle, parents: invitation.groomParents },
                      ]
                  ).map((fam, idx) => (
                    <div
                      key={fam.title + idx}
                      className={idx === 1 ? 'pt-3 border-t' : ''}
                      style={idx === 1 ? { borderColor: `${palette.accent}25` } : undefined}
                    >
                      <p className="font-display text-base font-semibold">{fam.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: palette.muted }}>
                        {fam.parents}
                      </p>
                    </div>
                  ))}
                  <p className="text-xs italic pt-2" style={{ color: palette.muted }}>
                    {invitation.eldersLine}
                  </p>
                </div>
              </motion.section>
            )}

            {/* 03. OUR STORY */}
            {invitation.sections.story && invitation.storyMoments.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 space-y-3"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-center" style={{ color: palette.accent }}>
                  {invitation.storyTitle}
                </p>
                <div
                  className={
                    mode === 'phone'
                      ? 'space-y-2.5'
                      : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                  }
                >
                  {invitation.storyMoments.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl border"
                      style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}28` }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display text-sm font-semibold">{m.title}</h4>
                        <span className="font-mono-tabular text-[11px]" style={{ color: palette.accent }}>
                          {m.year}
                        </span>
                      </div>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: palette.muted }}>
                        {m.caption}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* 04. CELEBRATIONS / EVENTS */}
            {invitation.sections.events && visibleEvents.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 space-y-3"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-center" style={{ color: palette.accent }}>
                  {isBangla ? 'অনুষ্ঠানসূচি' : 'Celebrations'}
                </p>
                <div
                  className={
                    mode === 'phone'
                      ? 'space-y-3.5'
                      : 'grid grid-cols-1 md:grid-cols-3 gap-4'
                  }
                >
                  {visibleEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-xl border space-y-2.5"
                      style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}40` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-base font-semibold">{ev.name}</h4>
                          <p className="text-xs mt-0.5" style={{ color: palette.accent }}>
                            {ev.dateLabel} · {ev.timeLabel}
                          </p>
                        </div>
                      </div>

                      <div className="text-xs space-y-0.5" style={{ color: palette.muted }}>
                        <p className="font-medium" style={{ color: palette.fg }}>
                          {ev.venueName}
                        </p>
                        <p>{ev.venueAddress}</p>
                      </div>

                      {invitation.sections.dressCode && ev.dressCodeTitle && (
                        <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: `${palette.accent}22` }}>
                          <span className="text-[11px]" style={{ color: palette.muted }}>
                            {isBangla ? 'ড্রেস কোড:' : 'Dress code:'} {ev.dressCodeTitle}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {ev.dressColors.map((hex, i) => (
                              <span
                                key={hex + i}
                                className="w-3.5 h-3.5 rounded-full border border-white/30"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-1 flex items-center gap-2">
                        <a
                          href={ev.mapsUrl || 'https://maps.google.com'}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-opacity hover:opacity-85"
                          style={{ borderColor: `${palette.accent}55`, color: palette.fg }}
                        >
                          <MapPin className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                          <span>{isBangla ? 'ম্যাপ দেখুন' : 'Directions'}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadEventIcs(ev, invitation)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-opacity hover:opacity-85"
                          style={{ borderColor: `${palette.accent}55`, color: palette.fg }}
                        >
                          <CalendarPlus className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                          <span>{isBangla ? 'ক্যালেন্ডার' : 'Add to Calendar'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* 05. GIFTS NOTE */}
            {invitation.sections.gifts && invitation.giftsLine && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 p-4 rounded-xl border text-center space-y-1"
                style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}30` }}
              >
                <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                  {isBangla ? 'উপহার প্রসঙ্গে' : 'A Note on Gifts'}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: palette.muted }}>
                  {invitation.giftsLine}
                </p>
              </motion.section>
            )}

            {/* 06. INTERACTIVE RSVP FORM */}
            {invitation.sections.rsvp && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 p-4 rounded-xl border space-y-3"
                style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}45` }}
              >
                <div className="text-center">
                  <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
                    RSVP
                  </p>
                  <h4 className="font-display text-lg font-semibold mt-0.5">
                    {isBangla ? 'আপনার উপস্থিতি জানান' : 'Will you join us?'}
                  </h4>
                </div>

                {rsvpDone ? (
                  <div className="py-4 text-center space-y-2">
                    <div
                      className="w-10 h-10 rounded-full mx-auto flex items-center justify-center"
                      style={{ backgroundColor: palette.accent, color: palette.bg }}
                    >
                      <Check className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold">
                      {isBangla ? 'আপনার উত্তর সংরক্ষিত হয়েছে!' : 'Thank you! Your RSVP is recorded.'}
                    </p>
                    <p className="text-xs" style={{ color: palette.muted }}>
                      {rsvpWish.trim()
                        ? isBangla
                          ? 'আপনার শুভেচ্ছা বার্তাটি অনুমোদনের পর এখানে প্রদর্শিত হবে।'
                          : 'Your wish has been sent to the hosts for approval.'
                        : isBangla
                        ? 'আপনার উপস্থিতির অপেক্ষায় রইলাম।'
                        : 'We look forward to celebrating with you.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="text-xs underline mt-2"
                      style={{ color: palette.accent }}
                    >
                      {isBangla ? 'আরেকটি উত্তর দিন' : 'Submit another response'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[11px] mb-1" style={{ color: palette.muted }}>
                        {isBangla ? 'আপনার / পরিবারের নাম' : 'Your Name or Family'}
                      </label>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder={isBangla ? 'যেমন: করিম চাচা ও পরিবার' : 'e.g. Karim Chacha & Family'}
                        className="w-full px-3 py-2 rounded-lg text-xs border outline-none"
                        style={{
                          backgroundColor: palette.bg,
                          borderColor: `${palette.accent}44`,
                          color: palette.fg,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpAttending(true)}
                        className="py-2 px-3 rounded-lg text-xs font-medium border transition-colors"
                        style={{
                          backgroundColor: rsvpAttending ? palette.accent : 'transparent',
                          color: rsvpAttending ? palette.bg : palette.fg,
                          borderColor: palette.accent,
                        }}
                      >
                        {isBangla ? 'হ্যাঁ, আসছি' : 'Joyfully Accepts'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpAttending(false)}
                        className="py-2 px-3 rounded-lg text-xs font-medium border transition-colors"
                        style={{
                          backgroundColor: !rsvpAttending ? palette.accent : 'transparent',
                          color: !rsvpAttending ? palette.bg : palette.fg,
                          borderColor: `${palette.accent}66`,
                        }}
                      >
                        {isBangla ? 'দুঃখিত, পারছি না' : 'Regrets'}
                      </button>
                    </div>

                    {!isBirthday && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRsvpSide('bride')}
                          className="py-1.5 px-2 rounded-lg text-[11px] border"
                          style={{
                            backgroundColor: rsvpSide === 'bride' ? `${palette.accent}25` : 'transparent',
                            borderColor: rsvpSide === 'bride' ? palette.accent : `${palette.accent}33`,
                            color: palette.fg,
                          }}
                        >
                          {isBangla ? 'কনে পক্ষ' : "Bride's Side"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpSide('groom')}
                          className="py-1.5 px-2 rounded-lg text-[11px] border"
                          style={{
                            backgroundColor: rsvpSide === 'groom' ? `${palette.accent}25` : 'transparent',
                            borderColor: rsvpSide === 'groom' ? palette.accent : `${palette.accent}33`,
                            color: palette.fg,
                          }}
                        >
                          {isBangla ? 'বর পক্ষ' : "Groom's Side"}
                        </button>
                      </div>
                    )}

                    {rsvpAttending && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px]" style={{ color: palette.muted }}>
                            {isBangla ? 'মোট অতিথি সংখ্যা' : 'Number of Guests'}
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                              className="w-7 h-7 rounded-md border text-xs"
                              style={{ borderColor: `${palette.accent}55` }}
                            >
                              -
                            </button>
                            <span className="font-mono-tabular text-sm w-6 text-center">{rsvpCount}</span>
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                              className="w-7 h-7 rounded-md border text-xs"
                              style={{ borderColor: `${palette.accent}55` }}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {visibleEvents.length > 1 && (
                          <div className="space-y-1.5">
                            <p className="text-[11px]" style={{ color: palette.muted }}>
                              {isBangla ? 'কোন কোন অনুষ্ঠানে থাকছেন?' : 'Events attending:'}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {visibleEvents.map((ev) => {
                                const selected = rsvpEventIds.includes(ev.id);
                                return (
                                  <button
                                    key={ev.id}
                                    type="button"
                                    onClick={() => toggleEventInRsvp(ev.id)}
                                    className="px-2.5 py-1 rounded-md text-[11px] border transition-colors"
                                    style={{
                                      backgroundColor: selected ? `${palette.accent}28` : 'transparent',
                                      borderColor: selected ? palette.accent : `${palette.accent}35`,
                                      color: palette.fg,
                                    }}
                                  >
                                    {ev.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    <div>
                      <label className="block text-[11px] mb-1" style={{ color: palette.muted }}>
                        {isBangla ? 'শুভেচ্ছা ও দোয়া (ঐচ্ছিক)' : 'Leave a Blessing or Wish (optional)'}
                      </label>
                      <textarea
                        rows={2}
                        value={rsvpWish}
                        onChange={(e) => setRsvpWish(e.target.value)}
                        placeholder={isBangla ? 'আপনার শুভকামনা লিখুন...' : 'Write a warm note for the family...'}
                        className="w-full px-3 py-2 rounded-lg text-xs border outline-none resize-none"
                        style={{
                          backgroundColor: palette.bg,
                          borderColor: `${palette.accent}44`,
                          color: palette.fg,
                        }}
                      />
                    </div>

                    {rsvpError && <p className="text-xs text-red-400">{rsvpError}</p>}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="w-full py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: palette.accent, color: palette.bg }}
                    >
                      {rsvpSubmitting
                        ? isBangla
                          ? 'পাঠানো হচ্ছে...'
                          : 'Sending...'
                        : isBangla
                        ? 'RSVP পাঠান'
                        : 'Confirm RSVP'}
                    </button>
                  </form>
                )}
              </motion.section>
            )}

            {/* 07. APPROVED WISHES */}
            {invitation.sections.wishes && approvedWishes.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 space-y-2.5"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-center" style={{ color: palette.accent }}>
                  {isBangla ? 'অতিথিদের শুভেচ্ছা' : 'Warm Wishes'}
                </p>
                <div className="space-y-2">
                  {approvedWishes.map((w) => (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-xl border"
                      style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}25` }}
                    >
                      <p className="text-xs italic leading-relaxed" style={{ color: palette.fg }}>
                        “{w.message}”
                      </p>
                      <p className="text-[11px] mt-1.5 font-medium" style={{ color: palette.accent }}>
                        — {w.guestName}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* 08. CONTACTS */}
            {invitation.sections.contacts && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 space-y-2.5"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-center" style={{ color: palette.accent }}>
                  {isBangla ? 'যেকোনো প্রয়োজনে যোগাযোগ' : 'Someone to Call'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: invitation.brideContactName, phone: invitation.brideContactPhone },
                    ...(!isBirthday && invitation.groomContactName
                      ? [{ label: invitation.groomContactName, phone: invitation.groomContactPhone }]
                      : []),
                  ].map((c, idx) => (
                    <a
                      key={c.label + idx}
                      href={buildWhatsAppShareUrl(
                        c.phone,
                        `Assalamu Alaikum ${c.label}, reaching out regarding ${invitation.partnerOneName}'s celebration.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl border flex flex-col items-center text-center gap-1 transition-opacity hover:opacity-85"
                      style={{ backgroundColor: palette.surface, borderColor: `${palette.accent}35` }}
                    >
                      <MessageCircle className="w-4 h-4" style={{ color: palette.accent }} />
                      <span className="text-xs font-medium truncate max-w-full">{c.label}</span>
                      <span className="text-[10px]" style={{ color: palette.muted }}>
                        WhatsApp
                      </span>
                    </a>
                  ))}
                </div>
              </motion.section>
            )}

            {/* 09. FAREWELL KEEPSAKE */}
            <footer className="relative z-10 pt-4 pb-6 text-center space-y-2 border-t" style={{ borderColor: `${palette.accent}28` }}>
              <p className="font-display text-lg font-medium">
                {isBirthday ? invitation.partnerOneName : `${invitation.partnerOneName} & ${invitation.partnerTwoName}`}
              </p>
              <p className="text-xs" style={{ color: palette.muted }}>
                {invitation.eventDateDisplay} · {invitation.hashtag}
              </p>
              <p className="text-[11px] pt-2" style={{ color: palette.muted }}>
                {invitation.farewellNote}
              </p>
            </footer>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};
