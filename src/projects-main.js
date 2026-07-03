import './projects.css';

import AnimationController from './lib/animations.js';
import { initLenis, initSmoothAnchors, refreshScrollTrigger } from './lib/bootstrap.js';

import initHeader from './modules/header/header.js';
import initFooter from './modules/footer/footer.js';
import initProjectsPage from './modules/projects-page/projects-page.js';
import initWhatsApp from './modules/whatsapp/whatsapp.js';

import './modules/header/header.css';
import './modules/projects-page/projects-page.css';
import './modules/footer/footer.css';
import './modules/whatsapp/whatsapp.css';

document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  initHeader();
  initProjectsPage();
  initWhatsApp();
  initFooter();

  refreshScrollTrigger();
  initSmoothAnchors();
});
