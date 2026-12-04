import { useEffect } from 'react';

/**
 * useScrollReveal
 * ----------------
 * Observes all [data-reveal] and .scroll-animation elements.
 * Runs entrance animations strictly ONCE per page load/refresh
 * and releases transform locks after completion so hover effects stay crisp.
 */
export function useScrollReveal() {
  useEffect(() => {
    let observer = null;
    const timers = [];

    const markRevealed = (el) => {
      if (el.classList.contains('revealed')) return;
      el.classList.add('revealed');
    };

    const revealElement = (el) => {
      if (el.classList.contains('in')) return;
      el.classList.add('in', 'scroll-up');

      const delayAttr = parseFloat(el.style.getPropertyValue('--d') || '0') || 0;
      const fallbackMs = Math.max(0, delayAttr) * 100 + 1000;

      const onAnimationEnd = (event) => {
        if (event.target !== el) return;
        markRevealed(el);
        el.removeEventListener('animationend', onAnimationEnd);
      };

      el.addEventListener('animationend', onAnimationEnd);
      const fallbackId = setTimeout(() => {
        el.removeEventListener('animationend', onAnimationEnd);
        markRevealed(el);
      }, fallbackMs);
      timers.push(fallbackId);
    };

    const startId = setTimeout(() => {
      const elements = document.querySelectorAll('[data-reveal], .scroll-animation');
      if (!elements.length) return;

      if (typeof IntersectionObserver === 'undefined') {
        elements.forEach((el) => {
          el.classList.add('in', 'scroll-up', 'revealed');
        });
        return;
      }

      observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -24px 0px',
        }
      );

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Immediately reveal elements already within the initial viewport
        if (rect.top < window.innerHeight - 24 && rect.bottom > 0) {
          revealElement(el);
        } else {
          observer.observe(el);
        }
      });
    }, 60);

    return () => {
      clearTimeout(startId);
      timers.forEach((id) => clearTimeout(id));
      if (observer) {
        observer.disconnect();
      }
    };
  }, []);
}
