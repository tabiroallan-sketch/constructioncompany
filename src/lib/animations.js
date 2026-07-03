import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './utils.js';

gsap.registerPlugin(ScrollTrigger);

export default class AnimationController {
  static init() {
    this.reducedMotion = prefersReducedMotion();

    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    ScrollTrigger.normalizeScroll(true);
  }

  // ─── HERO ────────────────────────────────────────
  static heroReveal(heading, subtitle, cta) {
    if (this.reducedMotion) return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (heading) {
      const chars = heading.querySelectorAll('.split-char');
      if (chars.length) {
        tl.fromTo(chars,
          { y: 80, opacity: 0, rotateX: -20, filter: 'blur(8px)' },
          { y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.04, ease: 'power4.out' }
        );
      } else {
        tl.fromTo(heading,
          { y: 60, opacity: 0, filter: 'blur(8px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1 }
        );
      }
    }

    if (subtitle) {
      tl.fromTo(subtitle,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8 },
        '-=0.4'
      );
    }

    if (cta) {
      tl.fromTo(cta,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6 },
        '-=0.2'
      );
    }

    return tl;
  }

  // ─── SECTION REVEAL ──────────────────────────────
  static sectionReveal(container, options = {}) {
    if (this.reducedMotion) return;

    const targets = container.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    targets.forEach((el) => {
      const delay = parseFloat(el.dataset.revealDelay) || 0;
      const duration = parseFloat(el.dataset.revealDuration) || 0.9;
      const distance = parseFloat(el.dataset.revealDistance) || 50;
      const origin = el.dataset.revealOrigin || 'bottom';
      const useBlur = el.dataset.revealBlur === 'true';

      const vars = {
        y: origin === 'bottom' ? distance : origin === 'top' ? -distance : 0,
        x: origin === 'left' ? distance : origin === 'right' ? -distance : 0,
        opacity: 0,
      };

      if (useBlur) vars.filter = 'blur(8px)';

      gsap.fromTo(el,
        vars,
        {
          y: 0, x: 0, opacity: 1,
          filter: 'blur(0px)',
          duration,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }

  // ─── STAGGER REVEAL ──────────────────────────────
  static staggerReveal(container, options = {}) {
    if (this.reducedMotion) return;

    const targets = container.querySelectorAll('[data-stagger]');
    if (!targets.length) return;

    const staggerDelay = parseFloat(container.dataset.staggerDelay) || 0.08;

    gsap.fromTo(targets,
      { y: 40, opacity: 0, scale: 0.97 },
      {
        y: 0, opacity: 1, scale: 1,
        duration: 0.8,
        stagger: staggerDelay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  }

  // ─── COUNTER ─────────────────────────────────────
  static counter(targets) {
    if (this.reducedMotion) return;

    targets.forEach((el) => {
      const targetValue = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = parseFloat(el.dataset.duration) || 2;

      const obj = { val: 0 };

      gsap.to(obj, {
        val: targetValue,
        duration,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        onUpdate: () => {
          el.textContent = Math.round(obj.val) + suffix;
        },
      });
    });
  }

  // ─── LINE DRAW ────────────────────────────────────
  static lineDraw(paths) {
    if (this.reducedMotion) return;

    paths.forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.5,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: path.closest('[data-line-draw]') || path.parentElement,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });
  }

  // ─── PARALLAX ─────────────────────────────────────
  static parallax(container, options = {}) {
    if (this.reducedMotion) return;

    const targets = container.querySelectorAll('[data-parallax]');
    if (!targets.length) return;

    targets.forEach((el) => {
      const speed = parseFloat(el.dataset.parallaxSpeed) || 0.15;

      gsap.to(el, {
        y: `${-speed * 100}%`,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  }

  // ─── CLIP REVEAL ──────────────────────────────────
  static clipReveal(targets) {
    if (this.reducedMotion) return;

    targets.forEach((el) => {
      gsap.fromTo(el,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.2,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }

  // ─── SCALE IN ─────────────────────────────────────
  static scaleIn(targets) {
    if (this.reducedMotion) return;

    targets.forEach((el) => {
      gsap.fromTo(el,
        { scale: 0.9, opacity: 0 },
        {
          scale: 1, opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }

  // ─── TILT CARD (3D hover) ────────────────────────
  static tiltCard(targets) {
    targets.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(card, {
          rotationY: x * 12,
          rotationX: -y * 12,
          transformPerspective: 1200,
          duration: 0.4,
          ease: 'power2.out',
        });

        const shine = card.querySelector('[data-tilt-shine]');
        if (shine) {
          gsap.to(shine, {
            backgroundPosition: `${(x * 2 + 0.5) * 100}% ${(y * 2 + 0.5) * 100}%`,
            opacity: 1,
            duration: 0.3,
          });
        }
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.6,
          ease: 'power3.out',
        });

        const shine = card.querySelector('[data-tilt-shine]');
        if (shine) {
          gsap.to(shine, { opacity: 0, duration: 0.3 });
        }
      });
    });
  }

  // ─── MAGNETIC BUTTON ──────────────────────────────
  static magneticBtn(targets) {
    targets.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(btn, {
          x: x * 20,
          y: y * 12,
          duration: 0.3,
          ease: 'power2.out',
        });
      });

      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
          x: 0, y: 0,
          duration: 0.5,
          ease: 'power3.out',
        });
      });
    });
  }

  // ─── BLUR REVEAL (lens blur in) ──────────────────
  static blurReveal(targets) {
    if (this.reducedMotion) return;

    targets.forEach((el) => {
      gsap.fromTo(el,
        { filter: 'blur(16px)', opacity: 0 },
        {
          filter: 'blur(0px)', opacity: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  }

  // ─── MOUSE PARALLAX ───────────────────────────────
  static mouseParallax(container) {
    const targets = container.querySelectorAll('[data-mouse-parallax]');
    if (!targets.length) return;

    const strengths = [];
    targets.forEach((el) => {
      strengths.push(parseFloat(el.dataset.mouseParallaxSpeed) || 0.04);
    });

    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      targets.forEach((el, i) => {
        const s = strengths[i] || 0.04;
        gsap.to(el, {
          x: x * 30 * s * 10,
          y: y * 30 * s * 10,
          duration: 0.6,
          ease: 'power2.out',
        });
      });
    });

    container.addEventListener('mouseleave', () => {
      targets.forEach((el) => {
        gsap.to(el, {
          x: 0, y: 0,
          duration: 0.8,
          ease: 'power3.out',
        });
      });
    });
  }

  // ─── FLOATING ELEMENTS ────────────────────────────
  static floatElements(targets) {
    if (this.reducedMotion) return;

    targets.forEach((el) => {
      const speed = parseFloat(el.dataset.floatSpeed) || 2;
      const distance = parseFloat(el.dataset.floatDistance) || 10;

      gsap.to(el, {
        y: distance,
        duration: speed,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });
  }

  // ─── SECTION PROGRESS BAR ─────────────────────────
  static scrollProgress(target) {
    if (this.reducedMotion) return;

    gsap.to(target, {
      scaleX: 1,
      duration: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: target.parentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // ─── MARQUEE ──────────────────────────────────────
  static marqueeScroll(container, speed = 0.05) {
    if (this.reducedMotion) return;

    const items = container.querySelectorAll('[data-marquee-item]');
    if (!items.length) return;

    gsap.to(container, {
      xPercent: -50,
      ease: 'none',
      repeat: -1,
      duration: 30 / speed,
    });
  }

  // ─── RESET ────────────────────────────────────────
  static refresh() {
    ScrollTrigger.refresh();
  }

  static kill() {
    ScrollTrigger.getAll().forEach((st) => st.kill());
  }
}
