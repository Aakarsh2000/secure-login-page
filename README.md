# Secure Login Page – OWASP Juice Shop (HW 3, Part 2)

A minimal login form that mimics the OWASP Juice Shop interface, built with plain HTML, CSS, and JavaScript. It demonstrates both **client-side** and **server-side** (mocked) input validation with several security best-practices baked in.

---

## Live Demo

Open `index.html` directly in any modern browser – no build step or server required.

---

## Project Structure

```
secure-login-page/
├── index.html   – markup & form structure
├── style.css    – dark-themed styling (matches Juice Shop aesthetic)
├── validate.js  – client-side validation + mock server validation
└── README.md
```

---

## Features

### Client-Side Validation (`validate.js`)

| Check | Rule |
|---|---|
| Empty fields | Blocked; descriptive error shown inline |
| Email format | Must contain `@` and match `user@domain.tld` pattern |
| Password length | Minimum 8 characters |
| Real-time feedback | Errors clear as the user corrects input (on `input` event) |
| Password visibility toggle | Eye icon lets users verify what they typed |

### Mock Server-Side Validation

The `mockServerValidation()` function simulates what a real backend **must** enforce independently of the client:

1. **Re-validates all inputs** – never trusts client data.
2. **Strict regex on email** – prevents malformed values reaching a database query.
3. **Generic error messages** – "Invalid email or password" prevents user enumeration (an attacker cannot tell which part was wrong).
4. **Parameterised queries (commented)** – real implementation would use prepared statements to prevent SQL Injection.
5. **bcrypt password hashing (commented)** – passwords are never stored in plain text; the server stores only the hash and uses `bcrypt.compare()` at login time.

---

## Security Measures Implemented

| Threat | Mitigation |
|---|---|
| **Empty-field bypass** | Required checks on both client and server |
| **SQL Injection** | Inputs are validated/sanitised; production code uses parameterised queries |
| **XSS** | No `innerHTML` or `eval` used; all DOM writes use `textContent` |
| **User enumeration** | Single generic "Invalid email or password" message for all failures |
| **Brute-force (future)** | Rate limiting + CAPTCHA should be added server-side |
| **Plain-text passwords** | bcrypt hashing pattern shown in `mockServerValidation()` |

---

## How to Run

```bash
# Clone the repo
git clone https://github.com/<your-username>/secure-login-page.git
cd secure-login-page

# Open in browser
open index.html        # macOS
# or just double-click index.html on Windows/Linux
```

No dependencies, no npm install.

---

## What Was Implemented (Part 2 Summary – ~100 words)

A single-page HTML/CSS/JS login form was created to mimic OWASP Juice Shop's login UI. Client-side JavaScript validates that neither field is empty, that the email contains "@" and follows a valid format, and that the password is at least 8 characters long—with inline error messages that update in real time. A `mockServerValidation()` async function simulates server-side re-validation, enforcing the same rules independently of the client (defence-in-depth). Security considerations include XSS-safe DOM manipulation via `textContent`, generic error messages to prevent user enumeration, and commented-out patterns for parameterised SQL queries and bcrypt password hashing that a production backend would use.
