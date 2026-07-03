import AnimationController from '../../lib/animations.js';

export default function initProcess() {
  const section = document.querySelector('.process');
  if (!section) return;

  const lineFills = section.querySelectorAll('.process__line-fill');
  if (lineFills.length) {
    AnimationController.lineDraw(lineFills);
  }

  AnimationController.sectionReveal(section);
  AnimationController.staggerReveal(section);
  AnimationController.refresh();
}
