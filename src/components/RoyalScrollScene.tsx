import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

interface RoyalScrollSceneProps {
  backgroundImage: string;
  accentVariant?: 'blue-red' | 'red-blue';
  children: React.ReactNode;
}

/**
 * Wraps a verification page with a 3D scroll-animated background image,
 * floating glass prism shards, and specular glass graphics effects that
 * respond smoothly when scrolling up and down.
 */
export const RoyalScrollScene: React.FC<RoyalScrollSceneProps> = ({
  backgroundImage,
  accentVariant = 'blue-red',
  children,
}) => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 20,
    mass: 0.4,
  });

  // Bidirectional 3D transforms for scrolling up & down
  const bgY = useTransform(smoothProgress, [0, 1], ['-4%', '10%']);
  const bgScale = useTransform(smoothProgress, [0, 0.5, 1], [1.02, 1.12, 1.05]);
  const bgRotateX = useTransform(smoothProgress, [0, 0.5, 1], [3, -4, 5]);
  const bgRotateY = useTransform(smoothProgress, [0, 0.5, 1], [-4, 4, -3]);

  // Floating 3D glass prism shards moving at distinct parallax depths
  const shard1Y = useTransform(smoothProgress, [0, 1], [0, -140]);
  const shard1Rotate = useTransform(smoothProgress, [0, 1], [12, 54]);
  const shard2Y = useTransform(smoothProgress, [0, 1], [20, 130]);
  const shard2Rotate = useTransform(smoothProgress, [0, 1], [-18, 28]);
  const ringRotate = useTransform(smoothProgress, [0, 1], [0, 90]);
  const sweepX = useTransform(smoothProgress, [0, 1], ['-30%', '65%']);

  return (
    <div className="relative rounded-3xl overflow-hidden perspective-1400">
      {/* Fixed/Sticky-within-viewport 3D Background Stage */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden perspective-1400">
        {/* 3D Animated Background Image */}
        <motion.div
          style={{
            y: bgY,
            scale: bgScale,
            rotateX: bgRotateX,
            rotateY: bgRotateY,
          }}
          className="absolute inset-0 w-full h-full preserve-3d flex items-center justify-center"
        >
          <img
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-35 saturate-125"
          />
          <div
            className={`absolute inset-0 ${
              accentVariant === 'blue-red'
                ? 'bg-gradient-to-br from-[#EEF4FF]/70 via-white/45 to-[#FFF0F5]/75'
                : 'bg-gradient-to-br from-[#FFF0F5]/70 via-white/45 to-[#EEF4FF]/75'
            }`}
          />
        </motion.div>

        {/* Specular Royal Light Sweep on Scroll */}
        <motion.div
          style={{ x: sweepX }}
          className="absolute -inset-y-20 w-[45%] bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 blur-2xl"
        />

        {/* Floating 3D Glass Prism Shard (Top Right) */}
        <motion.div
          style={{ y: shard1Y, rotate: shard1Rotate }}
          className="hidden md:block absolute top-24 right-12 w-36 h-36 rounded-3xl bg-gradient-to-br from-white/70 via-[#93C5FD]/25 to-[#FDA4AF]/25 backdrop-blur-xl border border-white/85 shadow-[0_20px_50px_rgba(37,99,235,0.18)]"
        />

        {/* Floating 3D Glass Prism Shard (Bottom Left) */}
        <motion.div
          style={{ y: shard2Y, rotate: shard2Rotate }}
          className="hidden md:block absolute bottom-20 left-72 w-28 h-28 rounded-2xl bg-gradient-to-tr from-[#FDA4AF]/30 via-white/65 to-[#93C5FD]/30 backdrop-blur-xl border border-white/85 shadow-[0_20px_45px_rgba(225,29,72,0.16)]"
        />

        {/* Rotating 3D Glass Ring */}
        <motion.div
          style={{ rotate: ringRotate }}
          className="hidden lg:block absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 rounded-full border-2 border-dashed border-[#2563EB]/20"
        />
      </div>

      {/* Foreground Glass Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
