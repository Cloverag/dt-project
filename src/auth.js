const crypto = require("crypto");
const { assertPermission } = require("./rbac");

function createSession(userId, durationMs) {
  const issuedAt = new Date();
  return {
    token: crypto.randomBytes(24).toString("hex"),
    userId,
    issuedAt: issuedAt.toISOString(),
    expiresAt: new Date(issuedAt.getTime() + durationMs).toISOString()
  };
}

function isLocked(user) {
  return Boolean(user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now());
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status
  };
}

function login(store, email, password) {
  const state = store.getState();
  const user = state.users.find((entry) => entry.email.toLowerCase() === String(email).toLowerCase());

  if (!user) {
    return {
      ok: false,
      code: 401,
      error: "Invalid email or password."
    };
  }

  if (isLocked(user)) {
    return {
      ok: false,
      code: 423,
      error: "Account temporarily locked. Please contact an admin or retry later."
    };
  }

  if (user.passwordHash !== store.hashPassword(password)) {
    user.failedLoginAttempts += 1;

    if (user.failedLoginAttempts >= state.config.maxLoginAttempts) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      user.status = "Locked";
    }

    return {
      ok: false,
      code: 401,
      error: "Invalid email or password.",
      retryAllowed: !user.lockedUntil
    };
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.status = "Active";

  const session = createSession(user.id, state.config.sessionDurationMs);
  state.sessions.push(session);

  return {
    ok: true,
    session,
    user: sanitizeUser(user)
  };
}

function validateSession(store, token) {
  const state = store.getState();
  const session = state.sessions.find((entry) => entry.token === token);

  if (!session) {
    return {
      ok: false,
      code: 401,
      error: "Invalid or missing session."
    };
  }

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    state.sessions = state.sessions.filter((entry) => entry.token !== token);
    return {
      ok: false,
      code: 401,
      error: "Session expired. Please login again."
    };
  }

  const user = state.users.find((entry) => entry.id === session.userId);
  if (!user) {
    return {
      ok: false,
      code: 401,
      error: "User account not found for active session."
    };
  }

  return {
    ok: true,
    session,
    user
  };
}

function authorize(store, token, permission) {
  const sessionResult = validateSession(store, token);
  if (!sessionResult.ok) {
    return sessionResult;
  }

  const permissionResult = assertPermission(sessionResult.user, permission);
  if (!permissionResult.allowed) {
    return {
      ok: false,
      code: permissionResult.code,
      error: permissionResult.error
    };
  }

  return {
    ok: true,
    session: sessionResult.session,
    user: sessionResult.user
  };
}

module.exports = {
  authorize,
  isLocked,
  login,
  sanitizeUser,
  validateSession
};
