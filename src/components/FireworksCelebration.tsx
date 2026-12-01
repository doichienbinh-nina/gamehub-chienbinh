import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy } from 'lucide-react';

interface Particle {
  id: number;
  x: number;
  y: number;
  destX: number;
  destY: number;
  color: string;
  size: number;
  shape: 'circle' | 'star' | 'diamond' | 'ribbon';
  rotation: number;
  delay: number;
  duration: number;
}

interface FireworkBurst {
  id: number;
  originX: number; // percentage (15% to 85%)
  originY: number; // percentage (20% to 55%)
  colorTheme: string[];
  delay: number;
}

interface RibbonParticle {
  id: number;
  left: number; // percentage (0 to 100)
  color: string;
  delay: number;
  duration: number;
  width: number;
  height: number;
  sway: number;
}

interface FireworksCelebrationProps {
  badgeTitle?: string;
  score?: number;
  isPerfect?: boolean;
  onFinished?: () => void;
}

const BRIGHT_COLORS = [
  '#FFD700', // Gold
  '#FF416C', // Hot Pink
  '#00E5FF', // Bright Cyan
  '#FF8A00', // Neon Orange
  '#7C4DFF', // Vibrant Purple
  '#00E676', // Emerald Neon
  '#FF1744', // Crimson Red
  '#FFEB3B', // Sunny Yellow
];

export const FireworksCelebration: React.FC<FireworksCelebrationProps> = ({
  badgeTitle,
  score,
  isPerfect = false,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [ribbons, setRibbons] = useState<RibbonParticle[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Generate bursts of fireworks
    const bursts: FireworkBurst[] = [
      { id: 1, originX: 20, originY: 30, colorTheme: ['#FFD700', '#FF416C', '#FF8A00'], delay: 0.1 },
      { id: 2, originX: 50, originY: 22, colorTheme: ['#00E5FF', '#7C4DFF', '#FFEB3B'], delay: 0.35 },
      { id: 3, originX: 80, originY: 28, colorTheme: ['#00E676', '#FFD700', '#FF1744'], delay: 0.6 },
      { id: 4, originX: 35, originY: 42, colorTheme: ['#FF416C', '#00E5FF', '#FFD700'], delay: 0.9 },
      { id: 5, originX: 65, originY: 38, colorTheme: ['#FF8A00', '#00E676', '#7C4DFF'], delay: 1.15 },
    ];

    const generatedParticles: Particle[] = [];
    let pId = 0;

    bursts.forEach((burst) => {
      const particleCount = isPerfect ? 28 : 22;
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2 + (Math.random() * 0.2 - 0.1);
        const distance = 80 + Math.random() * 110;
        const color = burst.colorTheme[Math.floor(Math.random() * burst.colorTheme.length)];
        const shapes: ('circle' | 'star' | 'diamond' | 'ribbon')[] = ['circle', 'star', 'diamond', 'ribbon'];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];

        generatedParticles.push({
          id: pId++,
          x: burst.originX,
          y: burst.originY,
          destX: Math.cos(angle) * distance,
          destY: Math.sin(angle) * distance + 35, // include slight gravity pull
          color,
          size: shape === 'ribbon' ? 7 + Math.random() * 5 : 6 + Math.random() * 6,
          shape,
          rotation: Math.random() * 360,
          delay: burst.delay,
          duration: 1.2 + Math.random() * 0.5,
        });
      }
    });

    setParticles(generatedParticles);

    // Generate flutter ribbons raining down
    const generatedRibbons: RibbonParticle[] = [];
    for (let r = 0; r < 36; r++) {
      generatedRibbons.push({
        id: r,
        left: Math.random() * 96 + 2,
        color: BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)],
        delay: Math.random() * 1.2,
        duration: 2.8 + Math.random() * 1.5,
        width: 8 + Math.random() * 6,
        height: 12 + Math.random() * 8,
        sway: 30 + Math.random() * 40,
      });
    }
    setRibbons(generatedRibbons);

    // Auto fade after celebration window
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4500);

    return () => clearTimeout(timer);
  }, [isPerfect]);

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden select-none">
          {/* Top subtle golden shimmer overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-gradient-to-b from-amber-300/30 via-transparent to-transparent pointer-events-none"
          />

          {/* Celebratory Badge / Title Pop-up Banner if newly earned */}
          {badgeTitle && (
            <motion.div
              initial={{ scale: 0, y: -60, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0, y: -30 }}
              transition={{
                type: 'spring',
                stiffness: 350,
                damping: 20,
                delay: 0.3,
              }}
              className="absolute top-16 sm:top-20 inset-x-0 mx-auto w-fit z-50 pointer-events-auto"
            >
              <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-white px-5 sm:px-7 py-3 rounded-2xl shadow-2xl border-2 border-yellow-200 flex items-center gap-3 animate-pulse-glow">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-yellow-200 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-yellow-100">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Huy Hiệu Mới Đã Mở Khóa!</span>
                  </div>
                  <div className="text-base sm:text-lg font-heading font-black text-white">
                    {badgeTitle}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* FIREWORK PARTICLES */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                x: 0,
                y: 0,
                scale: 0.2,
                opacity: 1,
                rotate: 0,
              }}
              animate={{
                x: p.destX,
                y: p.destY,
                scale: [0.2, 1.4, 0.8, 0],
                opacity: [1, 1, 0.8, 0],
                rotate: p.rotation + 360,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: p.shape === 'star' ? 'transparent' : p.color,
                boxShadow:
                  p.shape === 'circle' || p.shape === 'diamond'
                    ? `0 0 12px ${p.color}, 0 0 20px ${p.color}`
                    : 'none',
                width: p.size,
                height: p.shape === 'ribbon' ? p.size * 2 : p.size,
                borderRadius:
                  p.shape === 'circle' ? '9999px' : p.shape === 'diamond' ? '2px' : '4px',
                transform: p.shape === 'diamond' ? 'rotate(45deg)' : undefined,
              }}
              className="absolute flex items-center justify-center"
            >
              {p.shape === 'star' && (
                <span
                  style={{ color: p.color, textShadow: `0 0 10px ${p.color}` }}
                  className="text-sm font-bold leading-none select-none"
                >
                  ★
                </span>
              )}
            </motion.div>
          ))}

          {/* CONFETTI FLUTTER RIBBONS RAINING DOWN */}
          {ribbons.map((r) => (
            <motion.div
              key={`ribbon-${r.id}`}
              initial={{
                left: `${r.left}%`,
                top: '-5%',
                opacity: 1,
                rotateX: 0,
                rotateY: 0,
                rotateZ: Math.random() * 360,
                x: 0,
              }}
              animate={{
                top: '105%',
                opacity: [1, 1, 0.9, 0],
                x: [0, r.sway, -r.sway, r.sway * 0.5],
                rotateX: [0, 360, 720],
                rotateY: [0, 360, 720],
                rotateZ: [0, 180, 360],
              }}
              transition={{
                duration: r.duration,
                delay: r.delay,
                ease: 'linear',
              }}
              style={{
                width: `${r.width}px`,
                height: `${r.height}px`,
                backgroundColor: r.color,
                boxShadow: `0 2px 6px ${r.color}55`,
                borderRadius: '3px',
              }}
              className="absolute pointer-events-none"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};
