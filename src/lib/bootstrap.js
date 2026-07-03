import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from './animations.js';
import { isMobile, prefersReducedMotion } from './utils.js';

AnimationController.init();

let lenisInstance = null;

export function initLenis() {
  const reducedMotion = prefersReducedMotion();
  if (reducedMotion) return null;

  return import('lenis').then(({ default: Lenis }) => {
    lenisInstance = new Lenis({
      duration: isMobile() ? 0.5 : 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: !isMobile(),
      touchMultiplier: 2,
    });

    lenisInstance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return lenisInstance;
  });
}

export function getLenis() {
  return lenisInstance;
}

export function initSmoothAnchors() {
  const reducedMotion = prefersReducedMotion();

  document.querySelectorAll('a[href^="/"], a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href) return;

      const isHash = href.startsWith('#') || href.startsWith('/#');
      if (!isHash) return;

      const hash = href.includes('#') ? '#' + href.split('#')[1] : href;
      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      if (!reducedMotion && lenisInstance) {
        lenisInstance.scrollTo(target, {
          offset: -80,
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

export function refreshScrollTrigger() {
  ScrollTrigger.refresh();
}

export function destroyLenis() {
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}
