import './contact.css';

import { initLenis, initSmoothAnchors, refreshScrollTrigger } from './lib/bootstrap.js';

import initHeader from './modules/header/header.js';
import initFooter from './modules/footer/footer.js';
import initContactPage from './modules/contact-page/contact-page.js';
import initWhatsApp from './modules/whatsapp/whatsapp.js';

import './modules/header/header.css';
import './modules/contact-page/contact-page.css';
import './modules/footer/footer.css';
import './modules/whatsapp/whatsapp.css';

document.addEventListener('DOMContentLoaded', () => {
  initLenis();

  initHeader();
  initContactPage();
  initWhatsApp();
  initFooter();

  refreshScrollTrigger();
  initSmoothAnchors();
});
