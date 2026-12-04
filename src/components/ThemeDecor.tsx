import React from 'react';
import { motion } from 'motion/react';
import type { DesignPalette, MotifType } from '../types/invitation';

interface ThemeDecorProps {
  motifType: MotifType;
  palette: DesignPalette;
}

/* ============================================================================
 * 1. Animated Ornate Theme Corner Frame + Swaying Corner Jhumkas/Bells
 * ========================================================================== */
export const ThemeCornerFrame: React.FC<ThemeDecorProps> = ({ motifType, palette }) => {
  if (motifType === 'news') {
    return (
      <div
        className="pointer-events-none absolute inset-2 border-2 z-0"
        style={{ borderColor: `${palette.fg}55` }}
      >
        <div className="absolute inset-1 border" style={{ borderColor: `${palette.fg}33` }} />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-2.5 z-0 overflow-hidden rounded-xl">
      <div className="absolute inset-0 rounded-xl border" style={{ borderColor: `${palette.accent}48` }} />
      <div className="absolute inset-1.5 rounded-lg border" style={{ borderColor: `${palette.accent}26` }} />

      {/* Four Ornate Breathing Botanical / Mughal Corner Vectors */}
      {[
        'top-0 left-0',
        'top-0 right-0 -scale-x-100',
        'bottom-0 left-0 -scale-y-100',
        'bottom-0 right-0 -scale-x-100 -scale-y-100',
      ].map((pos, idx) => (
        <motion.svg
          key={idx}
          width="58"
          height="58"
          viewBox="0 0 58 58"
          fill="none"
          className={`absolute ${pos}`}
          animate={{ opacity: [0.68, 0.96, 0.68] }}
          transition={{ duration: 4.5, repeat: Infinity, delay: idx * 0.6, ease: 'easeInOut' }}
          aria-hidden="true"
        >
          {motifType === 'alpona' ? (
            <>
              <path d="M2 2 Q26 2 44 18" stroke={palette.accent} strokeWidth="1.5" />
              <path d="M2 2 Q2 26 18 44" stroke={palette.accent} strokeWidth="1.5" />
              <circle cx="12" cy="12" r="4.2" fill={palette.accent} opacity="0.8" />
              <circle cx="24" cy="7" r="2.2" fill={palette.fg} opacity="0.72" />
              <circle cx="7" cy="24" r="2.2" fill={palette.fg} opacity="0.72" />
            </>
          ) : motifType === 'floral' || motifType === 'silk' || motifType === 'santorini' ? (
            <>
              <path d="M3 38 C5 18, 18 5, 38 3" stroke={palette.accent} strokeWidth="1.4" />
              <circle cx="13" cy="13" r="5" fill={`${palette.accent}55`} stroke={palette.accent} strokeWidth="1" />
              <circle cx="26" cy="7" r="3" fill={`${palette.fg}48`} />
              <circle cx="7" cy="26" r="3" fill={`${palette.fg}48`} />
            </>
          ) : (
            <>
              <path d="M2 2 H36 L24 14 H14 V24 L2 36 Z" fill={`${palette.accent}2C`} />
              <path d="M2 2 H42 M2 2 V42" stroke={palette.accent} strokeWidth="1.6" />
              <circle cx="12" cy="12" r="2.6" fill={palette.accent} />
            </>
          )}
        </motion.svg>
      ))}

      {/* Delicate Gently Swaying Brass Hanging Bells under Top Left & Right Corners */}
      <motion.svg
        width="18"
        height="34"
        viewBox="0 0 18 34"
        fill="none"
        className="absolute top-3 left-6 origin-top opacity-80"
        animate={{ rotate: [-5, 5, -5] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <line x1="9" y1="0" x2="9" y2="18" stroke={palette.accent} strokeWidth="1" />
        <path d="M4 24 C4 20, 14 20, 14 24 L16 28 H2 Z" fill={palette.accent} opacity="0.85" />
        <circle cx="9" cy="30" r="1.5" fill={palette.fg} />
      </motion.svg>

      <motion.svg
        width="18"
        height="34"
        viewBox="0 0 18 34"
        fill="none"
        className="absolute top-3 right-6 origin-top opacity-80"
        animate={{ rotate: [5, -5, 5] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <line x1="9" y1="0" x2="9" y2="18" stroke={palette.accent} strokeWidth="1" />
        <path d="M4 24 C4 20, 14 20, 14 24 L16 28 H2 Z" fill={palette.accent} opacity="0.85" />
        <circle cx="9" cy="30" r="1.5" fill={palette.fg} />
      </motion.svg>
    </div>
  );
};

/* ============================================================================
 * 2. Ambient Floating Shimmer / Petals / Starlight Inside Opened Card
 * ========================================================================== */
const PARTICLE_SEEDS = [
  { x: '10%', top: '8%', size: 5, delay: 0, dur: 6.2 },
  { x: '86%', top: '12%', size: 4, delay: 0.9, dur: 7.1 },
  { x: '22%', top: '34%', size: 3.5, delay: 1.8, dur: 6.5 },
  { x: '78%', top: '42%', size: 5, delay: 0.4, dur: 7.4 },
  { x: '16%', top: '65%', size: 4, delay: 1.4, dur: 6.8 },
  { x: '88%', top: '72%', size: 4.5, delay: 2.1, dur: 7.2 },
  { x: '50%', top: '24%', size: 3.5, delay: 1.1, dur: 5.9 },
];

export const ThemeAmbientParticles: React.FC<ThemeDecorProps> = ({ motifType, palette }) => {
  if (motifType === 'news' || motifType === 'marble') return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {PARTICLE_SEEDS.map((p, idx) => (
        <motion.span
          key={idx}
          className="absolute rounded-full"
          style={{
            left: p.x,
            top: p.top,
            width: p.size,
            height: motifType === 'floral' || motifType === 'alpona' ? p.size * 1.35 : p.size,
            backgroundColor: idx % 2 === 0 ? palette.accent : palette.fg,
            boxShadow: `0 0 8px ${palette.accent}88`,
          }}
          animate={{
            y: [0, -18, 0],
            x: [0, idx % 2 === 0 ? 7 : -7, 0],
            opacity: [0.16, 0.55, 0.16],
            scale: [0.85, 1.15, 0.85],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

/* ============================================================================
 * 3. Realistic Fine-Art Bride & Groom (বর ও কনে) Animated Keepsake Portrait
 * ========================================================================== */
export const AnimatedBrideGroomVector: React.FC<{
  palette: DesignPalette;
  isBirthday?: boolean;
}> = ({ palette, isBirthday = false }) => {
  if (isBirthday) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="flex justify-center py-2"
      >
        <div
          className="relative w-36 h-44 rounded-t-full rounded-b-xl overflow-hidden border-2 shadow-xl"
          style={{
            borderColor: palette.accent,
            boxShadow: `0 16px 32px -8px rgba(0,0,0,0.45), 0 0 0 3px ${palette.accent}22`,
          }}
        >
          <img
            src="/src/assets/images/card_coffret_butterflies_1796361638912.jpg"
            alt="Celebration keepsake artwork"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center py-2"
    >
      <div className="relative">
        {/* Soft Ambient Golden Glow Halo behind Arch Frame */}
        <motion.div
          className="absolute -inset-2 rounded-t-full rounded-b-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${palette.accent}42 0%, transparent 72%)`,
          }}
          animate={{ opacity: [0.5, 0.9, 0.5], scale: [0.98, 1.03, 0.98] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Arched Luxury Portrait Card */}
        <div
          className="relative w-44 h-56 rounded-t-full rounded-b-xl overflow-hidden border-2 shadow-2xl"
          style={{
            borderColor: palette.accent,
            backgroundColor: palette.surface,
            boxShadow: `0 20px 42px -12px rgba(0,0,0,0.58), inset 0 0 0 2px ${palette.accent}55`,
          }}
        >
          <motion.img
            src="/src/assets/images/couple_royal_bengali_portrait_1796361637193.jpg"
            alt="Illustrated Bride and Groom in traditional bridal attire"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
            animate={{ scale: [1, 1.035, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Soft Theme-Tinted Inner Scrim & Foil Border */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, transparent 58%, ${palette.bg}66 100%)`,
              boxShadow: `inset 0 0 18px ${palette.bg}55`,
            }}
          />
          {/* Shimmering Golden Light Sweep across Portrait */}
          <div
            className="absolute inset-0 pointer-events-none animate-foil-idle opacity-40"
            style={{
              background: `linear-gradient(108deg, transparent 30%, ${palette.accent}55 49%, rgba(255,255,255,0.65) 52%, transparent 72%)`,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
};

/* ============================================================================
 * 4. Animated Hero Centerpiece (Spreading Peacock Train, Swaying Lanterns, etc.)
 * ========================================================================== */
export const ThemeHeroHeaderArtwork: React.FC<ThemeDecorProps> = ({ motifType, palette }) => {
  if (motifType === 'peacock') {
    const featherAngles = [-78, -65, -52, -39, -26, -13, 0, 13, 26, 39, 52, 65, 78];
    return (
      <div className="flex justify-center -mt-2 -mb-1">
        <svg width="260" height="126" viewBox="0 0 260 126" fill="none" aria-hidden="true">
          <motion.circle
            cx="130"
            cy="104"
            r="74"
            fill={`${palette.accent}16`}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
          />
          {featherAngles.map((deg, idx) => {
            const isOuter = Math.abs(deg) > 45;
            const len = isOuter ? 78 : 88;
            return (
              <motion.g
                key={deg}
                style={{ transformOrigin: '130px 104px' }}
                initial={{ rotate: 0, opacity: 0, scaleY: 0.45 }}
                animate={{ rotate: deg, opacity: 1, scaleY: 1 }}
                transition={{
                  duration: 1.15,
                  delay: 0.1 + Math.abs(idx - 6) * 0.055,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <line
                  x1="130"
                  y1="104"
                  x2="130"
                  y2={104 - len}
                  stroke={palette.accent}
                  strokeWidth="1.25"
                  opacity="0.82"
                />
                <ellipse
                  cx="130"
                  cy={104 - len - 2}
                  rx="6.2"
                  ry="9.2"
                  fill={`${palette.accent}35`}
                  stroke={palette.accent}
                  strokeWidth="1.25"
                />
                <motion.circle
                  cx="130"
                  cy={104 - len - 3}
                  r="2.8"
                  fill={palette.fg}
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.18 }}
                />
              </motion.g>
            );
          })}
          <motion.g
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <circle cx="130" cy="96" r="14" fill={palette.surface} stroke={palette.accent} strokeWidth="1.8" />
            <path d="M130 66 C135 74, 134 86, 130 104 C126 86, 125 74, 130 66 Z" fill={palette.accent} />
            <circle cx="130" cy="64" r="4.8" fill={palette.fg} />
            <path
              d="M130 58 L126 52 M130 58 L130 50 M130 58 L134 52"
              stroke={palette.accent}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (motifType === 'palace' || motifType === 'jharokha') {
    return (
      <div className="flex justify-center">
        <svg width="240" height="84" viewBox="0 0 240 84" fill="none" aria-hidden="true">
          <motion.path
            d="M16 78 V44 Q16 24 46 22 Q78 20 120 6 Q162 20 194 22 Q224 24 224 44 V78"
            stroke={palette.accent}
            strokeWidth="1.8"
            fill={`${palette.accent}14`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
          />
          <path
            d="M30 78 V48 Q30 32 58 30 Q84 28 120 15 Q156 28 182 30 Q210 32 210 48 V78"
            stroke={palette.accent}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <motion.g
            style={{ transformOrigin: '54px 22px' }}
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="54" y1="22" x2="54" y2="44" stroke={palette.accent} strokeWidth="1.1" />
            <polygon points="48,44 60,44 63,56 54,63 45,56" fill={palette.accent} opacity="0.9" />
            <circle cx="54" cy="52" r="2.6" fill={palette.fg} />
          </motion.g>
          <motion.g
            style={{ transformOrigin: '186px 22px' }}
            animate={{ rotate: [4, -4, 4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="186" y1="22" x2="186" y2="44" stroke={palette.accent} strokeWidth="1.1" />
            <polygon points="180,44 192,44 195,56 186,63 177,56" fill={palette.accent} opacity="0.9" />
            <circle cx="186" cy="52" r="2.6" fill={palette.fg} />
          </motion.g>
          <circle cx="120" cy="8" r="3.2" fill={palette.accent} />
        </svg>
      </div>
    );
  }

  if (motifType === 'lantern') {
    return (
      <div className="flex justify-center">
        <svg width="220" height="82" viewBox="0 0 220 82" fill="none" aria-hidden="true">
          <motion.g
            style={{ transformOrigin: '110px 0px' }}
            animate={{ rotate: [-1.8, 1.8, -1.8] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="110" y1="0" x2="110" y2="18" stroke={palette.accent} strokeWidth="1.6" />
            <path d="M52 26 Q110 10 168 26" stroke={palette.accent} strokeWidth="1.5" />
            <path d="M72 42 Q110 24 148 42" stroke={palette.accent} strokeWidth="1.2" />
            {[58, 84, 110, 136, 162].map((x, idx) => (
              <g key={x}>
                <line
                  x1={x}
                  y1={24 + Math.abs(idx - 2) * 2}
                  x2={x}
                  y2={52 + (idx === 2 ? 12 : 0)}
                  stroke={palette.accent}
                  strokeWidth="1"
                />
                <motion.polygon
                  points={`${x},${52 + (idx === 2 ? 12 : 0)} ${x + 4.5},${60 + (idx === 2 ? 12 : 0)} ${x},${68 + (idx === 2 ? 12 : 0)} ${x - 4.5},${60 + (idx === 2 ? 12 : 0)}`}
                  fill={palette.fg}
                  animate={{ opacity: [0.55, 1, 0.55], scale: [0.9, 1.12, 0.9] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.3 }}
                />
              </g>
            ))}
          </motion.g>
        </svg>
      </div>
    );
  }

  if (motifType === 'alpona') {
    return (
      <div className="flex justify-center">
        <svg width="220" height="86" viewBox="0 0 220 86" fill="none" aria-hidden="true">
          <path
            d="M12 10 Q60 44 110 18 Q160 44 208 10"
            stroke={palette.accent}
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
          {[34, 58, 84, 136, 162, 186].map((cx, idx) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy={idx === 2 || idx === 3 ? 25 : 23}
              r="5.2"
              fill={palette.accent}
              animate={{ scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 2.8, repeat: Infinity, delay: idx * 0.2 }}
            />
          ))}
          <motion.g
            style={{ transformOrigin: '110px 52px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="110" cy="52" r="22" stroke={palette.fg} strokeWidth="1.1" strokeDasharray="3 3" opacity="0.7" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M110 30 Q114 41 110 52 Q106 41 110 30 Z"
                fill={`${palette.accent}44`}
                stroke={palette.accent}
                strokeWidth="0.9"
                transform={`rotate(${deg} 110 52)`}
              />
            ))}
          </motion.g>
          <circle cx="110" cy="52" r="7" fill={palette.accent} />
        </svg>
      </div>
    );
  }

  if (motifType === 'silk' || motifType === 'floral' || motifType === 'lace' || motifType === 'coffret') {
    return (
      <div className="flex justify-center">
        <svg width="220" height="72" viewBox="0 0 220 72" fill="none" aria-hidden="true">
          <motion.path
            d="M20 58 C42 20, 74 10, 110 10 C146 10, 178 20, 200 58"
            stroke={palette.accent}
            strokeWidth="1.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
          />
          <motion.g
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          >
            <circle cx="110" cy="24" r="10" fill={`${palette.accent}40`} stroke={palette.accent} strokeWidth="1.4" />
            <circle cx="91" cy="28" r="5.5" fill={`${palette.fg}28`} stroke={palette.accent} strokeWidth="1" />
            <circle cx="129" cy="28" r="5.5" fill={`${palette.fg}28`} stroke={palette.accent} strokeWidth="1" />
          </motion.g>
          <motion.circle
            cx="62"
            cy="34"
            r="3.2"
            fill={palette.accent}
            animate={{ y: [-3, 3, -3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <motion.circle
            cx="158"
            cy="34"
            r="3.2"
            fill={palette.accent}
            animate={{ y: [3, -3, 3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        </svg>
      </div>
    );
  }

  if (motifType === 'celeste' || motifType === 'moon') {
    return (
      <div className="flex justify-center">
        <svg width="220" height="72" viewBox="0 0 220 72" fill="none" aria-hidden="true">
          <motion.path
            d="M24 44 L66 22 L110 34 L154 20 L196 40"
            stroke={palette.accent}
            strokeWidth="1.1"
            strokeDasharray="3 3"
            initial={{ pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: 1, opacity: 0.8 }}
            transition={{ duration: 1.1 }}
          />
          {[
            [24, 44],
            [66, 22],
            [110, 34],
            [154, 20],
            [196, 40],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 2 ? 4.8 : 2.8}
              fill={palette.accent}
              animate={{ opacity: [0.45, 1, 0.45], scale: [0.85, 1.25, 0.85] }}
              transition={{ duration: 2.3, repeat: Infinity, delay: idx * 0.35 }}
            />
          ))}
          <motion.path
            d="M114 10 A13 13 0 1 0 125 30 A10 10 0 1 1 114 10 Z"
            fill={palette.fg}
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 3.4, repeat: Infinity }}
          />
        </svg>
      </div>
    );
  }

  if (motifType === 'news') {
    return (
      <div className="border-y-2 py-1.5 text-center mx-2" style={{ borderColor: palette.fg }}>
        <p className="text-[9px] uppercase tracking-[0.26em]" style={{ color: palette.muted }}>
          The Wedding Chronicle · Special Edition
        </p>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <svg width="170" height="38" viewBox="0 0 170 38" fill="none" aria-hidden="true">
        <line x1="10" y1="19" x2="66" y2="19" stroke={palette.accent} strokeWidth="1.2" />
        <polygon
          points="85,8 96,19 85,30 74,19"
          stroke={palette.accent}
          strokeWidth="1.4"
          fill={`${palette.accent}28`}
        />
        <line x1="104" y1="19" x2="160" y2="19" stroke={palette.accent} strokeWidth="1.2" />
      </svg>
    </div>
  );
};

/* ============================================================================
 * 5. Animated Companion Motif for Date Reveal (Walking Peacock, Blooming Lotus)
 * ========================================================================== */
export const ThemeDateRevealCompanion: React.FC<ThemeDecorProps> = ({ motifType, palette }) => {
  if (motifType === 'peacock') {
    return (
      <motion.div
        initial={{ x: -56, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center gap-2 mb-1.5"
      >
        <svg width="78" height="36" viewBox="0 0 78 36" fill="none" aria-hidden="true">
          <motion.path
            d="M44 10 C30 14, 18 22, 6 26 C18 28, 32 25, 44 21 Z"
            fill={`${palette.accent}44`}
            stroke={palette.accent}
            strokeWidth="1.2"
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '44px 18px' }}
          />
          <circle cx="18" cy="24" r="2.2" fill={palette.fg} />
          <circle cx="28" cy="21" r="2.2" fill={palette.fg} />
          <path d="M44 19 C49 16, 54 12, 56 6 C59 6, 61 9, 59 12 C56 17, 52 22, 44 23 Z" fill={palette.accent} />
          <circle cx="57" cy="8" r="2.6" fill={palette.fg} />
          <line x1="48" y1="23" x2="46" y2="33" stroke={palette.accent} strokeWidth="1.3" />
          <line x1="53" y1="23" x2="56" y2="33" stroke={palette.accent} strokeWidth="1.3" />
        </svg>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex justify-center mb-1.5"
    >
      <svg width="26" height="20" viewBox="0 0 26 20" fill="none" aria-hidden="true">
        <path d="M13 2 Q18 10 13 18 Q8 10 13 2 Z" fill={palette.accent} />
        <path d="M13 18 Q6 14 4 8 Q10 10 13 18 Z" fill={`${palette.fg}88`} />
        <path d="M13 18 Q20 14 22 8 Q16 10 13 18 Z" fill={`${palette.fg}88`} />
      </svg>
    </motion.div>
  );
};

/* ============================================================================
 * 6. Theme-Consistent Hairline Divider
 * ========================================================================== */
export const ThemeSectionDivider: React.FC<ThemeDecorProps> = ({ palette }) => (
  <div className="flex items-center justify-center gap-3 py-1 opacity-75" aria-hidden="true">
    <span className="h-px flex-1" style={{ backgroundColor: `${palette.accent}45` }} />
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <polygon points="7,1 13,7 7,13 1,7" stroke={palette.accent} strokeWidth="1.2" fill={`${palette.accent}35`} />
    </svg>
    <span className="h-px flex-1" style={{ backgroundColor: `${palette.accent}45` }} />
  </div>
);
