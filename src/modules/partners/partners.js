import AnimationController from '../../lib/animations.js';

export default function initPartners() {
  const section = document.querySelector('.partners');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);
  AnimationController.refresh();
}
