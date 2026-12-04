import React, { useState } from 'react';
import { motion } from 'motion/react';

interface IPhone17MockupProps {
  accentHex?: string;
  screenBgHex?: string;
  children: React.ReactNode;
}

export const IPhone17Mockup: React.FC<IPhone17MockupProps> = ({
  accentHex = '#DFB668',
  screenBgHex = '#12304A',
  children,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative flex flex-col items-center justify-center py-2 select-none"
      style={{ perspective: '1400px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Ambient Radial Golden Spotlight Halo behind iPhone 17 */}
      <motion.div
        className="absolute inset-6 rounded-full blur-3xl pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${accentHex}55 0%, transparent 70%)`,
        }}
        animate={{
          opacity: hovered ? 0.55 : [0.3, 0.48, 0.3],
          scale: hovered ? 1.04 : [0.96, 1.05, 0.96],
        }}
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Gently Levitating & Subtle Tilting Titanium iPhone 17 Chassis */}
      <motion.div
        className="relative preserve-3d"
        animate={
          hovered
            ? { y: -4, rotateY: 0, rotateX: 0, rotateZ: 0 }
            : {
                y: [0, -10, 0],
                rotateY: [-2.4, 2.4, -2.4],
                rotateX: [1.4, -1.2, 1.4],
              }
        }
        transition={
          hovered
            ? { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
            : {
                duration: 6.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        {/* Side Hardware Buttons: Left Action + Volume Up & Down */}
        <div
          className="absolute -left-[3px] top-[98px] w-[3px] h-[22px] rounded-l-sm"
          style={{
            background: 'linear-gradient(180deg, #BFA88E 0%, #6D5E4F 50%, #9E8A74 100%)',
          }}
        />
        <div
          className="absolute -left-[3px] top-[134px] w-[3px] h-[44px] rounded-l-sm"
          style={{
            background: 'linear-gradient(180deg, #BFA88E 0%, #6D5E4F 50%, #9E8A74 100%)',
          }}
        />
        <div
          className="absolute -left-[3px] top-[188px] w-[3px] h-[44px] rounded-l-sm"
          style={{
            background: 'linear-gradient(180deg, #BFA88E 0%, #6D5E4F 50%, #9E8A74 100%)',
          }}
        />

        {/* Side Hardware Button: Right Power / Camera Control */}
        <div
          className="absolute -right-[3px] top-[154px] w-[3px] h-[66px] rounded-r-sm"
          style={{
            background: 'linear-gradient(180deg, #BFA88E 0%, #6D5E4F 50%, #9E8A74 100%)',
          }}
        />

        {/* Outer Titanium Contoured Frame */}
        <div
          className="relative w-[346px] sm:w-[366px] rounded-[54px] p-[9px] shadow-2xl"
          style={{
            background:
              'linear-gradient(145deg, #D8C4AA 0%, #6E5D4E 28%, #2E251F 52%, #8F7C67 78%, #E5D4BD 100%)',
            boxShadow:
              '0 34px 68px -18px rgba(0, 0, 0, 0.72), 0 12px 26px -8px rgba(0, 0, 0, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.45)',
          }}
        >
          {/* Inner Obsidian Glass Bezel */}
          <div
            className="relative w-full h-[690px] rounded-[45px] bg-[#070708] p-[5px] flex flex-col overflow-hidden"
            style={{
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)',
            }}
          >
            {/* Actual OLED Screen Surface */}
            <div
              className="relative w-full h-full rounded-[40px] overflow-hidden flex flex-col"
              style={{ backgroundColor: screenBgHex }}
            >
              {/* iPhone 17 Top Status Bar + Dynamic Island */}
              <div
                className="relative z-40 h-[38px] px-6 flex items-center justify-between text-[11px] font-semibold text-white/95 shrink-0 select-none"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.52) 0%, transparent 100%)`,
                }}
              >
                <span className="font-mono-tabular tracking-tight">9:41</span>

                {/* Dynamic Island Cutout with Subtle Camera Lens Reflection */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 top-[8px] w-[104px] h-[26px] rounded-full bg-black flex items-center justify-end pr-2.5 shadow-md border border-white/10"
                  aria-hidden="true"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#131926] border border-[#2D3B5E]/60 flex items-center justify-center">
                    <span className="w-1 h-1 rounded-full bg-[#4A76D0]/70" />
                  </span>
                </div>

                {/* Signal + 5G + Battery */}
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
                    <rect x="0" y="6.5" width="2.2" height="3.5" rx="0.6" fill="currentColor" />
                    <rect x="3.5" y="4.5" width="2.2" height="5.5" rx="0.6" fill="currentColor" />
                    <rect x="7" y="2.5" width="2.2" height="7.5" rx="0.6" fill="currentColor" />
                    <rect x="10.5" y="0.5" width="2.2" height="9.5" rx="0.6" fill="currentColor" />
                  </svg>
                  <svg width="20" height="10" viewBox="0 0 22 10" fill="none">
                    <rect
                      x="0.5"
                      y="0.5"
                      width="18"
                      height="9"
                      rx="2.4"
                      stroke="currentColor"
                      strokeOpacity="0.5"
                    />
                    <rect x="2" y="2" width="14" height="6" rx="1.2" fill="currentColor" />
                    <path d="M20 3.2 V6.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </div>
              </div>

              {/* Embedded Live Interactive Invitation Content */}
              <div className="flex-1 min-h-0 relative">{children}</div>

              {/* Bottom Home Gesture Bar */}
              <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-40">
                <div className="w-28 h-1 rounded-full bg-white/45" />
              </div>

              {/* Subtle Anti-Reflective Glass Specular Sheen */}
              <div
                className="pointer-events-none absolute inset-0 z-50 opacity-20"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.28) 0%, transparent 34%, transparent 68%, rgba(255,255,255,0.12) 100%)',
                }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Soft Breathing Pedestal Ground Shadow under Floating iPhone */}
      <motion.div
        className="w-56 h-5 rounded-full blur-xl pointer-events-none mt-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.62)' }}
        animate={
          hovered
            ? { scaleX: 1.04, opacity: 0.55 }
            : { scaleX: [0.95, 1.08, 0.95], opacity: [0.65, 0.42, 0.65] }
        }
        transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
};
