const http = require("http");
const { routeRequest } = require("./router");
const { HttpError, sendError } = require("./utils");

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const startTime = Date.now();
  let logPath = req.url || "/";

  res.on("finish", () => {
    const durationMs = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] ${req.method} ${logPath} ${res.statusCode} ${durationMs}ms`,
    );
  });

  try {
    const parsedUrl = new URL(req.url || "/", "http://localhost");
    logPath = parsedUrl.pathname;
    await routeRequest(req, res, parsedUrl);
  } catch (err) {
    if (res.headersSent) {
      res.end();
      return;
    }

    if (err instanceof HttpError) {
      sendError(res, err.status, err.message, err.details);
      return;
    }

    console.error("Unhandled server error:", err);
    sendError(res, 500, "Internal server error");
  }
});

server.on("error", (err) => {
  console.error("Server failed to start:", err.message);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
