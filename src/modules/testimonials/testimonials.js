import AnimationController from '../../lib/animations.js';

export default function initTestimonials() {
  const section = document.querySelector('.testimonials');
  if (!section) return;

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);

  const cards = section.querySelectorAll('.testimonials__card');
  AnimationController.tiltCard(cards);

  AnimationController.refresh();
}
