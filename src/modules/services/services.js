import AnimationController from '../../lib/animations.js';

export default function initServices() {
  const section = document.querySelector('.services');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);

  const cards = section.querySelectorAll('.services__card');
  AnimationController.tiltCard(cards);

  AnimationController.refresh();
}
