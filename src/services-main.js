import './services.css';

import AnimationController from './lib/animations.js';
import { initLenis, initSmoothAnchors, refreshScrollTrigger } from './lib/bootstrap.js';

import initHeader from './modules/header/header.js';
import initFooter from './modules/footer/footer.js';
import initServicesPage from './modules/services-page/services-page.js';
import initWhatsApp from './modules/whatsapp/whatsapp.js';

import './modules/header/header.css';
import './modules/services-page/services-page.css';
import './modules/footer/footer.css';
import './modules/whatsapp/whatsapp.css';

document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  initHeader();
  initServicesPage();
  initWhatsApp();
  initFooter();

  refreshScrollTrigger();
  initSmoothAnchors();
});
