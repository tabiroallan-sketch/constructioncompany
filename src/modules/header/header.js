import { debounce } from '../../lib/utils.js';
import { createIcons, Menu, X, ChevronRight } from 'lucide';

export default function initHeader() {
  const header = document.querySelector('.header');
  const menuToggle = document.querySelector('.header__menu-toggle');
  const nav = document.querySelector('.header__nav');
  const navLinks = document.querySelectorAll('.header__nav-link');
  const navClose = document.querySelector('.header__nav-close');

  if (!header) return;

  try {
    createIcons({
      icons: { Menu, X, ChevronRight },
      attrs: { 'aria-hidden': 'true' },
    });
  } catch (_) {}

  let lastScroll = 0;

  const handleScroll = debounce(() => {
    const currentScroll = window.scrollY;
    const heroSection = document.querySelector('.hero') || document.querySelector('[data-hero]');
    const heroBottom = heroSection ? heroSection.offsetTop + heroSection.offsetHeight : 0;
    const isDarkBg = window.scrollY < heroBottom - 100;

    if (currentScroll > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }

    if (isDarkBg && currentScroll < heroBottom) {
      header.classList.add('header--dark');
    } else {
      header.classList.remove('header--dark');
    }

    lastScroll = currentScroll;
  }, 10);

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  function openMenu() {
    nav.classList.add('header__nav--open');
    document.body.style.overflow = 'hidden';
    menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    nav.classList.remove('header__nav--open');
    document.body.style.overflow = '';
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('header__nav--open');
      if (isOpen) closeMenu();
      else openMenu();
    });
  }

  if (navClose) {
    navClose.addEventListener('click', closeMenu);
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  return {
    destroy: () => {
      window.removeEventListener('scroll', handleScroll);
    },
  };
}
