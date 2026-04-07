const http = require("http");
const { createApp } = require("./app");
const { createStore } = require("./store");

const app = createApp(createStore());
const port = process.env.PORT || 3000;

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload, null, 2));
}

function parseJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error("Request body must be valid JSON."));
      }
    });
    request.on("error", reject);
  });
}

function getToken(request) {
  const header = request.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

const routes = {
  "GET /health": async () => ({ status: 200, body: app.health() }),
  "GET /me": async (request) => {
    const result = app.me(getToken(request));
    return { status: result.code || 200, body: result };
  },
  "GET /dashboard": async (request) => {
    const result = app.getDashboard(getToken(request));
    return { status: result.code || 200, body: result };
  },
  "GET /audit-logs": async (request) => {
    const result = app.getAuditLogs(getToken(request));
    return { status: result.code || 200, body: result };
  },
  "POST /login": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.login(body);
    return { status: result.code || 200, body: result };
  },
  "POST /requests": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.submitExpense(getToken(request), body);
    return { status: result.code || 200, body: result };
  },
  "POST /requests/approve": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.approveRequest(getToken(request), body.requestId);
    return { status: result.code || 200, body: result };
  },
  "POST /requests/reject": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.rejectRequest(getToken(request), body.requestId, body.reason);
    return { status: result.code || 200, body: result };
  },
  "POST /requests/override": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.overrideRequest(getToken(request), body.requestId, body.reason);
    return { status: result.code || 200, body: result };
  },
  "POST /users/unlock": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.unlockAccount(getToken(request), body.userId);
    return { status: result.code || 200, body: result };
  },
  "POST /federated/process": async (request) => {
    const body = await parseJsonBody(request);
    const result = app.processFederatedInput(getToken(request), body);
    return { status: result.code || 200, body: result };
  },
  "POST /federated/aggregate": async (request) => {
    const result = app.aggregateFederatedUpdates(getToken(request));
    return { status: result.code || 200, body: result };
  }
};

const server = http.createServer(async (request, response) => {
  const key = `${request.method} ${request.url}`;
  const route = routes[key];

  if (!route) {
    sendJson(response, 404, {
      ok: false,
      error: "Route not found."
    });
    return;
  }

  try {
    const result = await route(request);
    sendJson(response, result.status, result.body);
  } catch (error) {
    sendJson(response, 400, {
      ok: false,
      error: error.message
    });
  }
});

if (require.main === module) {
  server.listen(port, () => {
    console.log(`Expense Approval Privacy System running on http://localhost:${port}`);
  });
}

module.exports = {
  app,
  server
};
