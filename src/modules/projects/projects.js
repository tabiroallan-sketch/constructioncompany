import AnimationController from '../../lib/animations.js';

export default function initProjects() {
  const section = document.querySelector('.projects');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);
  AnimationController.parallax(section);
  AnimationController.scaleIn(section.querySelectorAll('[data-scale-in]'));

  const cards = section.querySelectorAll('.projects__card');
  AnimationController.tiltCard(cards);

  AnimationController.refresh();
}
