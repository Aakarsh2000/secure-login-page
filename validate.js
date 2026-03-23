// ── Client-side validation ────────────────────────────────────────────────────

const form          = document.getElementById('loginForm');
const emailInput    = document.getElementById('email');
const passwordInput = document.getElementById('password');
const emailError    = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const formMessage   = document.getElementById('formMessage');
const toggleBtn     = document.getElementById('togglePassword');
const submitBtn     = document.getElementById('submitBtn');

// Toggle password visibility
toggleBtn.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
});

// Enable submit only when both fields have content (mirrors Juice Shop behaviour)
function updateSubmitState() {
  submitBtn.disabled = !(emailInput.value.trim() && passwordInput.value);
}
emailInput.addEventListener('input', updateSubmitState);
passwordInput.addEventListener('input', updateSubmitState);

// ── Field validators ──────────────────────────────────────────────────────────

function validateEmail() {
  const value = emailInput.value.trim();
  if (!value) {
    setError(emailInput, emailError, 'Email is required.'); return false;
  }
  if (!value.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    setError(emailInput, emailError, 'Enter a valid email address.'); return false;
  }
  clearError(emailInput, emailError); return true;
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) {
    setError(passwordInput, passwordError, 'Password is required.'); return false;
  }
  if (value.length < 8) {
    setError(passwordInput, passwordError, 'Password must be at least 8 characters.'); return false;
  }
  clearError(passwordInput, passwordError); return true;
}

function setError(input, errorEl, message) {
  input.closest('.input-wrapper').classList.add('invalid-field');
  errorEl.textContent = message;
}
function clearError(input, errorEl) {
  input.closest('.input-wrapper').classList.remove('invalid-field');
  errorEl.textContent = '';
}

emailInput.addEventListener('blur',  validateEmail);
passwordInput.addEventListener('blur', validatePassword);
emailInput.addEventListener('input',  () => { if (emailInput.closest('.input-wrapper').classList.contains('invalid-field'))    validateEmail(); });
passwordInput.addEventListener('input',() => { if (passwordInput.closest('.input-wrapper').classList.contains('invalid-field')) validatePassword(); });

// ── Form submission ───────────────────────────────────────────────────────────

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validateEmail() | !validatePassword()) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Logging in…';
  formMessage.className = 'form-message hidden';

  try {
    const result = await mockServerValidation(emailInput.value.trim(), passwordInput.value);
    if (result.success) {
      sessionStorage.setItem('loggedInUser', emailInput.value.trim());
      showMessage('Login successful! Redirecting…', 'success');
      setTimeout(() => { window.location.href = 'home.html'; }, 800);
    } else {
      showMessage(result.message, 'error-msg');
    }
  } catch {
    showMessage('Network error. Please try again.', 'error-msg');
  } finally {
    updateSubmitState();          // re-evaluate disabled state
    submitBtn.textContent = 'Log in';
  }
});

// ── Mock server-side validation ───────────────────────────────────────────────
// Users are stored in localStorage by register.js (simulating a database).
// In production: POST to /api/login; backend queries DB with parameterised
// statement and compares against bcrypt hash — never plain text.

async function mockServerValidation(email, password) {
  await new Promise(r => setTimeout(r, 800));

  if (!email || !password)
    return { success: false, message: 'Email and password are required.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { success: false, message: 'Invalid email format.' };
  if (password.length < 8)
    return { success: false, message: 'Password must be at least 8 characters.' };

  // Load registered users from localStorage
  const users = JSON.parse(localStorage.getItem('juiceShopUsers') || '[]');
  const user  = users.find(u => u.email === email && u.password === password);

  // Generic message — prevents user enumeration
  return user
    ? { success: true }
    : { success: false, message: 'Invalid email or password.' };
}

function showMessage(text, type) {
  formMessage.textContent  = text;
  formMessage.className    = `form-message ${type}`;
}
