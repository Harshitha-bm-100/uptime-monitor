// load express package
const express = require("express");
// create express app
const app = express();

//register route
app.get("/check", async function (req, res) {
  try {
    const websiteResponse = await fetch("https://example.com", {
      signal: AbortSignal.timeout(5000),
    });

    res.json({
      status: websiteResponse.ok ? "Up" : "Down",
      statusCode: websiteResponse.status,
    });
  } catch (error) {
    res.json({ status: "Down", statusCode: null });
  }
});

//start server

app.listen(3001, function () {
  console.log("Uptime Monitor is running on port 3001");
});