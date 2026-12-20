const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendError(res, statusCode, message, details) {
  const error = { status: statusCode, message };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  sendJson(res, statusCode, { error });
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on("data", (chunk) => {
      if (aborted) return;

      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_SIZE) {
        aborted = true;
        reject(new HttpError(400, "Request body is too large (max 1 MB)"));
        req.destroy();
        return;
      }

      chunks.push(chunk);
    });

    req.on("end", () => {
      if (aborted) return;

      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        reject(new HttpError(400, "Request body must be a valid JSON object"));
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        reject(new HttpError(400, "Invalid JSON in request body"));
        return;
      }

      if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        reject(new HttpError(400, "Request body must be a JSON object"));
        return;
      }

      resolve(parsed);
    });

    req.on("error", (err) => {
      if (aborted) return;
      reject(err);
    });
  });
}

module.exports = {
  HttpError,
  sendJson,
  sendError,
  sendNoContent,
  parseBody,
};
