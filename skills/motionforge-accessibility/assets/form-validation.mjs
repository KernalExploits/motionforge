export function mountEmailForm(form, onSubmit) {
  const field = form.querySelector('input[type="email"]');
  const error = form.querySelector('[data-error]');
  if (!field || !error || !error.id) throw new Error('Expected labeled email field and identified error');
  const priorNoValidate = form.noValidate;
  const priorDescription = field.getAttribute('aria-describedby');
  form.noValidate = true;
  field.setAttribute('aria-describedby', [priorDescription,error.id].filter(Boolean).join(' '));
  function clear() { error.textContent = ''; field.removeAttribute('aria-invalid'); }
  async function submit(event) {
    event.preventDefault();
    clear();
    if (!field.validity.valid) {
      field.setAttribute('aria-invalid', 'true');
      error.textContent = 'Enter a valid email address.';
      field.focus();
      return;
    }
    try { await onSubmit(field.value); }
    catch { error.textContent = 'Could not submit. Please retry.'; }
  }
  form.addEventListener('submit', submit);
  field.addEventListener('input', clear);
  return () => {
    form.removeEventListener('submit', submit);
    field.removeEventListener('input', clear);
    form.noValidate = priorNoValidate; clear();
    if (priorDescription === null) field.removeAttribute('aria-describedby');
    else field.setAttribute('aria-describedby',priorDescription);
  };
}
