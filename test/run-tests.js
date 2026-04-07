const assert = require("node:assert/strict");
const { createApp } = require("../src/app");
const { createStore } = require("../src/store");

function setup() {
  return createApp(createStore());
}

function runTest(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (error) {
    console.error(`FAIL: ${name}`);
    console.error(error.stack);
    process.exitCode = 1;
  }
}

runTest("user can login and access own dashboard", () => {
  const app = setup();
  const login = app.login({
    email: "employee@company.com",
    password: "password123"
  });

  assert.equal(login.ok, true);
  const dashboard = app.getDashboard(login.session.token);
  assert.equal(dashboard.ok, true);
  assert.equal(dashboard.dashboard.role, "User");
});

runTest("missing expense data is blocked", () => {
  const app = setup();
  const login = app.login({
    email: "employee@company.com",
    password: "password123"
  });

  const result = app.submitExpense(login.session.token, {
    amount: 2000,
    category: "",
    purpose: "Cab bill",
    department: "Sales"
  });

  assert.equal(result.ok, false);
  assert.equal(result.code, 400);
});

runTest("manager can approve assigned request", () => {
  const app = setup();
  const login = app.login({
    email: "manager@company.com",
    password: "password123"
  });

  const result = app.approveRequest(login.session.token, "req1");
  assert.equal(result.ok, true);
  assert.equal(result.request.status, "Approved");
});

runTest("high value request is escalated instead of normal manager flow", () => {
  const app = setup();
  const userLogin = app.login({
    email: "employee@company.com",
    password: "password123"
  });
  const managerLogin = app.login({
    email: "manager@company.com",
    password: "password123"
  });

  const created = app.submitExpense(userLogin.session.token, {
    amount: 9000,
    category: "Travel",
    purpose: "International client meeting",
    department: "Sales"
  });

  assert.equal(created.ok, true);
  assert.equal(created.request.status, "Escalated to Admin");

  const approvalAttempt = app.approveRequest(managerLogin.session.token, created.request.id);
  assert.equal(approvalAttempt.ok, false);
  assert.equal(approvalAttempt.code, 409);
});

runTest("unauthorized user cannot view audit logs", () => {
  const app = setup();
  const login = app.login({
    email: "employee@company.com",
    password: "password123"
  });

  const result = app.getAuditLogs(login.session.token);
  assert.equal(result.ok, false);
  assert.equal(result.code, 403);
});

runTest("account locks after repeated failed login attempts", () => {
  const app = setup();

  app.login({ email: "employee@company.com", password: "wrong-1" });
  app.login({ email: "employee@company.com", password: "wrong-2" });
  const locked = app.login({ email: "employee@company.com", password: "wrong-3" });

  assert.equal(locked.ok, false);
  assert.equal(locked.code, 401);

  const blocked = app.login({
    email: "employee@company.com",
    password: "password123"
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.code, 423);
});

runTest("federated processing keeps raw data local and supports aggregation", () => {
  const app = setup();
  const userLogin = app.login({
    email: "employee@company.com",
    password: "password123"
  });
  const adminLogin = app.login({
    email: "admin@company.com",
    password: "password123"
  });

  const localUpdate = app.processFederatedInput(userLogin.session.token, {
    sourceId: "device-a",
    apiMetadata: {
      provider: "Google API",
      format: "JSON"
    },
    expenses: [
      { amount: 1200 },
      { amount: 7200 },
      { amount: 1800 }
    ]
  });

  assert.equal(localUpdate.ok, true);
  assert.equal(localUpdate.update.rawDataCentralized, false);

  const aggregation = app.aggregateFederatedUpdates(adminLogin.session.token);
  assert.equal(aggregation.ok, true);
  assert.equal(aggregation.aggregation.updateCount, 1);
});

if (!process.exitCode) {
  console.log("All tests passed.");
}
