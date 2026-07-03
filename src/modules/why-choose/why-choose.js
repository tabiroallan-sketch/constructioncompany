import AnimationController from '../../lib/animations.js';

export default function initWhyChoose() {
  const section = document.querySelector('.why-choose');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);
  AnimationController.parallax(section);
  AnimationController.mouseParallax(section);

  const items = section.querySelectorAll('.why-choose__item');
  AnimationController.tiltCard(items);

  AnimationController.refresh();
}
