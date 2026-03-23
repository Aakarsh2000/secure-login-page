// ── Helpers ──────────────────────────────────────────────────────────────────

const $ = id => document.getElementById(id);

function setError(wrapId, errorId, msg) {
  const wrap = $(wrapId);
  if (wrap) wrap.classList.add('invalid-field');
  $(errorId).textContent = msg;
}
function clearError(wrapId, errorId) {
  const wrap = $(wrapId);
  if (wrap) wrap.classList.remove('invalid-field');
  $(errorId).textContent = '';
}

// ── Password visibility toggles ───────────────────────────────────────────────

function makeToggle(btnId, inputId) {
  $(btnId).addEventListener('click', () => {
    const inp = $(inputId);
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });
}
makeToggle('togglePasswordReg',    'regPassword');
makeToggle('togglePasswordRepeat', 'regRepeat');

// ── Character counters ────────────────────────────────────────────────────────

$('regPassword').addEventListener('input', () => {
  const len = $('regPassword').value.length;
  $('passCounter').textContent = `${len}/20`;
  updateStrength($('regPassword').value);
  updateAdvice($('regPassword').value);
  if ($('regPassword').classList.contains('invalid-field')) validatePassword();
});

$('regRepeat').addEventListener('input', () => {
  const len = $('regRepeat').value.length;
  $('repeatCounter').textContent = `${len}/40`;
  if ($('regRepeat').classList.contains('invalid-field')) validateRepeat();
});

// ── Password strength bar ─────────────────────────────────────────────────────

function updateStrength(val) {
  let score = 0;
  if (val.length >= 5)  score++;
  if (val.length >= 10) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  const bar = $('strengthBar');
  const pct = (score / 5) * 100;
  bar.style.width = pct + '%';
  bar.style.background = score <= 1 ? '#f44336' : score <= 3 ? '#ffa726' : '#66bb6a';
}

// ── Password advice ───────────────────────────────────────────────────────────

function updateAdvice(val) {
  const rules = [
    { id: 'adv-len',     ok: val.length >= 5 },
    { id: 'adv-upper',   ok: /[A-Z]/.test(val) },
    { id: 'adv-lower',   ok: /[a-z]/.test(val) },
    { id: 'adv-digit',   ok: /[0-9]/.test(val) },
    { id: 'adv-special', ok: /[^A-Za-z0-9]/.test(val) },
  ];
  rules.forEach(r => {
    const el = $(r.id);
    el.className = r.ok ? 'ok' : 'bad';
  });
}

$('adviceToggle').addEventListener('change', () => {
  $('adviceBox').classList.toggle('hidden', !$('adviceToggle').checked);
});

// ── Security question select styling ─────────────────────────────────────────

$('securityQuestion').addEventListener('change', function () {
  this.classList.toggle('selected', this.value !== '');
});

// ── Validation functions ──────────────────────────────────────────────────────

function validateEmail() {
  const val = $('regEmail').value.trim();
  if (!val) { setError('emailWrap', 'regEmailError', 'Email is required.'); return false; }
  if (!val.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    setError('emailWrap', 'regEmailError', 'Enter a valid email address.'); return false;
  }
  clearError('emailWrap', 'regEmailError'); return true;
}

function validatePassword() {
  const val = $('regPassword').value;
  if (!val) { setError('passWrap', 'regPasswordError', 'Password is required.'); return false; }
  if (val.length < 5 || val.length > 40) {
    setError('passWrap', 'regPasswordError', 'Password must be 5–40 characters.'); return false;
  }
  clearError('passWrap', 'regPasswordError'); return true;
}

function validateRepeat() {
  const val   = $('regRepeat').value;
  const pass  = $('regPassword').value;
  if (!val) { setError('repeatWrap', 'regRepeatError', 'Please repeat your password.'); return false; }
  if (val !== pass) { setError('repeatWrap', 'regRepeatError', 'Passwords do not match.'); return false; }
  clearError('repeatWrap', 'regRepeatError'); return true;
}

function validateSecQ() {
  if (!$('securityQuestion').value) {
    setError('secQWrap', 'secQError', 'Please select a security question.'); return false;
  }
  clearError('secQWrap', 'secQError'); return true;
}

function validateAnswer() {
  const val = $('securityAnswer').value.trim();
  if (!val) { setError('answerWrap', 'answerError', 'Answer is required.'); return false; }
  clearError('answerWrap', 'answerError'); return true;
}

// Enable/disable Register button as user fills form
function checkFormReady() {
  const ready =
    $('regEmail').value.trim() &&
    $('regPassword').value.length >= 5 &&
    $('regRepeat').value === $('regPassword').value &&
    $('securityQuestion').value &&
    $('securityAnswer').value.trim();
  $('registerBtn').disabled = !ready;
}

['regEmail','regPassword','regRepeat','securityQuestion','securityAnswer']
  .forEach(id => $(id).addEventListener('input', checkFormReady));
$('securityQuestion').addEventListener('change', checkFormReady);

// Blur validation for immediate feedback
$('regEmail').addEventListener('blur', validateEmail);
$('regPassword').addEventListener('blur', validatePassword);
$('regRepeat').addEventListener('blur', validateRepeat);
$('securityQuestion').addEventListener('blur', validateSecQ);
$('securityAnswer').addEventListener('blur', validateAnswer);

// ── Form submission ───────────────────────────────────────────────────────────

$('registerForm').addEventListener('submit', async e => {
  e.preventDefault();

  const ok = validateEmail() & validatePassword() & validateRepeat() & validateSecQ() & validateAnswer();
  if (!ok) return;

  $('registerBtn').disabled = true;
  $('registerBtn').textContent = 'Registering…';

  try {
    await mockRegisterServer({
      email:    $('regEmail').value.trim(),
      password: $('regPassword').value,
      secQ:     $('securityQuestion').value,
      answer:   $('securityAnswer').value.trim(),
    });
    showMsg('Registration successful! Redirecting to login…', 'success');
    setTimeout(() => { window.location.href = 'index.html'; }, 2000);
  } catch (err) {
    showMsg(err.message, 'error-msg');
    $('registerBtn').disabled = false;
    $('registerBtn').textContent = 'Register';
  }
});

// ── Mock server-side registration ─────────────────────────────────────────────
// In production: POST to /api/register with CSRF token; backend uses
// parameterised queries and stores bcrypt hash, never plaintext.

async function mockRegisterServer({ email, password, secQ, answer }) {
  await new Promise(r => setTimeout(r, 800));

  // Server re-validates everything independently (defence-in-depth)
  if (!email || !password || !secQ || !answer)
    throw new Error('All fields are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error('Invalid email format.');
  if (password.length < 5 || password.length > 40)
    throw new Error('Password must be 5–40 characters.');

  // Check for duplicate email
  const users = JSON.parse(localStorage.getItem('juiceShopUsers') || '[]');
  if (users.find(u => u.email === email))
    throw new Error('An account with this email already exists.');

  // Save user to localStorage (simulates DB insert).
  // In production: INSERT INTO users (email, password_hash, sec_q, sec_answer_hash)
  //                VALUES (?, bcrypt(password, 12), ?, bcrypt(answer, 12))
  users.push({ email, password, secQ, answer });
  localStorage.setItem('juiceShopUsers', JSON.stringify(users));

  return { success: true };
}

function showMsg(text, type) {
  const el = $('regMessage');
  el.textContent = text;
  el.className = `form-message ${type}`;
}
