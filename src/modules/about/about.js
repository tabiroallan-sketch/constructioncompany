import AnimationController from '../../lib/animations.js';

export default function initAbout() {
  const section = document.querySelector('.about');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);
  AnimationController.parallax(section);

  const cards = section.querySelectorAll('.about__value');
  AnimationController.tiltCard(cards);

  AnimationController.refresh();
}
