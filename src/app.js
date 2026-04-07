const { authorize, login, sanitizeUser, validateSession } = require("./auth");
const {
  approveRequest,
  createExpenseRequest,
  overrideRequest,
  rejectRequest,
  validateExpensePayload
} = require("./approval");
const { aggregateUpdates, processLocalExpenseSignals } = require("./federated");

function createAuditEvent(state, event) {
  state.auditEvents.push({
    id: `audit-${state.auditEvents.length + 1}`,
    timestamp: new Date().toISOString(),
    ...event
  });
}

function withAudit(store, result, event) {
  createAuditEvent(store.getState(), event);
  return result;
}

function createApp(store) {
  return {
    health() {
      return {
        ok: true,
        service: "Expense Approval Privacy System",
        features: ["RBAC", "Approval Workflow", "Audit Logging", "Federated Privacy Concept"]
      };
    },

    login(payload) {
      const result = login(store, payload.email, payload.password);
      const actor = result.user ? result.user.id : "anonymous";
      return withAudit(store, result, {
        actorId: actor,
        action: "LOGIN",
        targetId: payload.email || "unknown-email",
        result: result.ok ? "SUCCESS" : "FAILED",
        detail: result.ok ? "Session created" : result.error
      });
    },

    me(token) {
      const sessionResult = validateSession(store, token);
      if (!sessionResult.ok) {
        return sessionResult;
      }

      return {
        ok: true,
        user: sanitizeUser(sessionResult.user),
        session: sessionResult.session
      };
    },

    getDashboard(token) {
      const sessionResult = validateSession(store, token);
      if (!sessionResult.ok) {
        return sessionResult;
      }

      const state = store.getState();
      const user = sessionResult.user;

      if (user.role === "User") {
        return {
          ok: true,
          dashboard: {
            role: user.role,
            requests: state.expenseRequests.filter((entry) => entry.requesterId === user.id)
          }
        };
      }

      if (user.role === "Manager") {
        return {
          ok: true,
          dashboard: {
            role: user.role,
            approvals: state.expenseRequests.filter((entry) => entry.assignedManagerId === user.id || entry.status === "Escalated to Admin")
          }
        };
      }

      return {
        ok: true,
        dashboard: {
          role: user.role,
          requests: state.expenseRequests,
          auditLogs: state.auditEvents.slice(-20)
        }
      };
    },

    submitExpense(token, payload) {
      const authResult = authorize(store, token, "SUBMIT_REQUEST");
      if (!authResult.ok) {
        return withAudit(store, authResult, {
          actorId: authResult.user ? authResult.user.id : "anonymous",
          action: "SUBMIT_REQUEST",
          targetId: "expense-request",
          result: "DENIED",
          detail: authResult.error
        });
      }

      const validation = validateExpensePayload(payload);
      if (!validation.ok) {
        const result = {
          ok: false,
          code: 400,
          error: validation.error,
          missingFields: validation.missingFields
        };

        return withAudit(store, result, {
          actorId: authResult.user.id,
          action: "SUBMIT_REQUEST",
          targetId: "expense-request",
          result: "FAILED",
          detail: validation.error
        });
      }

      const request = createExpenseRequest(store.getState(), authResult.user, payload);
      return withAudit(store, { ok: true, request }, {
        actorId: authResult.user.id,
        action: "SUBMIT_REQUEST",
        targetId: request.id,
        result: "SUCCESS",
        detail: request.status
      });
    },

    approveRequest(token, requestId) {
      const authResult = authorize(store, token, "APPROVE_REQUEST");
      if (!authResult.ok) {
        return authResult;
      }

      const state = store.getState();
      const request = state.expenseRequests.find((entry) => entry.id === requestId);
      if (!request) {
        return { ok: false, code: 404, error: "Request not found." };
      }

      const result = approveRequest(state, request, authResult.user);
      return withAudit(store, result, {
        actorId: authResult.user.id,
        action: "APPROVE_REQUEST",
        targetId: requestId,
        result: result.ok ? "SUCCESS" : "FAILED",
        detail: result.ok ? "Manager approved request" : result.error
      });
    },

    rejectRequest(token, requestId, reason) {
      const authResult = authorize(store, token, "REJECT_REQUEST");
      if (!authResult.ok) {
        return authResult;
      }

      const state = store.getState();
      const request = state.expenseRequests.find((entry) => entry.id === requestId);
      if (!request) {
        return { ok: false, code: 404, error: "Request not found." };
      }

      const result = rejectRequest(state, request, authResult.user, reason);
      return withAudit(store, result, {
        actorId: authResult.user.id,
        action: "REJECT_REQUEST",
        targetId: requestId,
        result: result.ok ? "SUCCESS" : "FAILED",
        detail: result.ok ? request.rejectionReason : result.error
      });
    },

    overrideRequest(token, requestId, reason) {
      const authResult = authorize(store, token, "OVERRIDE_REQUEST");
      if (!authResult.ok) {
        return authResult;
      }

      const state = store.getState();
      const request = state.expenseRequests.find((entry) => entry.id === requestId);
      if (!request) {
        return { ok: false, code: 404, error: "Request not found." };
      }

      const result = overrideRequest(state, request, authResult.user, reason);
      return withAudit(store, result, {
        actorId: authResult.user.id,
        action: "OVERRIDE_REQUEST",
        targetId: requestId,
        result: result.ok ? "SUCCESS" : "FAILED",
        detail: reason || "Admin override"
      });
    },

    unlockAccount(token, userId) {
      const authResult = authorize(store, token, "UNLOCK_ACCOUNT");
      if (!authResult.ok) {
        return authResult;
      }

      const state = store.getState();
      const targetUser = state.users.find((entry) => entry.id === userId);
      if (!targetUser) {
        return { ok: false, code: 404, error: "User not found." };
      }

      targetUser.failedLoginAttempts = 0;
      targetUser.lockedUntil = null;
      targetUser.status = "Active";

      return withAudit(store, { ok: true, user: sanitizeUser(targetUser) }, {
        actorId: authResult.user.id,
        action: "UNLOCK_ACCOUNT",
        targetId: userId,
        result: "SUCCESS",
        detail: "Admin restored account access"
      });
    },

    getAuditLogs(token) {
      const authResult = authorize(store, token, "VIEW_AUDIT_LOGS");
      if (!authResult.ok) {
        return authResult;
      }

      return {
        ok: true,
        logs: store.getState().auditEvents
      };
    },

    processFederatedInput(token, payload) {
      const authResult = validateSession(store, token);
      if (!authResult.ok) {
        return authResult;
      }

      const update = {
        timestamp: new Date().toISOString(),
        ...processLocalExpenseSignals(payload)
      };
      store.getState().federatedUpdates.push(update);

      return withAudit(store, { ok: true, update }, {
        actorId: authResult.user.id,
        action: "PROCESS_FEDERATED_INPUT",
        targetId: update.sourceId,
        result: "SUCCESS",
        detail: "Processed locally and prepared shareable parameters"
      });
    },

    aggregateFederatedUpdates(token) {
      const authResult = authorize(store, token, "MONITOR_SYSTEM");
      if (!authResult.ok) {
        return authResult;
      }

      const aggregation = aggregateUpdates(store.getState().federatedUpdates);
      return withAudit(store, { ok: true, aggregation }, {
        actorId: authResult.user.id,
        action: "AGGREGATE_FEDERATED_UPDATES",
        targetId: "federated-cluster",
        result: "SUCCESS",
        detail: `${aggregation.updateCount} updates aggregated`
      });
    },

    reset() {
      return store.reset();
    }
  };
}

module.exports = {
  createApp
};
