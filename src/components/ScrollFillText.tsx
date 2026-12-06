import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

function FillWord({ word, index, total, progress }: {
  word: string; index: number; total: number; progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, value => {
    const cursor = value * (total + 6) - 3;
    const fill = Math.max(0, Math.min(1, (cursor - index) / 3));
    return 0.22 + fill * 0.78;
  });
  return <motion.span aria-hidden="true" style={{ opacity }}>{word}</motion.span>;
}

export function ScrollFillText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'end 0.45'] });
  const words = text.trim().split(/\s+/);
  return <p ref={ref} className="scroll-fill-text">
    <span className="sr-only">{text}</span>
    {reduced ? <span aria-hidden="true">{text}</span> : words.map((word, index) =>
      <span key={index}><FillWord word={word} index={index} total={words.length} progress={scrollYProgress}/>{index < words.length - 1 ? ' ' : ''}</span>
    )}
  </p>;
}
