import './about.css';

import { initLenis, initSmoothAnchors, refreshScrollTrigger } from './lib/bootstrap.js';

import initHeader from './modules/header/header.js';
import initFooter from './modules/footer/footer.js';
import initAboutPage from './modules/about-page/about-page.js';
import initWhatsApp from './modules/whatsapp/whatsapp.js';

import './modules/header/header.css';
import './modules/about-page/about-page.css';
import './modules/footer/footer.css';
import './modules/whatsapp/whatsapp.css';

document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  initHeader();
  initAboutPage();
  initWhatsApp();
  initFooter();

  refreshScrollTrigger();
  initSmoothAnchors();
});
