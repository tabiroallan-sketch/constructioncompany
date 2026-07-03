import gsap from 'gsap';
import AnimationController from '../../lib/animations.js';
import { prefersReducedMotion, debounce } from '../../lib/utils.js';

const CLOUDFLARE_WORKER_URL = '/api/contact';

export default function initContactPage() {
  const reducedMotion = prefersReducedMotion();

  // ─── Form Handling ────────────────────────────────
  const form = document.getElementById('contact-form-el');
  const successMsg = document.getElementById('cf-success');
  const errorBanner = document.getElementById('cf-error-banner');
  const submitBtn = document.getElementById('cf-submit');

  const clientTime = document.getElementById('cf-client-time');
  if (clientTime) {
    clientTime.value = String(Date.now());
  }

  if (form) {
    form.addEventListener('submit', (e) => handleSubmit(e, form, successMsg, errorBanner, submitBtn));
  }

  // ─── FAQ Accordion ────────────────────────────────
  const faqItems = document.querySelectorAll('.contact-faq__item');

  faqItems.forEach((item) => {
    const question = item.querySelector('.contact-faq__question');
    const answer = item.querySelector('.contact-faq__answer');
    const arrow = item.querySelector('.contact-faq__arrow');

    question.addEventListener('click', () => {
      const isOpen = question.getAttribute('aria-expanded') === 'true';

      // Close all
      faqItems.forEach((other) => {
        const q = other.querySelector('.contact-faq__question');
        const a = other.querySelector('.contact-faq__answer');
        const ar = other.querySelector('.contact-faq__arrow');
        if (q !== question) {
          q.setAttribute('aria-expanded', 'false');
          if (!reducedMotion) {
            gsap.to(a, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
          } else {
            a.style.height = '0';
            a.style.opacity = '0';
          }
          if (ar) {
            gsap.to(ar, { rotate: 0, duration: 0.3 });
          }
        }
      });

      // Toggle current
      question.setAttribute('aria-expanded', !isOpen);

      if (!isOpen) {
        item.classList.add('contact-faq__item--open');
        if (!reducedMotion) {
          gsap.fromTo(a,
            { height: 0, opacity: 0 },
            { height: 'auto', opacity: 1, duration: 0.4, ease: 'power2.out' }
          );
          gsap.to(arrow, { rotate: 180, duration: 0.3, ease: 'power2.out' });
        } else {
          a.style.height = 'auto';
          a.style.opacity = '1';
        }
      } else {
        item.classList.remove('contact-faq__item--open');
        if (!reducedMotion) {
          gsap.to(a, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
          gsap.to(arrow, { rotate: 0, duration: 0.3 });
        } else {
          a.style.height = '0';
          a.style.opacity = '0';
        }
      }
    });
  });

  // ─── Map Overlay Fade ─────────────────────────────
  const mapSection = document.querySelector('.contact-map');
  if (mapSection && !reducedMotion) {
    const overlay = mapSection.querySelector('.contact-map__overlay');
    if (overlay) {
      gsap.to(overlay, {
        opacity: 0,
        scrollTrigger: {
          trigger: mapSection,
          start: 'top 75%',
          end: 'top 40%',
          scrub: 0.5,
        },
      });
    }
  }

  // ─── Section Reveals ──────────────────────────────
  const infoSection = document.querySelector('.contact-info');
  const formSection = document.querySelector('.contact-form');
  const faqSection = document.querySelector('.contact-faq');

  AnimationController.sectionReveal(infoSection);
  AnimationController.sectionReveal(formSection);
  AnimationController.sectionReveal(faqSection);

  // Info cards stagger
  const infoGrid = document.getElementById('contact-info-grid');
  if (infoGrid) {
    AnimationController.staggerReveal(infoGrid);
  }

  // FAQ stagger
  const faqList = document.getElementById('faq-list');
  if (faqList) {
    AnimationController.staggerReveal(faqList);
  }

  AnimationController.mouseParallax(document.querySelector('.hero--contact'));
  AnimationController.refresh();
}

// ─── Form Submit ────────────────────────────────────
function handleSubmit(e, form, successMsg, errorBanner, submitBtn) {
  e.preventDefault();

  const inputs = form.querySelectorAll('.contact-form__input, .contact-form__textarea');
  let isValid = true;

  // Reset styles
  inputs.forEach((input) => {
    input.classList.remove('contact-form__input--error', 'contact-form__textarea--error');
    const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
    if (errorEl) errorEl.style.display = 'none';
  });
  if (errorBanner) errorBanner.style.display = 'none';

  // Validate
  inputs.forEach((input) => {
    if (input.hasAttribute('required') && !input.value.trim()) {
      input.classList.add(input.tagName === 'TEXTAREA' || input.tagName === 'SELECT' ? 'contact-form__textarea--error' : 'contact-form__input--error');
      const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
      if (errorEl) errorEl.style.display = 'block';
      isValid = false;
    }

    if (input.type === 'email' && input.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value.trim())) {
        input.classList.add('contact-form__input--error');
        const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
        if (errorEl) errorEl.style.display = 'block';
        isValid = false;
      }
    }

    if (input.tagName === 'SELECT' && input.hasAttribute('required') && !input.value) {
      input.classList.add('contact-form__textarea--error');
      const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
      if (errorEl) errorEl.style.display = 'block';
      isValid = false;
    }
  });

  if (!isValid) return;

  // Submit
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  fetch(CLOUDFLARE_WORKER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
    .then((res) => {
      if (!res.ok) throw new Error('Failed');
      form.reset();
      if (successMsg) {
        successMsg.classList.add('contact-form__success--visible');
        setTimeout(() => {
          successMsg.classList.remove('contact-form__success--visible');
        }, 6000);
      }
    })
    .catch(() => {
      if (errorBanner) {
        errorBanner.style.display = 'flex';
        setTimeout(() => { errorBanner.style.display = 'none'; }, 6000);
      }
    })
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    });
}
