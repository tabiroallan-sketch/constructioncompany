import AnimationController from '../../lib/animations.js';

export default function initCta() {
  const section = document.querySelector('.cta');
  if (!section) return;

  AnimationController.sectionReveal(section);

  const btns = section.querySelectorAll('.btn');
  AnimationController.magneticBtn(btns);

  AnimationController.refresh();
}
