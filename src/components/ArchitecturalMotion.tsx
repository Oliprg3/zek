import {useRef} from 'react';
import type {MouseEvent, ReactNode} from 'react';
import {motion, useMotionValue, useReducedMotion, useSpring} from 'motion/react';

export const ARCH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MaskedLineRevealProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delayOffset?: number;
  inView?: boolean;
}

export function MaskedLineReveal({
  lines,
  className = '',
  lineClassName = '',
  delayOffset = 0,
  inView = false,
}: MaskedLineRevealProps) {
  const shouldReduce = useReducedMotion();

  return (
    <span className={`block ${className}`}>
      {lines.map((line, idx) => (
        <span key={`${line}-${idx}`} className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
          <motion.span
            className={`block ${lineClassName}`}
            initial={shouldReduce ? {opacity: 1, y: 0} : {y: '108%', opacity: 0.01}}
            {...(inView
              ? {
                  whileInView: {y: '0%', opacity: 1},
                  viewport: {once: true, amount: 0.3},
                }
              : {
                  animate: {y: '0%', opacity: 1},
                })}
            transition={{
              duration: shouldReduce ? 0 : 0.58,
              delay: shouldReduce ? 0 : delayOffset + idx * 0.075,
              ease: ARCH_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  strength?: number;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  className = '',
  type = 'button',
  strength = 0.22,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const shouldReduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, {stiffness: 280, damping: 20, mass: 0.5});
  const springY = useSpring(y, {stiffness: 280, damping: 20, mass: 0.5});

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (shouldReduce || !ref.current) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{x: springX, y: springY}}
      whileTap={shouldReduce ? undefined : {scale: 0.985}}
      className={className}
    >
      {children}
    </motion.button>
  );
}

interface SectionIndexProps {
  index: string;
  label: string;
}

export function SectionIndex({index, label}: SectionIndexProps) {
  return (
    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
      <span className="text-[#C85A17] tabular-nums">{index}.</span> {label}
    </p>
  );
}
