import AnimationController from '../../lib/animations.js';

export default function initContact() {
  const section = document.querySelector('.contact');
  if (!section) return;

  const form = section.querySelector('.contact__form');
  const successMsg = section.querySelector('.contact__form-success');

  if (form) {
    form.addEventListener('submit', handleSubmit);
  }

  AnimationController.sectionReveal(section);

  const btn = section.querySelector('.contact__form-submit');
  if (btn) AnimationController.magneticBtn([btn]);

  AnimationController.refresh();
}

function handleSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const inputs = form.querySelectorAll('.contact__form-input, .contact__form-textarea');
  let isValid = true;

  inputs.forEach((input) => {
    const errorEl = input.parentElement.querySelector('.contact__form-error');
    input.classList.remove('contact__form-input--error', 'contact__form-textarea--error');

    if (input.hasAttribute('required') && !input.value.trim()) {
      input.classList.add(
        input.tagName === 'TEXTAREA' ? 'contact__form-textarea--error' : 'contact__form-input--error'
      );
      isValid = false;
    }

    if (input.type === 'email' && input.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value.trim())) {
        input.classList.add('contact__form-input--error');
        isValid = false;
      }
    }
  });

  if (!isValid) return;

  const submitBtn = form.querySelector('.contact__form-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
    .then((res) => {
      if (!res.ok) throw new Error('Failed');
      form.reset();
      const successMsg = form.parentElement.querySelector('.contact__form-success');
      if (successMsg) {
        successMsg.classList.add('contact__form-success--visible');
        setTimeout(() => {
          successMsg.classList.remove('contact__form-success--visible');
        }, 5000);
      }
    })
    .catch(() => {
      alert('There was an error sending your message. Please try again.');
    })
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    });
}
