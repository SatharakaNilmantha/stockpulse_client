import { useEffect } from 'react';

/**
 * useScrollReveal
 * ----------------
 * Observes all [data-reveal] and .scroll-animation elements.
 * Runs animation strictly ONCE per page load/refresh (never resets when scrolling up),
 * exactly as requested: "onaly onetime animation when scrolling no need agagin and agin only refreshhingand when scrll down wy"
 */
export function useScrollReveal() {
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const elements = document.querySelectorAll('[data-reveal], .scroll-animation');

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              entry.target.classList.add('scroll-up');
              // Unobserve immediately so animation only fires ONCE per session
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      elements.forEach((el) => {
        observer.observe(el);
      });

      return () => {
        observer.disconnect();
      };
    }, 80);

    return () => clearTimeout(timeoutId);
  }, []);
}
