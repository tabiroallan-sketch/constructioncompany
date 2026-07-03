import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from '../../lib/animations.js';
import { prefersReducedMotion } from '../../lib/utils.js';
import projects, { categories } from './projects-data.js';

export default function initProjectsPage() {
  const section = document.querySelector('.projects-grid');
  if (!section) return;

  const heroSection = document.querySelector('.hero--projects');
  const reducedMotion = prefersReducedMotion();

  const filterContainer = section.querySelector('.projects-filter__inner');
  const gridContainer = section.querySelector('.projects-grid__list');
  const emptyState = document.getElementById('projects-empty');
  const overlay = document.getElementById('project-detail');

  let activeFilter = 'all';
  let currentProjectId = null;
  let imageCompare = null;
  let lightbox = null;

  // ─── Image Helper ───────────────────────────────────
  function setImage(el, src) {
    if (!src) return;
    el.style.backgroundImage = `url(${src})`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
    el.style.backgroundRepeat = 'no-repeat';
    el.setAttribute('data-gradient', '');
  }

  // ─── Render Filters ────────────────────────────────
  function renderFilters() {
    filterContainer.innerHTML = '';
    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.className = `projects-filter__btn${cat.id === activeFilter ? ' projects-filter__btn--active' : ''}`;
      btn.textContent = cat.label;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', cat.id === activeFilter ? 'true' : 'false');
      btn.dataset.category = cat.id;
      btn.addEventListener('click', () => setFilter(cat.id));
      filterContainer.appendChild(btn);
    });
  }

  // ─── Render Cards ──────────────────────────────────
  function renderCards(filterId) {
    const filtered = filterId === 'all' ? projects : projects.filter((p) => p.category === filterId);
    gridContainer.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.style.display = 'block';
      return;
    }
    emptyState.style.display = 'none';

    filtered.forEach((project, i) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.dataset.projectId = project.id;

      card.innerHTML = `
        <div class="project-card__image">
          <div class="project-card__placeholder"></div>
          <div class="project-card__status">${project.status}</div>
        </div>
        <div class="project-card__body">
          <div class="project-card__meta">
            <span class="project-card__category">${categories.find((c) => c.id === project.category)?.label || project.category}</span>
            <span class="project-card__year">${project.year}</span>
          </div>
          <h3 class="project-card__title">${project.title}</h3>
          <p class="project-card__location">${project.location}</p>
          <p class="project-card__tagline">${project.tagline}</p>
          <button class="project-card__cta">View Project <span aria-hidden="true">&rarr;</span></button>
        </div>
      `;

      const placeholder = card.querySelector('.project-card__placeholder');
      setImage(placeholder, project.images[0]);

      card.querySelector('.project-card__cta').addEventListener('click', () => openDetail(project.id));

      gridContainer.appendChild(card);
    });

    animateCards();
    observePlaceholders();
  }

  // ─── Animate Cards with Stagger ────────────────────
  function animateCards() {
    if (reducedMotion) return;
    const cards = gridContainer.querySelectorAll('.project-card');

    gsap.fromTo(cards,
      { y: 50, opacity: 0, scale: 0.97 },
      {
        y: 0, opacity: 1, scale: 1,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridContainer,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  }

  // ─── Set Filter ────────────────────────────────────
  function setFilter(filterId) {
    if (filterId === activeFilter) return;
    activeFilter = filterId;

    filterContainer.querySelectorAll('.projects-filter__btn').forEach((btn) => {
      const isActive = btn.dataset.category === filterId;
      btn.classList.toggle('projects-filter__btn--active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const cards = gridContainer.querySelectorAll('.project-card');
    if (!reducedMotion && cards.length) {
      gsap.to(cards, {
        y: -20, opacity: 0, scale: 0.95, duration: 0.25, stagger: 0.02, ease: 'power2.in',
        onComplete: () => {
          renderCards(filterId);
          window.scrollTo({ top: section.offsetTop - 100, behavior: 'smooth' });
        },
      });
    } else {
      renderCards(filterId);
    }

    const url = new URL(window.location);
    if (filterId !== 'all') url.searchParams.set('category', filterId);
    else url.searchParams.delete('category');
    window.history.replaceState({}, '', url);
  }

  // ─── Open Detail Modal ─────────────────────────────
  async function openDetail(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    currentProjectId = projectId;

    const [{ default: ImageCompare }, { default: Lightbox }] = await Promise.all([
      import('../../lib/image-compare.js'),
      import('../../lib/lightbox.js'),
    ]);
    lightbox = lightbox || new Lightbox();

    document.getElementById('detail-category').textContent = categories.find((c) => c.id === project.category)?.label || '';
    document.getElementById('detail-title').textContent = project.title;
    document.getElementById('detail-tagline').textContent = project.tagline;
    document.getElementById('detail-description').textContent = project.description;
    document.getElementById('detail-challenge').textContent = project.challenge;
    document.getElementById('detail-result').textContent = project.result;

    const heroEl = document.getElementById('detail-hero');
    setImage(heroEl, project.images[0]);

    const meta = document.getElementById('detail-meta');
    meta.innerHTML = `
      <div class="project-detail__meta-item"><span class="project-detail__meta-label">Location</span><span>${project.location}</span></div>
      <div class="project-detail__meta-item"><span class="project-detail__meta-label">Year</span><span>${project.year}</span></div>
      <div class="project-detail__meta-item"><span class="project-detail__meta-label">Status</span><span>${project.status}</span></div>
      <div class="project-detail__meta-item"><span class="project-detail__meta-label">Category</span><span>${categories.find((c) => c.id === project.category)?.label || ''}</span></div>
    `;

    const features = document.getElementById('detail-features');
    features.innerHTML = '<h3>Key Highlights</h3><div class="project-detail__features-list"></div>';
    const featuresList = features.querySelector('.project-detail__features-list');
    project.features.forEach((f) => {
      const item = document.createElement('div');
      item.className = 'project-detail__feature-item';
      item.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${f}</span>`;
      featuresList.appendChild(item);
    });

    const compareContainer = document.getElementById('detail-compare-container');
    compareContainer.innerHTML = '';
    if (project.beforeAfter) {
      imageCompare = new ImageCompare(compareContainer, project.beforeAfter.before, project.beforeAfter.after);
    }

    const galleryGrid = document.getElementById('detail-gallery-grid');
    galleryGrid.innerHTML = '';
    project.images.forEach((imgId, i) => {
      const item = document.createElement('button');
      item.className = 'gallery-item';
      item.setAttribute('aria-label', `View image ${i + 1}`);
      const placeholder = document.createElement('div');
      placeholder.className = 'gallery-item__image';
      setImage(placeholder, imgId);
      item.appendChild(placeholder);
      item.addEventListener('click', () => lightbox.open(project.images, i));
      galleryGrid.appendChild(item);
    });

    overlay.classList.add('project-detail-overlay--open');
    document.body.style.overflow = 'hidden';

    gsap.fromTo(overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, ease: 'power2.out' }
    );

    const detail = overlay.querySelector('.project-detail');
    gsap.fromTo(detail,
      { scale: 0.95, y: 40, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }
    );

    window.history.replaceState({}, '', `?project=${project.id}`);
  }

  // ─── Close Detail Modal ────────────────────────────
  function closeDetail() {
    if (!overlay.classList.contains('project-detail-overlay--open')) return;

    if (imageCompare) {
      imageCompare.destroy();
      imageCompare = null;
    }

    gsap.to(overlay.querySelector('.project-detail'), {
      scale: 0.95, y: 40, opacity: 0, duration: 0.3, ease: 'power2.in',
    });

    gsap.to(overlay, {
      opacity: 0, duration: 0.3, delay: 0.1, ease: 'power2.in',
      onComplete: () => {
        overlay.classList.remove('project-detail-overlay--open');
        document.body.style.overflow = '';
      },
    });

    currentProjectId = null;
    const url = new URL(window.location);
    url.searchParams.delete('project');
    window.history.replaceState({}, '', url);
  }

  // ─── Lazy Loading Placeholders ─────────────────────
  function observePlaceholders() {
    const placeholders = document.querySelectorAll('.project-card__placeholder');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('project-card__placeholder--loaded');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '200px' }
    );
    placeholders.forEach((p) => observer.observe(p));
  }

  // ─── Initialize ────────────────────────────────────
  renderFilters();

  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  const projectParam = urlParams.get('project');
  activeFilter = categoryParam && categories.some((c) => c.id === categoryParam) ? categoryParam : 'all';

  renderCards(activeFilter);

  const filterBtns = filterContainer.querySelectorAll('.projects-filter__btn');
  filterBtns.forEach((btn) => {
    btn.classList.toggle('projects-filter__btn--active', btn.dataset.category === activeFilter);
    btn.setAttribute('aria-selected', btn.dataset.category === activeFilter ? 'true' : 'false');
  });

  if (projectParam && projects.some((p) => p.id === projectParam)) {
    setTimeout(() => openDetail(projectParam), 500);
  }

  // ─── Event Listeners ───────────────────────────────
  overlay.querySelector('.project-detail__close').addEventListener('click', closeDetail);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDetail();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (overlay.classList.contains('project-detail-overlay--open')) {
        closeDetail();
      }
    }
  });

  // ─── Card Hover Micro-animations ───────────────────
  document.addEventListener('mouseenter', (e) => {
    const card = e.target.closest('.project-card');
    if (!card) return;
    const img = card.querySelector('.project-card__placeholder');
    const status = card.querySelector('.project-card__status');
    if (img) gsap.to(img, { scale: 1.05, duration: 0.5, ease: 'power2.out' });
    if (status) gsap.to(status, { opacity: 1, duration: 0.3 });
  }, true);

  document.addEventListener('mouseleave', (e) => {
    const card = e.target.closest('.project-card');
    if (!card) return;
    const img = card.querySelector('.project-card__placeholder');
    const status = card.querySelector('.project-card__status');
    if (img) gsap.to(img, { scale: 1, duration: 0.5, ease: 'power2.out' });
    if (status) gsap.to(status, { opacity: 0, duration: 0.3 });
  }, true);

  // ─── Section Reveal ────────────────────────────────
  AnimationController.sectionReveal(section);
  AnimationController.refresh();

  return {
    destroy: () => {
      lightbox.destroy();
    },
  };
}
