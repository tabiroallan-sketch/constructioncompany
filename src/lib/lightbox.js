import gsap from 'gsap';

export default class Lightbox {
  constructor() {
    this.el = null;
    this.currentIndex = 0;
    this.images = [];
    this.isOpen = false;
    this._keyHandler = null;
  }

  open(images, startIndex = 0) {
    if (this.isOpen) return;
    this.images = images;
    this.currentIndex = startIndex;
    this.isOpen = true;

    const overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image lightbox');
    overlay.innerHTML = `
      <button class="lightbox__close" aria-label="Close lightbox">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <button class="lightbox__prev" aria-label="Previous image">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button class="lightbox__next" aria-label="Next image">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
      <div class="lightbox__counter"></div>
      <div class="lightbox__slide">
        <div class="lightbox__image-wrap">
          <div class="lightbox__image-placeholder"></div>
        </div>
      </div>
      <div class="lightbox__thumbs"></div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    this.el = overlay;

    this._bindEvents();
    this._show(this.currentIndex);

    gsap.fromTo(overlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out' }
    );

    const slide = overlay.querySelector('.lightbox__slide');
    gsap.fromTo(slide,
      { scale: 0.92, y: 20 },
      { scale: 1, y: 0, duration: 0.5, ease: 'power3.out', delay: 0.1 }
    );
  }

  _show(index) {
    const imageId = this.images[index];
    const placeholder = this.el.querySelector('.lightbox__image-placeholder');
    const counter = this.el.querySelector('.lightbox__counter');
    const prev = this.el.querySelector('.lightbox__prev');
    const next = this.el.querySelector('.lightbox__next');

    counter.textContent = `${index + 1} / ${this.images.length}`;
    prev.style.opacity = index === 0 ? '0.3' : '1';
    prev.disabled = index === 0;
    next.style.opacity = index === this.images.length - 1 ? '0.3' : '1';
    next.disabled = index === this.images.length - 1;

    gsap.to(placeholder, {
      opacity: 0,
      duration: 0.15,
      onComplete: () => {
        placeholder.className = 'lightbox__image-placeholder';
        placeholder.style.backgroundImage = `url(${imageId})`;
        placeholder.style.backgroundSize = 'contain';
        placeholder.style.backgroundPosition = 'center';
        placeholder.style.backgroundRepeat = 'no-repeat';
        gsap.to(placeholder, {
          opacity: 1,
          duration: 0.25,
          ease: 'power2.out',
        });
      },
    });

    this._renderThumbs();
  }

  _renderThumbs() {
    const container = this.el.querySelector('.lightbox__thumbs');
    container.innerHTML = '';
    this.images.forEach((id, i) => {
      const thumb = document.createElement('button');
      thumb.className = `lightbox__thumb${i === this.currentIndex ? ' lightbox__thumb--active' : ''}`;
      thumb.style.backgroundImage = `url(${id})`;
      thumb.style.backgroundSize = 'cover';
      thumb.style.backgroundPosition = 'center';
      thumb.setAttribute('aria-label', `Image ${i + 1}`);
      thumb.addEventListener('click', () => {
        this.currentIndex = i;
        this._show(i);
      });
      container.appendChild(thumb);
    });
  }

  _next() {
    if (this.currentIndex < this.images.length - 1) {
      this.currentIndex++;
      this._show(this.currentIndex);
    }
  }

  _prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this._show(this.currentIndex);
    }
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;

    gsap.to(this.el, {
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        if (this.el && this.el.parentNode) {
          this.el.parentNode.removeChild(this.el);
        }
        document.body.style.overflow = '';
      },
    });
  }

  _bindEvents() {
    const closeBtn = this.el.querySelector('.lightbox__close');
    const prevBtn = this.el.querySelector('.lightbox__prev');
    const nextBtn = this.el.querySelector('.lightbox__next');

    closeBtn.addEventListener('click', () => this.close());
    prevBtn.addEventListener('click', () => this._prev());
    nextBtn.addEventListener('click', () => this._next());

    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });

    this._keyHandler = (e) => {
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowRight') this._next();
      if (e.key === 'ArrowLeft') this._prev();
    };
    document.addEventListener('keydown', this._keyHandler);
  }

  destroy() {
    if (this._keyHandler) {
      document.removeEventListener('keydown', this._keyHandler);
    }
    this.close();
  }
}
