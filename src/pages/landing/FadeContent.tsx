// Adapted from React Bits Fade Content's IntersectionObserver implementation.
// https://reactbits.dev/animations/fade-content — https://github.com/DavidHDev/react-bits
// Landing-only CSS blur/fade version, with no global animation dependency.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
export default function FadeContent({ children, blur = true, duration = 1200, delay = 0, threshold = 0.15, className = '' }: {
  children: ReactNode; blur?: boolean; duration?: number; delay?: number; threshold?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      if (motion.matches || !('IntersectionObserver' in window)) { setVisible(true); return; }
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) setVisible(true);
        // Opacity/blur leave layout unchanged, so re-entry can safely replay.
        else if (!entry.isIntersecting) setVisible(false);
      }, { threshold: [0, threshold], rootMargin: '0px 0px -9% 0px' });
      observer.observe(node);
    };
    observe();
    motion.addEventListener('change', observe);
    return () => { observer?.disconnect(); motion.removeEventListener('change', observe); };
  }, [threshold]);
  return <div ref={ref} className={`ml-fade-content ${className}`} data-visible={visible} data-blur={blur} style={{ '--fade-duration': `${duration}ms`, '--fade-delay': `${delay}ms` } as CSSProperties}>{children}</div>;
}
