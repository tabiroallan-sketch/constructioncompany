import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from '../../lib/animations.js';

export default function initMap() {
  const section = document.querySelector('.map-section');
  if (!section) return;

  const container = section.querySelector('.map-section__container');

  if (container) {
    gsap.fromTo(container,
      { opacity: 0, y: 40, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  }

  AnimationController.refresh();
}
