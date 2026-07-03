import gsap from 'gsap';
import { prefersReducedMotion } from '../../lib/utils.js';

const PHONE = '254722441459';
const MESSAGE = 'Hello Abstract Construction Ltd. I would like to request a quotation for my construction project.';
const WA_URL = `https://wa.me/${PHONE}?text=${encodeURIComponent(MESSAGE)}`;

let instance = null;

export default function initWhatsApp() {
  if (instance) return instance;
  if (document.querySelector('.whatsapp-float')) return instance;

  const reducedMotion = prefersReducedMotion();

  const btn = document.createElement('a');
  btn.href = WA_URL;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';
  btn.className = 'whatsapp-float';
  btn.setAttribute('aria-label', 'Chat on WhatsApp');

  btn.innerHTML = `
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M4 44 L8 32 C4 24 4 16 8 10 C14 4 24 2 34 6 C44 10 46 20 44 28 C40 36 32 42 24 42 L16 40 Z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
      <line x1="16" y1="18" x2="32" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="16" y1="24" x2="28" y2="24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="16" y1="30" x2="24" y2="30" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;

  document.body.appendChild(btn);

  const pulse = (el) => {
    gsap.to(el, {
      boxShadow: '0 0 0 16px rgba(91, 110, 122, 0)',
      duration: 2,
      repeat: -1,
      ease: 'power1.inOut',
    });
  };

  if (!reducedMotion) {
    gsap.set(btn, { scale: 0, opacity: 0 });
    gsap.to(btn, {
      scale: 1,
      opacity: 1,
      duration: 0.5,
      delay: 1.5,
      ease: 'back.out(2)',
      onComplete: () => pulse(btn),
    });

    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, {
        scale: 1.12,
        background: 'var(--color-dark-olive)',
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        scale: 1,
        background: 'var(--color-steel-blue)',
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  } else {
    btn.style.opacity = '1';
    btn.style.transform = 'scale(1)';
  }

  instance = { destroy: () => { btn.remove(); instance = null; } };
  return instance;
}
