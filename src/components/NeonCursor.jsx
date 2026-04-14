import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

const INTERACTIVE_SELECTOR = 'a,button,input,textarea,label,select,[role="button"]';

export default function NeonCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);

  const dotTransition = useMemo(
    () => ({ type: 'spring', stiffness: 1200, damping: 45, mass: 0.2 }),
    []
  );
  const ringTransition = useMemo(
    () => ({ type: 'spring', stiffness: 250, damping: 28, mass: 0.9 }),
    []
  );

  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY });

    const over = (e) => {
      if (e.target?.closest?.(INTERACTIVE_SELECTOR)) setHovering(true);
    };
    const out = (e) => {
      if (e.target?.closest?.(INTERACTIVE_SELECTOR)) setHovering(false);
    };

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', over, { passive: true });
    window.addEventListener('mouseout', out, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('mouseout', out);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      <motion.div
        animate={{
          x: pos.x - 4,
          y: pos.y - 4,
          opacity: 1,
          scale: hovering ? 1.25 : 1,
          boxShadow: hovering
            ? '0 0 14px rgba(0,255,65,0.9)'
            : '0 0 10px rgba(0,255,65,0.55)',
        }}
        transition={dotTransition}
        className="h-2 w-2 rounded-full bg-neon-green"
      />

      <motion.div
        animate={{
          x: pos.x - 14,
          y: pos.y - 14,
          opacity: hovering ? 0.95 : 0.75,
          scale: hovering ? 1.1 : 1,
          borderColor: hovering ? 'rgba(0,255,65,0.9)' : 'rgba(0,255,65,0.45)',
          boxShadow: hovering
            ? '0 0 26px rgba(0,255,65,0.55)'
            : '0 0 18px rgba(0,255,65,0.25)',
        }}
        transition={ringTransition}
        className="h-7 w-7 rounded-full border"
        style={{ background: 'rgba(0,0,0,0)' }}
      />
    </div>
  );
}

