const rolePermissions = {
  User: ["LOGIN", "VIEW_OWN_DASHBOARD", "SUBMIT_REQUEST", "VIEW_OWN_REQUESTS"],
  Manager: ["LOGIN", "VIEW_MANAGER_DASHBOARD", "APPROVE_REQUEST", "REJECT_REQUEST", "VIEW_ASSIGNED_REQUESTS"],
  Admin: ["LOGIN", "VIEW_ADMIN_DASHBOARD", "OVERRIDE_REQUEST", "VIEW_AUDIT_LOGS", "UNLOCK_ACCOUNT", "MONITOR_SYSTEM"]
};

function hasPermission(role, permission) {
  return Boolean(rolePermissions[role] && rolePermissions[role].includes(permission));
}

function assertPermission(user, permission) {
  if (!user) {
    return {
      allowed: false,
      code: 401,
      error: "Authentication required."
    };
  }

  if (!hasPermission(user.role, permission)) {
    return {
      allowed: false,
      code: 403,
      error: `Role ${user.role} is not allowed to perform ${permission}.`
    };
  }

  return { allowed: true };
}

module.exports = {
  rolePermissions,
  hasPermission,
  assertPermission
};
