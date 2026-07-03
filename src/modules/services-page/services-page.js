import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from '../../lib/animations.js';
import { isMobile, prefersReducedMotion } from '../../lib/utils.js';

export default function initServicesPage() {
  const section = document.querySelector('.services-list');
  if (!section) return;

  const heroSection = document.querySelector('.hero--services');
  const canvas = document.querySelector('.services-canvas');

  // ─── Three.js Scene ──────────────────────────────
  let threeScene = null;
  const reducedMotion = prefersReducedMotion();

  if (canvas && !isMobile() && !reducedMotion) {
    import('../../lib/services-three.js').then(({ default: ServicesThreeScene }) => {
      threeScene = new ServicesThreeScene(canvas);
    });
  } else if (canvas) {
    canvas.style.display = 'none';
  }

  // ─── Hero GSAP Timeline ─────────────────────────
  const heroTL = gsap.timeline({
    defaults: { ease: 'power3.out' },
    delay: 0.3,
  });

  if (!reducedMotion && heroSection) {
    const label = heroSection.querySelector('.hero__label');
    const title = heroSection.querySelector('.hero__title');
    const subtitle = heroSection.querySelector('.hero__subtitle');
    const actions = heroSection.querySelector('.hero__actions');

    if (label) {
      heroTL.fromTo(label,
        { y: 20, opacity: 0, filter: 'blur(4px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6 }
      );
    }

    if (title) {
      import('../../lib/split-text.js').then(({ default: SplitText }) => {
        const split = new SplitText(title, { type: 'chars' });
        const chars = title.querySelectorAll('.split-char');

        heroTL.fromTo(chars,
          { y: 60, opacity: 0, rotateX: -20, filter: 'blur(6px)' },
          { y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.03, ease: 'power4.out' },
          '-=0.3'
        );
      });
    }

    if (subtitle) {
      heroTL.fromTo(subtitle,
        { y: 25, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7 },
        '-=0.3'
      );
    }

    if (actions) {
      const btns = actions.querySelectorAll('.btn');
      heroTL.fromTo(btns,
        { y: 20, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(1.4)' },
        '-=0.2'
      );
    }
  }

  // ─── Section Reveal Animation ────────────────────
  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);

  // ─── Tilt Card on Service Cards ──────────────────
  const cards = section.querySelectorAll('.service-card');
  AnimationController.tiltCard(cards);

  // ─── Card Hover Micro-interactions ───────────────
  cards.forEach((card) => {
    const icon = card.querySelector('.service-card__icon');
    const cta = card.querySelector('.service-card__cta');

    card.addEventListener('mouseenter', () => {
      if (icon) {
        gsap.to(icon, {
          rotate: -5,
          scale: 1.1,
          duration: 0.3,
          ease: 'power2.out',
        });
      }
    });

    card.addEventListener('mouseleave', () => {
      if (icon) {
        gsap.to(icon, {
          rotate: 0,
          scale: 1,
          duration: 0.4,
          ease: 'power3.out',
        });
      }
    });

    if (cta) {
      const arrow = cta.querySelector('[aria-hidden="true"]');
      cta.addEventListener('mouseenter', () => {
        if (arrow) {
          gsap.to(arrow, { x: 4, duration: 0.3, ease: 'power2.out' });
        }
      });
      cta.addEventListener('mouseleave', () => {
        if (arrow) {
          gsap.to(arrow, { x: 0, duration: 0.3, ease: 'power2.out' });
        }
      });
    }
  });

  // ─── Hero Parallax on Scroll ─────────────────────
  if (!reducedMotion && heroSection) {
    const content = heroSection.querySelector('.hero__content');
    if (content) {
      gsap.to(content, {
        y: 60,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
    }

    const scrollIndicator = heroSection.querySelector('.hero__scroll-indicator');
    if (scrollIndicator) {
      gsap.to(scrollIndicator, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.in',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top -60%',
          end: 'top -80%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  }

  // ─── Button Micro-interactions ───────────────────
  const btns = document.querySelectorAll('.btn');
  btns.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, { scale: 1.04, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { scale: 1, duration: 0.3, ease: 'power2.out' });
    });
  });

  AnimationController.mouseParallax(heroSection);
  AnimationController.refresh();

  return {
    destroy: () => {
      if (threeScene) {
        threeScene.destroy();
      }
      heroTL.kill();
    },
  };
}
