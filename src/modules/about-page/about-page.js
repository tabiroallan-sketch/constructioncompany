import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimationController from '../../lib/animations.js';
import { prefersReducedMotion } from '../../lib/utils.js';
import { story, mission, vision, values, leadership, timeline, stats, achievements } from './about-data.js';

export default function initAboutPage() {
  const reducedMotion = prefersReducedMotion();

  // ─── Inject Story ──────────────────────────────────
  const introEl = document.getElementById('story-intro');
  const bodyEl = document.getElementById('story-body');
  if (introEl) introEl.textContent = story.intro;
  if (bodyEl) bodyEl.innerHTML = story.body;

  // ─── Story Stats ──────────────────────────────────
  const statsEl = document.getElementById('story-stats');
  if (statsEl) {
    [stats[0], stats[1], stats[2]].forEach((s) => {
      const item = document.createElement('div');
      item.className = 'about-story__stat';
      item.innerHTML = `<span class="about-story__stat-value" data-target="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</span><span class="about-story__stat-label">${s.label}</span>`;
      statsEl.appendChild(item);
    });
  }

  // ─── Mission / Vision / Values ────────────────────
  const missionTitle = document.getElementById('mvv-mission-title');
  const missionText = document.getElementById('mvv-mission-text');
  const visionTitle = document.getElementById('mvv-vision-title');
  const visionText = document.getElementById('mvv-vision-text');
  const valuesContainer = document.getElementById('mvv-values');

  if (missionTitle) missionTitle.textContent = mission.title;
  if (missionText) missionText.textContent = mission.text;
  if (visionTitle) visionTitle.textContent = vision.title;
  if (visionText) visionText.textContent = vision.text;

  if (valuesContainer) {
    values.forEach((v) => {
      const item = document.createElement('div');
      item.className = 'about-mvv__value';
      item.innerHTML = `
        <div class="about-mvv__value-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">${valueIcon(v.icon)}</svg>
        </div>
        <div>
          <h4 class="about-mvv__value-title">${v.title}</h4>
          <p class="about-mvv__value-text">${v.text}</p>
        </div>
      `;
      valuesContainer.appendChild(item);
    });
  }

  // ─── Stats Counters ────────────────────────────────
  const statsGrid = document.getElementById('stats-grid');
  if (statsGrid) {
    stats.forEach((s) => {
      const item = document.createElement('div');
      item.className = 'about-stats__item';
      item.innerHTML = `<span class="about-stats__value" data-target="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</span><span class="about-stats__label">${s.label}</span>`;
      statsGrid.appendChild(item);
    });

    const counterTargets = statsGrid.querySelectorAll('[data-target]');
    AnimationController.counter(counterTargets);
    AnimationController.staggerReveal(statsGrid);
  }

  // ─── Timeline ──────────────────────────────────────
  const timelineItems = document.getElementById('timeline-items');
  let currentTimelineIndex = 0;

  if (timelineItems) {
    timeline.forEach((t, i) => {
      const item = document.createElement('div');
      item.className = `about-timeline__item${i === 0 ? ' about-timeline__item--active' : ''}`;
      item.innerHTML = `
        <div class="about-timeline__dot" aria-hidden="true"></div>
        <div class="about-timeline__content">
          <span class="about-timeline__year">${t.year}</span>
          <h3 class="about-timeline__title">${t.title}</h3>
          <p class="about-timeline__text">${t.text}</p>
        </div>
      `;
      timelineItems.appendChild(item);
    });

    updateTimeline(0);

    document.getElementById('timeline-prev').addEventListener('click', () => {
      if (currentTimelineIndex > 0) {
        currentTimelineIndex--;
        updateTimeline(currentTimelineIndex);
      }
    });

    document.getElementById('timeline-next').addEventListener('click', () => {
      if (currentTimelineIndex < timeline.length - 1) {
        currentTimelineIndex++;
        updateTimeline(currentTimelineIndex);
      }
    });

    if (!reducedMotion) {
      gsap.fromTo(
        timelineItems.querySelectorAll('.about-timeline__item'),
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: {
            trigger: document.getElementById('timeline'),
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }
  }

  function updateTimeline(index) {
    currentTimelineIndex = index;
    const items = timelineItems.querySelectorAll('.about-timeline__item');
    const progress = document.getElementById('timeline-progress');

    items.forEach((item, i) => item.classList.toggle('about-timeline__item--active', i === index));

    const percent = (index / (timeline.length - 1)) * 100;
    if (progress) progress.style.width = `${percent}%`;

    document.getElementById('timeline-prev').style.opacity = index === 0 ? '0.3' : '1';
    document.getElementById('timeline-prev').disabled = index === 0;
    document.getElementById('timeline-next').style.opacity = index === timeline.length - 1 ? '0.3' : '1';
    document.getElementById('timeline-next').disabled = index === timeline.length - 1;

    if (!reducedMotion) {
      const active = items[index];
      if (active) {
        gsap.fromTo(active.querySelector('.about-timeline__content'),
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
        );
      }
    }
  }

  // ─── Leadership ────────────────────────────────────
  const leadershipGrid = document.getElementById('leadership-grid');
  if (leadershipGrid) {
    leadership.forEach((l) => {
      const card = document.createElement('article');
      card.className = 'about-leadership__card';
      card.setAttribute('data-stagger', '');
      card.innerHTML = `
        <div class="about-leadership__card-image">
          <img src="${l.image}" alt="${l.name}" loading="lazy" width="400" height="500" />
        </div>
        <div class="about-leadership__card-body">
          <h3 class="about-leadership__card-name">${l.name}</h3>
          <span class="about-leadership__card-role">${l.role}</span>
          <p class="about-leadership__card-bio">${l.bio}</p>
        </div>
      `;
      leadershipGrid.appendChild(card);
    });
  }

  // ─── Achievements ──────────────────────────────────
  const achievementsGrid = document.getElementById('achievements-grid');
  if (achievementsGrid) {
    achievements.forEach((a) => {
      const item = document.createElement('article');
      item.className = 'about-achievements__item';
      item.setAttribute('data-stagger', '');
      item.innerHTML = `
        <h3 class="about-achievements__title">${a.title}</h3>
        <p class="about-achievements__text">${a.text}</p>
      `;
      achievementsGrid.appendChild(item);
    });
  }

  // ─── GSAP Animations ──────────────────────────────
  const storySection = document.getElementById('story');
  const mvvSection = document.getElementById('mvv');
  const timelineSection = document.getElementById('timeline');
  const leadershipSection = document.getElementById('leadership');
  const achievementsSection = document.getElementById('achievements');

  AnimationController.sectionReveal(storySection);
  AnimationController.sectionReveal(mvvSection);
  AnimationController.sectionReveal(timelineSection);
  AnimationController.sectionReveal(leadershipSection);
  AnimationController.sectionReveal(achievementsSection);

  AnimationController.staggerReveal(leadershipGrid);
  AnimationController.staggerReveal(achievementsGrid);

  AnimationController.parallax(document.querySelector('.about-story'));
  AnimationController.mouseParallax(document.querySelector('.hero--about'));

  if (!reducedMotion) {
    // Story visual entrance
    const storyVisual = document.querySelector('.about-story__visual');
    if (storyVisual) {
      gsap.fromTo(storyVisual,
        { opacity: 0, x: 40 },
        {
          opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: {
            trigger: storyVisual,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // Story stat counters
    const storyStatValues = document.querySelectorAll('.about-story__stat-value[data-target]');
    if (storyStatValues.length) {
      AnimationController.counter(storyStatValues);
    }

    // Badge entrance
    const badge = document.querySelector('.about-story__badge');
    if (badge) {
      gsap.fromTo(badge,
        { scale: 0, opacity: 0 },
        {
          scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: badge,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
      gsap.to(badge, {
        y: -6, duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
      });
    }

    // Leadership card hover
    leadershipGrid.querySelectorAll('.about-leadership__card').forEach((card) => {
      const imgWrap = card.querySelector('.about-leadership__card-image');
      const img = card.querySelector('img');

      card.addEventListener('mouseenter', () => {
        gsap.to(imgWrap, { scale: 1.05, duration: 0.4, ease: 'power2.out' });
        if (img) gsap.to(img, { scale: 1.1, duration: 0.4, ease: 'power2.out' });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(imgWrap, { scale: 1, duration: 0.4, ease: 'power2.out' });
        if (img) gsap.to(img, { scale: 1, duration: 0.4, ease: 'power2.out' });
      });
    });
  }

  AnimationController.refresh();
}

function valueIcon(name) {
  const icons = {
    compass: '<circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="1.5"/><circle cx="24" cy="24" r="8" stroke="currentColor" stroke-width="1.5"/><line x1="24" y1="4" x2="24" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="24" y1="36" x2="24" y2="44" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="4" y1="24" x2="12" y2="24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="36" y1="24" x2="44" y2="24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    shield: '<path d="M24 4 L44 14 L44 24 C44 34 36 42 24 44 C12 42 4 34 4 24 L4 14 Z" stroke="currentColor" stroke-width="1.5" fill="none"/><polyline points="18 24 22 28 30 20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    layers: '<polygon points="24 4 44 16 24 28 4 16" stroke="currentColor" stroke-width="1.5" fill="none"/><polygon points="24 14 44 26 24 38 4 26" stroke="currentColor" stroke-width="1" opacity="0.5" fill="none"/><line x1="4" y1="16" x2="4" y2="26" stroke="currentColor" stroke-width="1" opacity="0.3"/><line x1="44" y1="16" x2="44" y2="26" stroke="currentColor" stroke-width="1" opacity="0.3"/>',
    tool: '<path d="M14 28 L4 38 L10 44 L20 34" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/><path d="M28 20 L38 10 L44 16 L34 26" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/><circle cx="24" cy="24" r="4" stroke="currentColor" stroke-width="1.5"/>',
    leaf: '<path d="M24 44 L24 16 C24 8 32 4 40 4 C40 12 36 20 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M24 24 C12 20 8 12 8 4 C16 4 24 8 24 16" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    users: '<circle cx="16" cy="14" r="6" stroke="currentColor" stroke-width="1.5"/><circle cx="36" cy="14" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M4 42 C4 32 10 26 16 26 C22 26 28 32 28 42" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M24 42 C24 32 30 26 36 26 C42 26 48 32 48 42" stroke="currentColor" stroke-width="1.5" fill="none"/>',
  };
  return icons[name] || icons.compass;
}
