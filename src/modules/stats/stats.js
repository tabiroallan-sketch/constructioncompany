import AnimationController from '../../lib/animations.js';

export default function initStats() {
  const section = document.querySelector('.stats');
  if (!section) return;

  const counters = section.querySelectorAll('[data-target]');
  if (counters.length) {
    AnimationController.counter(counters);
  }

  AnimationController.staggerReveal(section);
  AnimationController.refresh();
}
