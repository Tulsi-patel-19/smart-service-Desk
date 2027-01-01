const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72; // bcrypt effectively processes up to 72 bytes
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 150;

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function isValidEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= MAX_EMAIL_LENGTH &&
    EMAIL_REGEX.test(email)
  );
}

function validateRegisterInput(body) {
  const data = body && typeof body === 'object' ? body : {};
  const { name, email, password } = data;

  if (!name || !email || !password) {
    return { valid: false, message: 'Name, email, and password are required' };
  }

  if (typeof name !== 'string' || !name.trim()) {
    return { valid: false, message: 'Name must be a non-empty string' };
  }

  const trimmedName = name.trim();
  if (trimmedName.length > MAX_NAME_LENGTH) {
    return {
      valid: false,
      message: `Name must not exceed ${MAX_NAME_LENGTH} characters`,
    };
  }

  if (typeof email !== 'string') {
    return { valid: false, message: 'Please provide a valid email address' };
  }

  const normalizedEmail = normalizeEmail(email);
  if (!isValidEmail(normalizedEmail)) {
    return { valid: false, message: 'Please provide a valid email address' };
  }

  if (typeof password !== 'string') {
    return { valid: false, message: 'Password must be a string' };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    };
  }

  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_LENGTH) {
    return {
      valid: false,
      message: `Password must not exceed ${MAX_PASSWORD_LENGTH} bytes`,
    };
  }

  return {
    valid: true,
    value: {
      name: trimmedName,
      email: normalizedEmail,
      password,
    },
  };
}

function validateLoginInput(body) {
  const data = body && typeof body === 'object' ? body : {};
  const { email, password } = data;

  if (!email || !password) {
    return { valid: false, message: 'Email and password are required' };
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    return { valid: false, message: 'Invalid email or password' };
  }

  const normalizedEmail = normalizeEmail(email);
  if (!isValidEmail(normalizedEmail)) {
    return { valid: false, message: 'Please provide a valid email address' };
  }

  return {
    valid: true,
    value: {
      email: normalizedEmail,
      password,
    },
  };
}

module.exports = {
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  isValidEmail,
  validateRegisterInput,
  validateLoginInput,
};
