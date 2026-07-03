import './styles/global.css';

import AnimationController from './lib/animations.js';
import { initLenis, initSmoothAnchors, refreshScrollTrigger } from './lib/bootstrap.js';
import { prefersReducedMotion } from './lib/utils.js';

import initHeader from './modules/header/header.js';
import initHero from './modules/hero/hero.js';
import initAbout from './modules/about/about.js';
import initServices from './modules/services/services.js';
import initProjects from './modules/projects/projects.js';
import initWhyChoose from './modules/why-choose/why-choose.js';
import initStats from './modules/stats/stats.js';
import initProcess from './modules/process/process.js';
import initTestimonials from './modules/testimonials/testimonials.js';
import initPartners from './modules/partners/partners.js';
import initCta from './modules/cta/cta.js';
import initMap from './modules/map/map.js';
import initContact from './modules/contact/contact.js';
import initFooter from './modules/footer/footer.js';
import initWhatsApp from './modules/whatsapp/whatsapp.js';

import './modules/header/header.css';
import './modules/hero/hero.css';
import './modules/about/about.css';
import './modules/services/services.css';
import './modules/projects/projects.css';
import './modules/why-choose/why-choose.css';
import './modules/stats/stats.css';
import './modules/process/process.css';
import './modules/testimonials/testimonials.css';
import './modules/partners/partners.css';
import './modules/cta/cta.css';
import './modules/map/map.css';
import './modules/contact/contact.css';
import './modules/footer/footer.css';
import './modules/whatsapp/whatsapp.css';

document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  initHeader();
  const hero = initHero();
  initAbout();
  initServices();
  initProjects();
  initWhyChoose();
  initStats();
  initProcess();
  initTestimonials();
  initPartners();
  initCta();
  initMap();
  initContact();
  initWhatsApp();
  initFooter();

  refreshScrollTrigger();
  initSmoothAnchors();
});
