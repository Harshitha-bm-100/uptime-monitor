// load express package
const express = require("express");
// create express app
const app = express();
const db = require("./db");
app.use(express.json());


async function checkWebsite(url) {
    const startedAt = performance.now();
    
    try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
    });

    return {
      status: response.ok ? "Up" : "Down",
      statusCode: response.status,
      responseTimeMs: Math.round(performance.now() - startedAt),
    };
  } catch (error) {
    return { status: "Down", statusCode: null };
  }
}

//register route
app.get("/check", async function (req, res) {
  const result = await checkWebsite("https://example.com");
  res.json(result);
});

app.get("/monitors", function (req, res) {
  const monitors = db.prepare("SELECT id, name, url FROM monitors").all();
  res.json(monitors);
});

//app.post("/monitors", function (req, res) {
//  res.json(req.body);
//});

app.post("/monitors", function (req, res) {
  const name = req.body?.name;
  const url = req.body?.url;

  if (typeof name !== "string" || !name.trim() ||
      typeof url !== "string" || !url.trim()) {
    return res.status(400).json({ error: "Name and URL are required" });
  }

  const insertMonitor = db.prepare(
    "INSERT INTO monitors (name, url) VALUES (?, ?)"
  );
  const result = insertMonitor.run(name, url);

  res.status(201).json({ id: result.lastInsertRowid, name, url });
});

app.get("/monitors/:id/checks", function (req, res) {
  const monitorId = req.params.id;

  const checks = db.prepare(
    "SELECT * FROM check_results WHERE monitor_id = ?"
  ).all(monitorId);

  res.json(checks);
});


async function checkAndSave(monitor) {
  const result = await checkWebsite(monitor.url);
  const checkedAt = new Date().toISOString();

  db.prepare(`
  INSERT INTO check_results (
    monitor_id, status, status_code, checked_at, response_time_ms
  ) VALUES (?, ?, ?, ?, ?)
`).run(monitor.id, result.status, result.statusCode, checkedAt, result.responseTimeMs);

  return result;
}

app.post("/monitors/:id/checks", async function (req, res) {
  const monitor = db.prepare(
    "SELECT id, url FROM monitors WHERE id = ?"
  ).get(req.params.id);

  if (!monitor) {
    return res.status(404).json({ error: "Monitor not found" });
  }

  const result = await checkAndSave(monitor);
  res.status(201).json(result);
});


async function checkAllMonitors() {
  try {
    const monitors = db.prepare("SELECT id, url FROM monitors").all();

    for (const monitor of monitors) {
      await checkAndSave(monitor);
    }
  } catch (error) {
  return {
    status: "Down",
    statusCode: null,
    responseTimeMs: null,
  };
  } finally {
    setTimeout(checkAllMonitors, 60_000);
  }
}


//start server
app.listen(3001, function () {
  console.log("Uptime Monitor is running on port 3001");
  checkAllMonitors(); // first call
});


