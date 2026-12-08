const http = require("node:http");
const { timingSafeEqual } = require("node:crypto");

const MAX_BODY_BYTES = 32 * 1024;
const MAX_DISCORD_CHARS = 2000;
const ENDPOINT_PATH = "/send-job-summary";
const PORT = 3000;
const HOST = "0.0.0.0";

class RequestError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(response, statusCode, body, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...headers
  });
  response.end(JSON.stringify(body));
}

function sendError(response, statusCode, message, error, headers = {}) {
  if (error) {
    console.error(`[send-job-summary] ${statusCode}: ${message}`, error);
  } else {
    console.error(`[send-job-summary] ${statusCode}: ${message}`);
  }
  sendJson(response, statusCode, { error: message }, headers);
}

function isAuthorized(request, token) {
  const apiKey = request.headers["x-api-key"];
  const bearer = request.headers.authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  const providedToken = typeof apiKey === "string" ? apiKey : bearer;
  if (!providedToken) return false;

  const provided = Buffer.from(providedToken);
  const expected = Buffer.from(token);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];

    request.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
      } else if (!tooLarge) {
        chunks.push(chunk);
      }
    });

    request.on("end", () => {
      if (tooLarge) {
        reject(new RequestError(413, "Request body is too large."));
        return;
      }

      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new RequestError(400, "Request body must be valid JSON."));
      }
    });

    request.on("error", reject);
  });
}

function splitContent(content) {
  const chunks = [];
  let chunk = "";

  for (const character of content) {
    if (chunk.length + character.length > MAX_DISCORD_CHARS) {
      chunks.push(chunk);
      chunk = "";
    }
    chunk += character;
  }

  if (chunk) chunks.push(chunk);
  return chunks;
}

async function handleRequest(request, response, bot, token) {
  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (pathname !== ENDPOINT_PATH) {
    sendError(response, 404, "Route not found.");
    return;
  }

  if (request.method !== "POST") {
    sendError(response, 405, "Method not allowed.", null, { Allow: "POST" });
    return;
  }

  if (!isAuthorized(request, token)) {
    sendError(response, 401, "Invalid or missing API token.");
    return;
  }

  const contentType = request.headers["content-type"]?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    sendError(response, 400, "Content-Type must be application/json.");
    return;
  }

  const payload = await readJsonBody(request);
  const channelId = typeof payload?.channelId === "string" ? payload.channelId.trim() : "";
  const content = typeof payload?.content === "string" ? payload.content.trim() : "";
  if (!/^\d{17,20}$/.test(channelId) || !content) {
    sendError(response, 400, "JSON body must contain a valid channelId and non-empty content.");
    return;
  }

  if (!bot.isReady()) {
    sendError(response, 500, "Discord client is not ready.");
    return;
  }

  let channel;
  try {
    channel = await bot.channels.fetch(channelId);
  } catch (error) {
    const notFound = error.code === 10003;
    sendError(
      response,
      notFound ? 404 : 500,
      notFound ? "Discord channel not found." : "Failed to fetch Discord channel.",
      error
    );
    return;
  }

  if (!channel) {
    sendError(response, 404, "Discord channel not found.");
    return;
  }
  if (!channel.isTextBased() || typeof channel.send !== "function") {
    sendError(response, 400, "channelId must refer to a text-based channel.");
    return;
  }

  try {
    for (const chunk of splitContent(content)) {
      await channel.send({
        content: chunk,
        allowedMentions: { parse: [] }
      });
    }
  } catch (error) {
    sendError(response, 500, "Failed to send content to Discord.", error);
    return;
  }

  sendJson(response, 200, { ok: true });
}

function startJobSummaryEndpoint(bot) {
  const token = process.env.JOB_SUMMARY_TOKEN;
  if (!token || Buffer.byteLength(token, "utf8") < 32) {
    console.error("Job summary endpoint disabled: JOB_SUMMARY_TOKEN must be at least 32 bytes.");
    return null;
  }

  const server = http.createServer((request, response) => {
    handleRequest(request, response, bot, token).catch(error => {
      const statusCode = error.statusCode || 500;
      sendError(
        response,
        statusCode,
        error.message || "Internal server error.",
        error
      );
    });
  });

  server.on("error", error => {
    console.error("[send-job-summary] HTTP server error:", error);
  });
  server.listen(PORT, HOST, () => {
    console.log(`Job summary endpoint listening on http://${HOST}:${PORT}${ENDPOINT_PATH}`);
  });

  return server;
}

module.exports = { startJobSummaryEndpoint };
