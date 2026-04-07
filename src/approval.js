const REQUEST_STATUSES = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  PENDING_MANAGER: "Pending Manager Review",
  ESCALATED: "Escalated to Admin",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  RETURNED: "Returned for Correction",
  LOCKED: "Locked"
};

function validateExpensePayload(payload) {
  const missingFields = [];
  const requiredFields = ["amount", "category", "purpose", "department"];

  for (const field of requiredFields) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === "") {
      missingFields.push(field);
    }
  }

  if (typeof payload.amount !== "number" || Number.isNaN(payload.amount) || payload.amount <= 0) {
    return {
      ok: false,
      error: "Amount must be a positive number.",
      missingFields
    };
  }

  if (missingFields.length > 0) {
    return {
      ok: false,
      error: `Missing required fields: ${missingFields.join(", ")}.`,
      missingFields
    };
  }

  return { ok: true };
}

function createExpenseRequest(state, requester, payload) {
  const timestamp = new Date().toISOString();
  const id = `req-${state.expenseRequests.length + 1}`;
  const requiresEscalation = payload.amount > state.config.managerApprovalThreshold || Boolean(payload.policyRisk === "HIGH");

  const request = {
    id,
    requesterId: requester.id,
    amount: payload.amount,
    category: payload.category,
    purpose: payload.purpose,
    department: payload.department,
    receiptUrl: payload.receiptUrl || null,
    status: requiresEscalation ? REQUEST_STATUSES.ESCALATED : REQUEST_STATUSES.PENDING_MANAGER,
    assignedManagerId: requester.managerId || null,
    escalationReason: requiresEscalation
      ? payload.amount > state.config.managerApprovalThreshold
        ? "Budget threshold exceeded"
        : "Policy risk score is high"
      : null,
    rejectionReason: null,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  state.expenseRequests.push(request);
  return request;
}

function approveRequest(state, request, managerUser) {
  if (request.status === REQUEST_STATUSES.ESCALATED) {
    return {
      ok: false,
      code: 409,
      error: "This request is escalated and must be handled by an admin."
    };
  }

  if (request.assignedManagerId !== managerUser.id) {
    return {
      ok: false,
      code: 403,
      error: "Manager is not assigned to this request."
    };
  }

  request.status = REQUEST_STATUSES.APPROVED;
  request.updatedAt = new Date().toISOString();
  return { ok: true, request };
}

function rejectRequest(state, request, managerUser, reason) {
  if (request.assignedManagerId !== managerUser.id) {
    return {
      ok: false,
      code: 403,
      error: "Manager is not assigned to this request."
    };
  }

  request.status = REQUEST_STATUSES.REJECTED;
  request.rejectionReason = reason || "Rejected by manager";
  request.updatedAt = new Date().toISOString();
  return { ok: true, request };
}

function overrideRequest(state, request, adminUser, reason) {
  request.status = REQUEST_STATUSES.APPROVED;
  request.updatedAt = new Date().toISOString();
  request.overrideReason = reason || "Approved by admin override";
  request.overrideBy = adminUser.id;
  return { ok: true, request };
}

module.exports = {
  REQUEST_STATUSES,
  approveRequest,
  createExpenseRequest,
  overrideRequest,
  rejectRequest,
  validateExpensePayload
};
