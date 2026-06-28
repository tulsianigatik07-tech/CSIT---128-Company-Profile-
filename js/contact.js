/**
 * contact.js — NexaCore Solutions
 * Handles contact form validation and submission.
 * On form submit, validates all fields client-side then either:
 *   - Sends to a backend API (when Node.js endpoint is available), OR
 *   - Falls back to a simulated success response for demo purposes.
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  /* ── Field references ── */
  const fields = {
    name:    { input: document.getElementById('contact-name'),    error: document.getElementById('error-name') },
    email:   { input: document.getElementById('contact-email'),   error: document.getElementById('error-email') },
    subject: { input: document.getElementById('contact-subject'), error: document.getElementById('error-subject') },
    message: { input: document.getElementById('contact-message'), error: document.getElementById('error-message') },
  };

  const submitBtn  = document.getElementById('contact-submit');
  const successMsg = document.getElementById('form-success');

  /* ── Validation rules ── */
  const validators = {
    name(val) {
      if (!val.trim()) return 'Please enter your full name.';
      if (val.trim().length < 2) return 'Name must be at least 2 characters.';
      return null;
    },
    email(val) {
      if (!val.trim()) return 'Please enter your email address.';
      // Standard email regex
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(val.trim())) return 'Please enter a valid email address.';
      return null;
    },
    subject(val) {
      if (!val.trim()) return 'Please enter a subject.';
      if (val.trim().length < 5) return 'Subject must be at least 5 characters.';
      return null;
    },
    message(val) {
      if (!val.trim()) return 'Please enter your message.';
      if (val.trim().length < 20) return 'Message must be at least 20 characters.';
      return null;
    },
  };

  /* ── Helper: show/clear field error ── */
  function setError(fieldName, message) {
    const { input, error } = fields[fieldName];
    if (message) {
      input.classList.add('error');
      error.textContent = message;
      error.classList.add('visible');
    } else {
      input.classList.remove('error');
      error.textContent = '';
      error.classList.remove('visible');
    }
  }

  /* ── Live validation: clear error as user types ── */
  Object.keys(fields).forEach(name => {
    const { input } = fields[name];
    input.addEventListener('input', () => {
      const err = validators[name](input.value);
      setError(name, err);
    });
    // Also validate on blur
    input.addEventListener('blur', () => {
      const err = validators[name](input.value);
      setError(name, err);
    });
  });

  /* ── Full validation on submit ── */
  function validateAll() {
    let isValid = true;
    Object.keys(fields).forEach(name => {
      const { input } = fields[name];
      const err = validators[name](input.value);
      setError(name, err);
      if (err) isValid = false;
    });
    return isValid;
  }

  /* ── Submit handler ── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateAll()) return;

    // Set loading state on button
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="loader-ring" style="width:18px;height:18px;border-width:2px;"></span> Sending…`;

    // Build form payload
    const payload = {
      name:    fields.name.input.value.trim(),
      email:   fields.email.input.value.trim(),
      subject: fields.subject.input.value.trim(),
      message: fields.message.input.value.trim(),
    };

    try {
      let sentToApi = false;
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          sentToApi = true;
          console.log('[Contact] Successfully sent to Node.js API.');
        }
      } catch (e) {
        console.log('[Contact] API is offline, using offline simulation fallback.');
      }

      if (!sentToApi) {
        // Fallback demo simulation
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Success UI
      form.reset();
      Object.keys(fields).forEach(name => setError(name, null));
      successMsg.classList.add('visible');
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Auto-hide success after 6s
      setTimeout(() => successMsg.classList.remove('visible'), 6000);

    } catch (error) {
      console.error('[Contact] Submission failed:', error);
      alert('Something went wrong. Please try again later.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
});
