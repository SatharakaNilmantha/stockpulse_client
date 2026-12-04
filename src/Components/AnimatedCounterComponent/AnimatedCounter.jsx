import React, { useEffect, useRef, useState } from 'react';

/**
 * AnimatedCounter
 * ---------------
 * Smoothly counts from 0 to `end` once when the element enters the viewport.
 */
export default function AnimatedCounter({
  as: Tag = 'span',
  end,
  decimals = 0,
  duration = 1600,
  prefix = '',
  suffix = '',
  separator = true,
  className = '',
  style = {},
}) {
  const [value, setValue] = useState(0);
  const elRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el || hasAnimatedRef.current) return;

    let rafId = null;

    const startCounting = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth cubic ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = end * eased;

        setValue(current);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setValue(end);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startCounting();
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [end, duration]);

  const formatted = (() => {
    const fixed = Number(value).toFixed(decimals);
    if (!separator) return fixed;
    const [intPart, decPart] = fixed.split('.');
    const withCommas = Number(intPart).toLocaleString('en-US');
    return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
  })();

  return (
    <Tag
      ref={elRef}
      className={className}
      style={{
        fontVariantNumeric: 'tabular-nums',
        ...(Tag === 'span' ? { fontSize: 'inherit', color: 'inherit', opacity: 1 } : {}),
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </Tag>
  );
}
