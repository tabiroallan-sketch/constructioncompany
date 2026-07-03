import AnimationController from '../../lib/animations.js';

export default function initFooter() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  const currentYear = new Date().getFullYear();
  const copyrightEl = footer.querySelector('.footer__copyright');
  if (copyrightEl) {
    copyrightEl.textContent = `© ${currentYear} Abstract Construction Ltd. All rights reserved.`;
  }

  AnimationController.magneticBtn(footer.querySelectorAll('.footer__social-link'));
}
