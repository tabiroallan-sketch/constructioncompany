import gsap from 'gsap';

export default class ImageCompare {
  constructor(container, beforeId, afterId) {
    this.container = container;
    this.beforeId = beforeId;
    this.afterId = afterId;
    this.isDragging = false;
    this.position = 50;
    this._init();
  }

  _init() {
    this.container.innerHTML = `
      <div class="image-compare">
        <div class="image-compare__after">
          <div class="image-placeholder"></div>
        </div>
        <div class="image-compare__before">
          <div class="image-placeholder"></div>
        </div>
        <div class="image-compare__handle" role="slider" aria-label="Compare images" aria-valuenow="50" tabindex="0">
          <div class="image-compare__handle-line"></div>
          <div class="image-compare__handle-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"/>
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
        </div>
        <div class="image-compare__labels">
          <span class="image-compare__label image-compare__label--before">Before</span>
          <span class="image-compare__label image-compare__label--after">After</span>
        </div>
      </div>
    `;

    const afterPlaceholder = this.container.querySelector('.image-compare__after .image-placeholder');
    const beforePlaceholder = this.container.querySelector('.image-compare__before .image-placeholder');
    if (afterPlaceholder) {
      afterPlaceholder.style.backgroundImage = `url(${this.afterId})`;
      afterPlaceholder.style.backgroundSize = 'cover';
      afterPlaceholder.style.backgroundPosition = 'center';
    }
    if (beforePlaceholder) {
      beforePlaceholder.style.backgroundImage = `url(${this.beforeId})`;
      beforePlaceholder.style.backgroundSize = 'cover';
      beforePlaceholder.style.backgroundPosition = 'center';
    }

    this.handle = this.container.querySelector('.image-compare__handle');
    this.beforeEl = this.container.querySelector('.image-compare__before');

    this._bindEvents();

    gsap.fromTo(this.container, { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.3,
      scrollTrigger: {
        trigger: this.container,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  }

  _setPosition(clientX) {
    const rect = this.container.getBoundingClientRect();
    let pos = ((clientX - rect.left) / rect.width) * 100;
    pos = Math.max(5, Math.min(95, pos));
    this.position = pos;
    this.beforeEl.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
    this.handle.style.left = `${pos}%`;
    this.handle.setAttribute('aria-valuenow', Math.round(pos));
  }

  _bindEvents() {
    const onMove = (e) => {
      if (!this.isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      this._setPosition(clientX);
    };

    const onStart = (e) => {
      this.isDragging = true;
      this.container.classList.add('image-compare--dragging');
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      this._setPosition(clientX);
    };

    const onEnd = () => {
      this.isDragging = false;
      this.container.classList.remove('image-compare--dragging');
    };

    this.handle.addEventListener('mousedown', onStart);
    this.handle.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);

    this.handle.addEventListener('keydown', (e) => {
      const step = 2;
      if (e.key === 'ArrowLeft') this._setPositionByDelta(-step);
      if (e.key === 'ArrowRight') this._setPositionByDelta(step);
    });

    this._cleanup = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchend', onEnd);
    };
  }

  _setPositionByDelta(delta) {
    const newPos = Math.max(5, Math.min(95, this.position + delta));
    this._setPositionFromValue(newPos);
  }

  _setPositionFromValue(val) {
    this.position = val;
    this.beforeEl.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
    this.handle.style.left = `${val}%`;
    this.handle.setAttribute('aria-valuenow', Math.round(val));
  }

  destroy() {
    if (this._cleanup) this._cleanup();
  }
}
