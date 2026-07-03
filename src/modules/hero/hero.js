import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from '../../lib/animations.js';
import { isMobile, prefersReducedMotion } from '../../lib/utils.js';

export default function initHero() {
  const section = document.querySelector('.hero');
  if (!section) return;

  const canvas = document.querySelector('.hero__canvas');
  const title = document.querySelector('.hero__title');
  const subtitle = document.querySelector('.hero__subtitle');
  const actions = document.querySelector('.hero__actions');
  const scrollIndicator = document.querySelector('.hero__scroll-indicator');
  const label = document.querySelector('.hero__label');
  const overlay = document.querySelector('.hero__overlay');

  let threeScene = null;
  const reducedMotion = prefersReducedMotion();

  // ─── Three.js Scene (dynamic import) ────────────
  if (canvas && !isMobile() && !reducedMotion) {
    import('../../lib/three-setup.js').then(({ default: ThreeScene }) => {
      threeScene = new ThreeScene(canvas);
    });
  } else if (canvas) {
    canvas.style.display = 'none';
  }

  // ─── GSAP Master Timeline ────────────────────────
  const masterTL = gsap.timeline({
    defaults: { ease: 'power3.out' },
    delay: 0.3,
  });

  if (!reducedMotion) {
    // Label stagger
    if (label) {
      masterTL.fromTo(label,
        { y: 20, opacity: 0, filter: 'blur(4px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6 }
      );
    }

    // Title character split + stagger (dynamic import)
    if (title) {
      import('../../lib/split-text.js').then(({ default: SplitText }) => {
        const split = new SplitText(title, { type: 'chars' });
        const chars = title.querySelectorAll('.split-char');

        masterTL.fromTo(chars,
          { y: 80, opacity: 0, rotateX: -30, filter: 'blur(6px)' },
          { y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.035, ease: 'power4.out' },
          '-=0.3'
        );
      });
    }

    // Subtitle fade-in
    if (subtitle) {
      masterTL.fromTo(subtitle,
        { y: 25, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7 },
        '-=0.3'
      );
    }

    // Buttons staggered
    if (actions) {
      const btns = actions.querySelectorAll('.btn');
      masterTL.fromTo(btns,
        { y: 20, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.12,
          ease: 'back.out(1.4)',
        },
        '-=0.2'
      );
    }
  } else {
    gsap.set([label, title, subtitle, actions], { opacity: 1 });
  }

  // ─── Button micro-interactions ───────────────────
  const btns = section.querySelectorAll('.btn');
  btns.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, {
        scale: 1.04,
        duration: 0.3,
        ease: 'power2.out',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.out',
      });
    });
  });

  // ─── Scroll-driven Parallax ──────────────────────
  if (!reducedMotion) {
    // Content parallax on scroll
    const content = section.querySelector('.hero__content');
    if (content) {
      gsap.to(content, {
        y: 80,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
    }

    // Overlay opacity transition
    if (overlay) {
      gsap.to(overlay, {
        opacity: 0.6,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
    }

    // Scroll indicator
    if (scrollIndicator) {
      gsap.to(scrollIndicator, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.in',
        scrollTrigger: {
          trigger: section,
          start: 'top -60%',
          end: 'top -80%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  // ─── Mouse Parallax ──────────────────────────────
  AnimationController.mouseParallax(section);

  // ─── Refresh ScrollTrigger ───────────────────────
  AnimationController.refresh();

  return {
    destroy: () => {
      if (threeScene) {
        threeScene.destroy();
      }
      masterTL.kill();
    },
  };
}
