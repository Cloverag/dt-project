const crypto = require("crypto");

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createSeedData() {
  const now = new Date().toISOString();

  return {
    config: {
      managerApprovalThreshold: 5000,
      maxLoginAttempts: 3,
      sessionDurationMs: 60 * 60 * 1000
    },
    users: [
      {
        id: "u1",
        name: "Ananya Rao",
        email: "employee@company.com",
        passwordHash: hashPassword("password123"),
        role: "User",
        status: "Active",
        managerId: "u2",
        failedLoginAttempts: 0,
        lockedUntil: null
      },
      {
        id: "u2",
        name: "Rahul Mehta",
        email: "manager@company.com",
        passwordHash: hashPassword("password123"),
        role: "Manager",
        status: "Active",
        failedLoginAttempts: 0,
        lockedUntil: null
      },
      {
        id: "u3",
        name: "Priya Singh",
        email: "admin@company.com",
        passwordHash: hashPassword("password123"),
        role: "Admin",
        status: "Active",
        failedLoginAttempts: 0,
        lockedUntil: null
      }
    ],
    sessions: [],
    expenseRequests: [
      {
        id: "req1",
        requesterId: "u1",
        amount: 4200,
        category: "Travel",
        purpose: "Client meeting travel",
        department: "Sales",
        receiptUrl: "local://receipts/travel-042.pdf",
        status: "Pending Manager Review",
        assignedManagerId: "u2",
        escalationReason: null,
        rejectionReason: null,
        createdAt: now,
        updatedAt: now
      }
    ],
    approvals: [],
    auditEvents: [
      {
        id: "audit-seed",
        actorId: "system",
        action: "SEED_DATA_LOADED",
        targetId: "bootstrap",
        result: "SUCCESS",
        detail: "Initial demo data created",
        timestamp: now
      }
    ],
    federatedUpdates: []
  };
}

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function createStore() {
  let state = createSeedData();

  return {
    getState() {
      return state;
    },
    reset() {
      state = createSeedData();
      return cloneState(state);
    },
    hashPassword
  };
}

module.exports = {
  createStore,
  hashPassword
};
