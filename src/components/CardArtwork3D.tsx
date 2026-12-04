import React from 'react';
import { motion } from 'motion/react';
import type { DesignPalette, MotifType, OpeningStyle } from '../types/invitation';

interface CardArtwork3DProps {
  motifType: MotifType;
  openingStyle: OpeningStyle;
  palette: DesignPalette;
  isOpen: boolean;
  partnerOne: string;
  partnerTwo: string;
  dateDisplay: string;
  headline: string;
  guestName?: string;
  designName: string;
  ctaLabel?: string;
  imageUrl?: string;
  compact?: boolean;
  onTriggerOpen?: () => void;
}

/* ============================================================================
 * 1. Continuous Idle Animated Corner Lanterns & Floating Motes on Thumbnails
 *    (Ensures every storefront thumbnail is visibly alive & never static)
 * ========================================================================== */
const IDLE_SPARKLES = [
  { left: '14%', top: '18%', size: 4, delay: 0, dur: 4.8 },
  { left: '84%', top: '22%', size: 4.5, delay: 0.7, dur: 5.4 },
  { left: '20%', top: '76%', size: 3.5, delay: 1.4, dur: 4.6 },
  { left: '80%', top: '72%', size: 4, delay: 0.4, dur: 5.1 },
  { left: '50%', top: '12%', size: 3.5, delay: 1.1, dur: 4.4 },
];

const ThumbnailIdleMotionOverlay: React.FC<{
  motifType: MotifType;
  accent: string;
  fg: string;
  compact?: boolean;
}> = ({ motifType, accent, fg, compact }) => {
  if (motifType === 'news') return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {/* Gently Swaying Hanging Brass Lanterns / Bells at Top Corners */}
      <motion.svg
        width={compact ? 30 : 40}
        height={compact ? 42 : 54}
        viewBox="0 0 36 48"
        fill="none"
        className="absolute top-0 left-3 origin-top opacity-85"
        animate={{ rotate: [-3.5, 3.5, -3.5] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <line x1="18" y1="0" x2="18" y2="20" stroke={accent} strokeWidth="1.2" />
        <polygon points="12,20 24,20 27,31 18,37 9,31" fill={`${accent}44`} stroke={accent} strokeWidth="1.2" />
        <circle cx="18" cy="27" r="2.2" fill={fg} />
      </motion.svg>

      <motion.svg
        width={compact ? 30 : 40}
        height={compact ? 42 : 54}
        viewBox="0 0 36 48"
        fill="none"
        className="absolute top-0 right-3 origin-top opacity-85"
        animate={{ rotate: [3.5, -3.5, 3.5] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <line x1="18" y1="0" x2="18" y2="20" stroke={accent} strokeWidth="1.2" />
        <polygon points="12,20 24,20 27,31 18,37 9,31" fill={`${accent}44`} stroke={accent} strokeWidth="1.2" />
        <circle cx="18" cy="27" r="2.2" fill={fg} />
      </motion.svg>

      {/* Soft Floating Shimmer Motes */}
      {IDLE_SPARKLES.map((s, idx) => (
        <motion.span
          key={idx}
          className="absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            backgroundColor: idx % 2 === 0 ? accent : fg,
            boxShadow: `0 0 8px ${accent}`,
          }}
          animate={{
            y: [0, -12, 0],
            opacity: [0.22, 0.85, 0.22],
            scale: [0.85, 1.25, 0.85],
          }}
          transition={{
            duration: s.dur,
            repeat: Infinity,
            delay: s.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

/* ============================================================================
 * 2. Intricate Theme-Specific Emblem & Seal Artwork (Wax Seals & Crests)
 * ========================================================================== */
const MotifCenterEmblem: React.FC<{
  motifType: MotifType;
  accent: string;
  fg: string;
  bg: string;
  compact?: boolean;
}> = ({ motifType, accent, fg, bg, compact }) => {
  const size = compact ? 48 : 74;

  if (motifType === 'peacock') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="45" stroke={accent} strokeWidth="1.6" strokeDasharray="3 2.5" />
        <circle cx="50" cy="50" r="39" fill={bg} stroke={accent} strokeWidth="2" />
        {[-55, -32, -12, 12, 32, 55].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 56)`}>
            <line x1="50" y1="56" x2="50" y2="20" stroke={accent} strokeWidth="1" opacity="0.85" />
            <ellipse cx="50" cy="20" rx="3.4" ry="4.6" fill={`${accent}44`} stroke={accent} strokeWidth="0.9" />
            <circle cx="50" cy="19.5" r="1.4" fill={fg} />
          </g>
        ))}
        <path d="M50 32 C55 37, 56 47, 50 68 C44 47, 45 37, 50 32 Z" fill={accent} />
        <path d="M50 25 L48 21 M50 25 L50 20 M50 25 L52 21" stroke={fg} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="50" cy="30" r="4" fill={fg} />
        <path d="M35 72 Q50 82 65 72" stroke={accent} strokeWidth="1.3" opacity="0.85" />
      </svg>
    );
  }

  if (motifType === 'alpona') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="44" stroke={fg} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.8" />
        <circle cx="50" cy="50" r="36" fill={bg} stroke={accent} strokeWidth="1.8" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <path
            key={deg}
            d="M50 18 Q56 34 50 48 Q44 34 50 18 Z"
            fill={`${fg}22`}
            stroke={accent}
            strokeWidth="1"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="12" fill={bg} stroke={fg} strokeWidth="1.3" />
        <circle cx="50" cy="50" r="6" fill={accent} />
      </svg>
    );
  }

  if (motifType === 'celeste' || motifType === 'moon') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="43" fill={bg} stroke={accent} strokeWidth="1.5" />
        <circle cx="50" cy="50" r="36" stroke={accent} strokeWidth="0.9" strokeDasharray="2 3" opacity="0.65" />
        <path d="M58 24 A22 22 0 1 0 74 66 A17 17 0 1 1 58 24 Z" fill={accent} />
        <path d="M50 16 L51.8 21 L57 22.8 L51.8 24.5 L50 30 L48.2 24.5 L43 22.8 L48.2 21 Z" fill={fg} />
        <circle cx="70" cy="36" r="2" fill={fg} />
        <circle cx="29" cy="34" r="1.5" fill={accent} />
      </svg>
    );
  }

  if (motifType === 'lantern') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="43" fill={bg} stroke={accent} strokeWidth="1.5" />
        <line x1="50" y1="12" x2="50" y2="26" stroke={accent} strokeWidth="1.5" />
        <path d="M32 30 Q50 20 68 30" stroke={accent} strokeWidth="1.4" />
        <polygon points="36,34 64,34 70,58 50,74 30,58" fill={`${accent}30`} stroke={accent} strokeWidth="1.6" />
        <circle cx="50" cy="50" r="6.5" fill={fg} opacity="0.92" />
        <polygon points="50,74 54,82 50,87 46,82" fill={accent} />
      </svg>
    );
  }

  if (motifType === 'santorini') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="43" fill={bg} stroke={accent} strokeWidth="1.5" />
        <path d="M30 80 V44 A20 20 0 0 1 70 44 V80 Z" fill={`${fg}1E`} stroke={fg} strokeWidth="1.8" />
        <path d="M37 80 V46 A13 13 0 0 1 63 46 V80" stroke={accent} strokeWidth="1.3" />
        <circle cx="30" cy="32" r="5" fill={accent} />
        <circle cx="39" cy="26" r="4" fill={accent} opacity="0.85" />
        <circle cx="69" cy="31" r="4.5" fill={accent} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="43" fill={bg} stroke={accent} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="35" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
      <path
        d="M50 18 L55 45 L82 50 L55 55 L50 82 L45 55 L18 50 L45 45 Z"
        fill={`${accent}35`}
        stroke={accent}
        strokeWidth="1.2"
      />
      <circle cx="50" cy="50" r="9" fill={accent} />
      <circle cx="50" cy="50" r="3.5" fill={bg} />
    </svg>
  );
};

/* ============================================================================
 * 3. Envelope Pocket Ornate Peacock & Botanical Vector Filigree
 * ========================================================================== */
const ThemePocketFiligree: React.FC<{
  motifType: MotifType;
  accent: string;
  fg: string;
}> = ({ motifType, accent, fg }) => {
  if (motifType === 'peacock') {
    return (
      <svg
        viewBox="0 0 360 340"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M285 20 C240 65, 290 120, 315 170 C335 220, 270 280, 150 295"
          stroke={accent}
          strokeWidth="1.6"
          strokeDasharray="4 2"
        />
        <path
          d="M298 35 C265 90, 320 140, 330 205 C335 260, 240 310, 110 310"
          stroke={accent}
          strokeWidth="1.2"
          opacity="0.75"
        />
        {[
          [265, 95],
          [305, 145],
          [310, 200],
          [282, 250],
          [232, 282],
          [175, 295],
          [120, 292],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <ellipse
              cx={cx}
              cy={cy}
              rx="10"
              ry="14"
              transform={`rotate(${idx * 14 - 20} ${cx} ${cy})`}
              fill={`${accent}28`}
              stroke={accent}
              strokeWidth="1.2"
            />
            <circle cx={cx} cy={cy} r="4.5" fill={fg} opacity="0.88" />
          </g>
        ))}
        <path d="M18 320 H342 M26 312 H334" stroke={accent} strokeWidth="0.9" opacity="0.55" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 340"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
      fill="none"
      aria-hidden="true"
    >
      <rect x="14" y="14" width="332" height="312" rx="8" stroke={accent} strokeWidth="1" strokeDasharray="4 3" />
      <path d="M14 48 Q48 48 48 14 M346 48 Q312 48 312 14 M14 292 Q48 292 48 326 M346 292 Q312 292 312 326" stroke={accent} strokeWidth="1.4" />
    </svg>
  );
};

export const CardArtwork3D: React.FC<CardArtwork3DProps> = ({
  motifType,
  openingStyle,
  palette,
  isOpen,
  partnerOne,
  partnerTwo,
  dateDisplay,
  headline,
  guestName,
  designName,
  ctaLabel,
  imageUrl,
  compact = false,
  onTriggerOpen,
}) => {
  const isDoorStyle =
    openingStyle === 'palace-doors' ||
    openingStyle === 'lace-doors' ||
    openingStyle === 'floral-gatefold';
  const isEnvelopeStyle = openingStyle === 'wax-envelope';
  const isBookStyle = openingStyle === 'cloth-book';
  const isCurtainStyle = openingStyle === 'silk-curtains' || openingStyle === 'lantern-sweep';
  const isNewsStyle = openingStyle === 'newspaper-fold';

  return (
    <div
      className="perspective-stage relative w-full h-full flex flex-col items-center justify-between overflow-hidden select-none"
      style={{ backgroundColor: palette.bg, color: palette.fg }}
      onClick={onTriggerOpen}
    >
      {/* Marble Veins Pattern for Carrara when no photo is provided */}
      {!imageUrl && motifType === 'marble' && (
        <svg
          viewBox="0 0 300 400"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
          fill="none"
          aria-hidden="true"
        >
          <path d="M-20 80 Q90 120 180 40 T330 110" stroke={palette.accent} strokeWidth="1.8" />
          <path d="M-10 220 Q110 180 210 270 T320 240" stroke={palette.muted} strokeWidth="1.2" />
          <path d="M30 360 Q140 290 280 350" stroke={palette.accent} strokeWidth="1.4" />
        </svg>
      )}

      {/* Rich Tactile Ambient Paper Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${palette.accent}2A 0%, ${palette.bg} 82%)`,
        }}
      />

      {/* ======================================================== */}
      {/* INNER EMBOSSED WEDDING CARD (Rises forward when opened!) */}
      {/* ======================================================== */}
      <motion.div
        animate={
          isOpen
            ? { y: 0, scale: 1, opacity: 1 }
            : isEnvelopeStyle
            ? { y: 34, scale: 0.9, opacity: 0.92 }
            : { y: 8, scale: 0.94, opacity: 0.72 }
        }
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`relative z-10 w-[86%] my-auto rounded-xl border text-center overflow-hidden ${
          compact ? 'px-3 py-4' : 'px-5 py-8'
        }`}
        style={{
          backgroundColor: palette.surface,
          borderColor: `${palette.accent}99`,
          boxShadow: `0 22px 48px -12px rgba(0,0,0,0.55), inset 0 0 0 2px ${palette.accent}33`,
        }}
      >
        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
        )}
        <div
          className="absolute inset-1.5 rounded-lg border pointer-events-none"
          style={{ borderColor: `${palette.accent}55` }}
        />

        <p
          className={`relative uppercase tracking-[0.22em] ${compact ? 'text-[8px]' : 'text-[10px]'}`}
          style={{ color: palette.accent }}
        >
          {designName}
        </p>

        {guestName && (
          <p
            className={`relative mt-1.5 font-medium ${compact ? 'text-[10px]' : 'text-xs'}`}
            style={{ color: palette.fg }}
          >
            For {guestName}
          </p>
        )}

        <motion.div
          className="relative flex justify-center my-2.5"
          animate={isOpen ? { scale: [0.85, 1.06, 1] } : { scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <MotifCenterEmblem
            motifType={motifType}
            accent={palette.accent}
            fg={palette.fg}
            bg={palette.bg}
            compact={compact}
          />
        </motion.div>

        <p
          className={`relative uppercase tracking-widest ${compact ? 'text-[8px]' : 'text-[10px]'}`}
          style={{ color: palette.muted }}
        >
          {headline}
        </p>

        <h3
          className={`relative font-display font-semibold leading-tight mt-1 ${
            compact ? 'text-base' : 'text-2xl'
          }`}
          style={{ color: palette.fg }}
        >
          {partnerOne}
          <span
            className={`block italic font-normal ${compact ? 'text-xs' : 'text-base my-0.5'}`}
            style={{ color: palette.accent }}
          >
            &amp;
          </span>
          {partnerTwo}
        </h3>

        <p
          className={`relative mt-2 tracking-wide ${compact ? 'text-[9px]' : 'text-xs'}`}
          style={{ color: palette.muted }}
        >
          {dateDisplay}
        </p>
      </motion.div>

      {/* ======================================================== */}
      {/* 1. REAL ARTWORK 3D HINGED DOORS / LACE / ALPONA GATEFOLD */}
      {/* ======================================================== */}
      {isDoorStyle && (
        <div className="absolute inset-0 z-20 flex pointer-events-none preserve-3d">
          {/* Left 3D Door Wing */}
          <div
            className="w-1/2 h-full relative transition-transform duration-700 ease-out preserve-3d overflow-hidden"
            style={{
              transformOrigin: 'left center',
              transform: isOpen ? 'rotateY(-118deg)' : 'rotateY(0deg)',
              backgroundColor: palette.bg,
              borderRight: `1.5px solid ${palette.accent}AA`,
              boxShadow: '6px 0 24px rgba(0,0,0,0.45)',
            }}
          >
            {imageUrl && (
              <div
                className="absolute inset-0 bg-no-repeat"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: '200% 100%',
                  backgroundPosition: 'left center',
                }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(125deg, ${palette.bg}38 0%, ${palette.surface}22 55%, ${palette.bg}44 100%)`,
              }}
            />
            <div
              className="absolute inset-2 rounded-tl-[44px] border pointer-events-none flex items-center justify-end pr-1.5"
              style={{ borderColor: `${palette.accent}88` }}
            >
              <div
                className="w-3.5 h-7 rounded-l-full border-2 border-r-0 shadow-md"
                style={{ borderColor: palette.accent, backgroundColor: `${palette.bg}CC` }}
              />
            </div>
          </div>

          {/* Right 3D Door Wing */}
          <div
            className="w-1/2 h-full relative transition-transform duration-700 ease-out preserve-3d overflow-hidden"
            style={{
              transformOrigin: 'right center',
              transform: isOpen ? 'rotateY(118deg)' : 'rotateY(0deg)',
              backgroundColor: palette.bg,
              borderLeft: `1.5px solid ${palette.accent}AA`,
              boxShadow: '-6px 0 24px rgba(0,0,0,0.45)',
            }}
          >
            {imageUrl && (
              <div
                className="absolute inset-0 bg-no-repeat"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: '200% 100%',
                  backgroundPosition: 'right center',
                }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(235deg, ${palette.bg}38 0%, ${palette.surface}22 55%, ${palette.bg}44 100%)`,
              }}
            />
            <div
              className="absolute inset-2 rounded-tr-[44px] border pointer-events-none flex items-center justify-start pl-1.5"
              style={{ borderColor: `${palette.accent}88` }}
            >
              <div
                className="w-3.5 h-7 rounded-r-full border-2 border-l-0 shadow-md"
                style={{ borderColor: palette.accent, backgroundColor: `${palette.bg}CC` }}
              />
            </div>
          </div>

          {/* Real Vellum & Gold Scalloped Center Wedding Cartouche */}
          {!isOpen && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-30 px-4 text-center pointer-events-none">
              <div className="relative mb-2">
                <span
                  className="absolute -inset-2 rounded-full animate-seal-glow pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${palette.accent}66 0%, transparent 70%)`,
                  }}
                />
                <div
                  className="relative rounded-full p-1 border shadow-2xl"
                  style={{
                    backgroundColor: `${palette.bg}EB`,
                    borderColor: palette.accent,
                    boxShadow: `0 12px 26px rgba(0,0,0,0.52), 0 0 0 3px ${palette.accent}33`,
                  }}
                >
                  <MotifCenterEmblem
                    motifType={motifType}
                    accent={palette.accent}
                    fg={palette.fg}
                    bg={palette.bg}
                    compact={compact}
                  />
                </div>
              </div>

              <div
                className={`rounded-xl border-2 backdrop-blur-md shadow-2xl ${
                  compact ? 'px-3.5 py-2 max-w-[190px]' : 'px-6 py-3 max-w-[270px]'
                }`}
                style={{
                  backgroundColor: `${palette.bg}EE`,
                  borderColor: palette.accent,
                  boxShadow: `0 10px 30px rgba(0,0,0,0.55), inset 0 0 0 1px ${palette.fg}33`,
                }}
              >
                <p
                  className={`font-display font-semibold tracking-wide leading-tight ${
                    compact ? 'text-xs' : 'text-lg'
                  }`}
                  style={{ color: palette.fg }}
                >
                  {partnerOne} &amp; {partnerTwo}
                </p>
                <p
                  className={`mt-0.5 tracking-widest uppercase ${
                    compact ? 'text-[8px]' : 'text-[10px]'
                  }`}
                  style={{ color: palette.accent }}
                >
                  {dateDisplay}
                </p>
              </div>
              {guestName && (
                <p
                  className={`mt-1.5 px-2.5 py-0.5 rounded border ${
                    compact ? 'text-[9px]' : 'text-xs'
                  }`}
                  style={{
                    backgroundColor: `${palette.bg}EB`,
                    borderColor: `${palette.accent}66`,
                    color: palette.accent,
                  }}
                >
                  For {guestName}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. 3D WAX-SEALED LUXURY ENVELOPE (Enveloh Mayur Flagship) */}
      {/* ======================================================== */}
      {isEnvelopeStyle && (
        <div className="absolute inset-0 z-20 pointer-events-none preserve-3d overflow-hidden">
          <div
            className={`absolute inset-0 transition-opacity duration-500 ${
              isOpen ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ backgroundColor: palette.bg }}
          >
            {imageUrl && (
              <img
                src={imageUrl}
                alt={designName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-90"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, ${palette.bg}40 0%, ${palette.bg}14 45%, ${palette.bg}85 100%)`,
              }}
            />
          </div>

          {/* Bottom Envelope Pocket with Peacock / Silk Filigree */}
          <div
            className={`absolute inset-x-0 bottom-0 h-[54%] transition-transform duration-700 ease-out overflow-hidden ${
              isOpen ? 'translate-y-full opacity-0' : 'translate-y-0 opacity-100'
            }`}
            style={{
              background: `linear-gradient(180deg, ${palette.surface}BA 0%, ${palette.bg}EE 100%)`,
              borderTop: `2px solid ${palette.accent}AA`,
              boxShadow: '0 -12px 32px rgba(0,0,0,0.45)',
            }}
          >
            <ThemePocketFiligree motifType={motifType} accent={palette.accent} fg={palette.fg} />
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-4 opacity-50"
              style={{
                background: `linear-gradient(90deg, transparent, ${palette.accent}, transparent)`,
              }}
            />
          </div>

          {/* Top 3D Triangular Flap that lifts in perspective */}
          <div
            className="absolute inset-x-0 top-0 h-[50%] transition-transform duration-700 ease-out preserve-3d overflow-hidden"
            style={{
              transformOrigin: 'top center',
              transform: isOpen ? 'rotateX(168deg)' : 'rotateX(0deg)',
              background: `linear-gradient(180deg, ${palette.bg}DE 0%, ${palette.surface}D2 100%)`,
              clipPath: 'polygon(0 0, 100% 0, 50% 96%)',
              borderBottom: `2.5px solid ${palette.accent}`,
              filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.48))',
            }}
          >
            {imageUrl && (
              <img
                src={imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-50"
              />
            )}
            <div
              className="w-full h-full absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${palette.accent}24 0%, transparent 70%)`,
              }}
            />
          </div>

          {/* Sculpted 3D Golden Wax Seal + Arch Couple Nameplate */}
          {!isOpen && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-30 px-4 text-center">
              <div className="relative">
                <span
                  className="absolute -inset-2 rounded-full animate-seal-glow pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${palette.accent}66 0%, transparent 70%)`,
                  }}
                />
                <div
                  className="relative rounded-full p-1.5 border-2 shadow-2xl"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${palette.accent}, ${palette.bg})`,
                    borderColor: palette.fg,
                    boxShadow: `0 14px 28px rgba(0,0,0,0.58), inset 0 2px 5px rgba(255,255,255,0.45)`,
                  }}
                >
                  <MotifCenterEmblem
                    motifType={motifType}
                    accent={palette.accent}
                    fg={palette.fg}
                    bg={palette.bg}
                    compact={compact}
                  />
                </div>
              </div>

              <div
                className={`mt-2.5 rounded-xl border-2 backdrop-blur-md shadow-xl ${
                  compact ? 'px-3.5 py-1.5' : 'px-5 py-2.5'
                }`}
                style={{
                  backgroundColor: `${palette.bg}EE`,
                  borderColor: palette.accent,
                }}
              >
                <p
                  className={`font-display font-semibold ${compact ? 'text-xs' : 'text-lg'}`}
                  style={{ color: palette.fg }}
                >
                  {partnerOne} &amp; {partnerTwo}
                </p>
                {guestName ? (
                  <p className="text-[10px]" style={{ color: palette.accent }}>
                    For {guestName}
                  </p>
                ) : (
                  <p
                    className={`uppercase tracking-widest ${compact ? 'text-[8px]' : 'text-[10px]'}`}
                    style={{ color: palette.accent }}
                  >
                    {dateDisplay}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. 3D HARDCOVER CLOTH BOOK (Image Texture & Gold Foil)   */}
      {/* ======================================================== */}
      {isBookStyle && (
        <div
          className="absolute inset-0 z-20 pointer-events-none transition-transform duration-700 ease-out preserve-3d overflow-hidden"
          style={{
            transformOrigin: 'left center',
            transform: isOpen ? 'rotateY(-154deg)' : 'rotateY(0deg)',
            background: `linear-gradient(90deg, rgba(0,0,0,0.55) 0%, ${palette.bg} 8%, ${palette.surface} 100%)`,
            borderRight: `5px solid ${palette.accent}66`,
            boxShadow: '14px 0 36px rgba(0,0,0,0.52)',
          }}
        >
          {imageUrl && (
            <img
              src={imageUrl}
              alt={designName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, rgba(0,0,0,0.52) 0%, ${palette.bg}75 18%, ${palette.bg}35 60%, ${palette.bg}70 100%)`,
            }}
          />
          {/* Linen Spine & Brass Book Clasp */}
          <div className="absolute inset-y-0 left-3 w-1 opacity-75" style={{ backgroundColor: palette.accent }} />
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-12 rounded-l-md border-2 border-r-0 shadow-lg"
            style={{ backgroundColor: `${palette.bg}EE`, borderColor: palette.accent }}
          />
          <div
            className="absolute inset-3.5 left-6 rounded-r-md border-2 flex flex-col items-center justify-center p-3 text-center"
            style={{
              borderColor: `${palette.accent}CC`,
              boxShadow: `inset 0 0 0 1px ${palette.fg}33`,
            }}
          >
            <div className="relative">
              <span
                className="absolute -inset-2 rounded-full animate-seal-glow pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${palette.accent}66 0%, transparent 70%)`,
                }}
              />
              <div
                className="relative rounded-full p-1 border shadow-xl"
                style={{ backgroundColor: `${palette.bg}EB`, borderColor: palette.accent }}
              >
                <MotifCenterEmblem
                  motifType={motifType}
                  accent={palette.accent}
                  fg={palette.fg}
                  bg={palette.bg}
                  compact={compact}
                />
              </div>
            </div>

            <div
              className={`mt-2.5 rounded-xl border-2 backdrop-blur-md shadow-xl ${
                compact ? 'px-3 py-1.5' : 'px-5 py-2.5'
              }`}
              style={{
                backgroundColor: `${palette.bg}EE`,
                borderColor: palette.accent,
              }}
            >
              <p
                className={`font-display font-semibold leading-tight ${compact ? 'text-xs' : 'text-xl'}`}
                style={{ color: palette.fg }}
              >
                {partnerOne} &amp; {partnerTwo}
              </p>
              <p
                className={`uppercase tracking-widest mt-0.5 ${compact ? 'text-[8px]' : 'text-[10px]'}`}
                style={{ color: palette.accent }}
              >
                {dateDisplay}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. 3D SILK CURTAINS & CHANDELIER / LANTERN DRAPES        */}
      {/* ======================================================== */}
      {isCurtainStyle && (
        <div className="absolute inset-0 z-20 flex pointer-events-none preserve-3d overflow-hidden">
          <div
            className="w-1/2 h-full relative transition-transform duration-700 ease-out overflow-hidden"
            style={{
              transform: isOpen ? 'translateX(-88%) scaleX(0.4)' : 'translateX(0%) scaleX(1)',
              background: `repeating-linear-gradient(90deg, ${palette.bg} 0px, ${palette.surface} 16px, ${palette.bg} 32px)`,
              borderRight: `2px solid ${palette.accent}77`,
              boxShadow: '10px 0 28px rgba(0,0,0,0.42)',
            }}
          >
            {imageUrl && (
              <div
                className="absolute inset-0 opacity-60 bg-no-repeat"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: '200% 100%',
                  backgroundPosition: 'left center',
                }}
              />
            )}
          </div>
          <div
            className="w-1/2 h-full relative transition-transform duration-700 ease-out overflow-hidden"
            style={{
              transform: isOpen ? 'translateX(88%) scaleX(0.4)' : 'translateX(0%) scaleX(1)',
              background: `repeating-linear-gradient(90deg, ${palette.bg} 0px, ${palette.surface} 16px, ${palette.bg} 32px)`,
              borderLeft: `2px solid ${palette.accent}77`,
              boxShadow: '-10px 0 28px rgba(0,0,0,0.42)',
            }}
          >
            {imageUrl && (
              <div
                className="absolute inset-0 opacity-60 bg-no-repeat"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: '200% 100%',
                  backgroundPosition: 'right center',
                }}
              />
            )}
          </div>

          {!isOpen && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center z-30">
              <div className="relative">
                <span
                  className="absolute -inset-2 rounded-full animate-seal-glow pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${palette.accent}66 0%, transparent 70%)`,
                  }}
                />
                <div
                  className="relative rounded-full p-1.5 border shadow-2xl"
                  style={{
                    backgroundColor: `${palette.bg}E6`,
                    borderColor: palette.accent,
                  }}
                >
                  <MotifCenterEmblem
                    motifType={motifType}
                    accent={palette.accent}
                    fg={palette.fg}
                    bg={palette.bg}
                    compact={compact}
                  />
                </div>
              </div>
              <div
                className={`mt-2.5 rounded-xl border-2 backdrop-blur-md ${
                  compact ? 'px-3.5 py-1.5' : 'px-5 py-2.5'
                }`}
                style={{
                  backgroundColor: `${palette.bg}EC`,
                  borderColor: palette.accent,
                }}
              >
                <p
                  className={`font-display font-semibold ${compact ? 'text-xs' : 'text-xl'}`}
                  style={{ color: palette.fg }}
                >
                  {partnerOne} &amp; {partnerTwo}
                </p>
                <p
                  className={`uppercase tracking-widest ${compact ? 'text-[8px]' : 'text-[10px]'}`}
                  style={{ color: palette.accent }}
                >
                  {dateDisplay}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. 3D BREAKING NEWS BROADSHEET EDITION                   */}
      {/* ======================================================== */}
      {isNewsStyle && (
        <div
          className="absolute inset-0 z-20 pointer-events-none transition-transform duration-700 ease-out preserve-3d overflow-hidden"
          style={{
            transformOrigin: 'top center',
            transform: isOpen ? 'rotateX(118deg)' : 'rotateX(0deg)',
            opacity: isOpen ? 0 : 1,
            backgroundColor: palette.bg,
            color: palette.fg,
          }}
        >
          {imageUrl && (
            <img
              src={imageUrl}
              alt={designName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
          )}
          <div
            className="relative h-full p-3 flex flex-col justify-between m-2.5 rounded-lg border-2 backdrop-blur-[2px] shadow-inner"
            style={{
              backgroundColor: `${palette.bg}E6`,
              borderColor: `${palette.fg}55`,
            }}
          >
            <div className="border-y-2 py-1.5 text-center" style={{ borderColor: palette.fg }}>
              <p className="text-[8px] tracking-[0.25em] uppercase">The Wedding Chronicle · Dhaka</p>
              <h4 className={`font-display font-bold tracking-tight ${compact ? 'text-base' : 'text-2xl'}`}>
                BREAKING NEWS!
              </h4>
            </div>

            <div className="my-auto py-2 border-y space-y-1.5 text-center" style={{ borderColor: `${palette.fg}44` }}>
              <p className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: palette.accent }}>
                Exclusive Royal Union Issue
              </p>
              <p className={`font-display font-bold leading-tight ${compact ? 'text-sm' : 'text-xl'}`}>
                {partnerOne} &amp; {partnerTwo} Tie The Knot!
              </p>
              <div className="grid grid-cols-2 gap-2 text-left pt-1 border-t" style={{ borderColor: `${palette.fg}28` }}>
                <p className="text-[8px] leading-snug opacity-85">
                  Dhaka — Families &amp; friends gather for a grand celebration of love.
                </p>
                <p className="text-[8px] leading-snug opacity-85">
                  Date: {dateDisplay}. Tap inside for full ceremony schedule &amp; RSVP.
                </p>
              </div>
            </div>

            <div className="text-center text-[8px] uppercase tracking-widest" style={{ color: palette.muted }}>
              Vol. XXVI · Tap to Unfold Broadsheet
            </div>
          </div>
        </div>
      )}

      {/* Universal Enveloh-Style Luminous Shimmer Light Sweep Across ALL Designs */}
      <div
        className={`absolute inset-0 pointer-events-none z-40 ${
          isOpen ? 'animate-foil-sweep' : 'animate-foil-idle opacity-40'
        }`}
        style={{
          background: `linear-gradient(105deg, transparent 25%, ${palette.accent}66 48%, rgba(255,255,255,0.72) 52%, transparent 75%)`,
        }}
      />

      {/* Continuous Idle Animation Layer Over Closed Card Covers */}
      {!isOpen && (
        <ThumbnailIdleMotionOverlay
          motifType={motifType}
          accent={palette.accent}
          fg={palette.fg}
          compact={compact}
        />
      )}

      {/* Bottom Interactive CTA Bar (Only when closed) */}
      {!isOpen && ctaLabel && (
        <div className="relative z-30 w-full px-3 pb-3 pt-1 flex justify-center pointer-events-none">
          <span
            className={`inline-flex items-center justify-center rounded-lg font-semibold shadow-xl border ${
              compact ? 'px-3 py-1 text-[10px]' : 'px-5 py-2.5 text-xs'
            }`}
            style={{
              backgroundColor: palette.accent,
              color: palette.bg,
              borderColor: `${palette.fg}55`,
            }}
          >
            {ctaLabel}
          </span>
        </div>
      )}
    </div>
  );
};
