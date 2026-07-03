export default class SplitText {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      type: options.type || 'chars',
      charsClass: options.charsClass || 'split-char',
      wordsClass: options.wordsClass || 'split-word',
      linesClass: options.linesClass || 'split-line',
    };
    this.chars = [];
    this.words = [];
    this.lines = [];
    this.init();
  }

  init() {
    const text = this.element.textContent;
    this.element.textContent = '';

    if (this.options.type === 'chars' || this.options.type === 'both') {
      this.splitChars(text);
    }

    if (this.options.type === 'words' || this.options.type === 'both') {
      this.splitWords(text);
    }

    if (this.options.type === 'lines') {
      this.splitLines();
    }
  }

  splitChars(text) {
    const chars = text.split('');
    const fragment = document.createDocumentFragment();

    chars.forEach((char) => {
      const span = document.createElement('span');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.className = this.options.charsClass;
      span.style.display = 'inline-block';
      fragment.appendChild(span);
      this.chars.push(span);
    });

    this.element.appendChild(fragment);
  }

  splitWords(text) {
    const words = text.split(' ');
    const fragment = document.createDocumentFragment();

    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.textContent = word;
      span.className = this.options.wordsClass;
      span.style.display = 'inline-block';
      fragment.appendChild(span);
      this.words.push(span);

      if (i < words.length - 1) {
        fragment.appendChild(document.createTextNode(' '));
      }
    });

    this.element.appendChild(fragment);
  }

  splitLines() {
    const words = this.words.length ? this.words : this.element.querySelectorAll('.split-word');
    if (!words.length) return;

    let line = [];
    let lineIndex = 0;
    let lineTop = null;

    words.forEach((word) => {
      const rect = word.getBoundingClientRect();
      if (lineTop === null) {
        lineTop = rect.top;
      }

      if (rect.top > lineTop + 2) {
        this.wrapLine(line, lineIndex);
        line = [];
        lineIndex++;
        lineTop = rect.top;
      }

      line.push(word);
    });

    if (line.length) {
      this.wrapLine(line, lineIndex);
    }
  }

  wrapLine(words, index) {
    const lineWrapper = document.createElement('span');
    lineWrapper.className = this.options.linesClass;
    lineWrapper.style.display = 'block';
    lineWrapper.style.overflow = 'hidden';

    words.forEach((word) => {
      lineWrapper.appendChild(word.cloneNode(true));
      word.replaceWith(lineWrapper);
    });

    this.lines.push(lineWrapper);
  }

  revert() {
    const parent = this.element;
    parent.innerHTML = parent.textContent || '';
    this.chars = [];
    this.words = [];
    this.lines = [];
  }
}
