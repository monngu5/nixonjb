import React from 'react';
import { motion } from 'motion/react';

interface PurpleAuroraBackgroundProps {
  isJailbreaking: boolean;
  isJailbroken: boolean;
}

export const PurpleAuroraBackground: React.FC<PurpleAuroraBackgroundProps> = ({
  isJailbreaking,
  isJailbroken,
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Deep royal plum-violet base canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #2b1058 0%, #1a0938 42%, #13052b 72%, #240c4c 100%)',
        }}
      />

      {/* Top-left & upper-mid bright orchid-violet glow (mirrors upper-left mint highlight) */}
      <motion.div
        animate={{
          scale: isJailbreaking ? 1.15 : isJailbroken ? 1.06 : 1,
          opacity: isJailbreaking ? 0.95 : 0.82,
        }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="aurora-orb-a absolute -left-[28%] top-[14%] h-[62%] w-[95%] rounded-full blur-[72px]"
        style={{
          background:
            'radial-gradient(circle at 42% 48%, rgba(192, 132, 252, 0.72) 0%, rgba(147, 51, 234, 0.45) 45%, rgba(88, 28, 135, 0) 78%)',
        }}
      />

      {/* Diagonal soft lavender-purple streak across left-center */}
      <div
        className="aurora-orb-c absolute -left-[18%] top-[34%] h-[42%] w-[86%] -rotate-24 rounded-full blur-[64px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(216, 180, 254, 0.34) 0%, rgba(168, 85, 247, 0.22) 50%, rgba(107, 33, 168, 0) 80%)',
        }}
      />

      {/* Deep indigo-obsidian shadow pocket at top-right (mirrors dark top-right corner) */}
      <div
        className="absolute -right-[22%] -top-[12%] h-[54%] w-[78%] rounded-full blur-[68px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(15, 5, 36, 0.92) 0%, rgba(28, 10, 58, 0.55) 55%, rgba(28, 10, 58, 0) 85%)',
        }}
      />

      {/* Bottom-right luminous amethyst-purple bloom (mirrors lower-right bright teal glow) */}
      <motion.div
        animate={{
          scale: isJailbreaking ? 1.18 : 1,
          opacity: isJailbreaking ? 0.92 : 0.78,
        }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="aurora-orb-b absolute -bottom-[14%] -right-[20%] h-[58%] w-[88%] rounded-full blur-[70px]"
        style={{
          background:
            'radial-gradient(circle at 55% 55%, rgba(168, 85, 247, 0.68) 0%, rgba(126, 34, 206, 0.44) 48%, rgba(59, 7, 100, 0) 80%)',
        }}
      />

      {/* Subtle mid-right violet depth pocket */}
      <div
        className="absolute right-[4%] top-[44%] h-[34%] w-[46%] rounded-full blur-[54px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(17, 6, 40, 0.78) 0%, rgba(17, 6, 40, 0) 75%)',
        }}
      />

      {/* Subtle bottom-left deep violet wash */}
      <div
        className="absolute -bottom-[10%] -left-[16%] h-[42%] w-[70%] rounded-full blur-[64px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(88, 28, 135, 0.55) 0%, rgba(46, 16, 101, 0) 78%)',
        }}
      />

      {/* Soft top-edge dark vignette for text contrast */}
      <div
        className="absolute inset-x-0 top-0 h-32"
        style={{
          background:
            'linear-gradient(to bottom, rgba(12, 4, 28, 0.32) 0%, rgba(12, 4, 28, 0) 100%)',
        }}
      />
    </div>
  );
};
