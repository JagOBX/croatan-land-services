const { sql } = require("./db");

const TO_EMAIL = "croatanlandservices@hotmail.com";
const ALLOWED_SERVICES = [
  "Excavation",
  "Grading",
  "Land Clearing",
  "Tree Removal",
  "Stump Grinding",
  "Demolition",
  "Gravel Driveways",
  "Debris Removal",
  "Site Preparation",
];
const MAX_BODY_BYTES = 20_000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;
const hits = new Map();

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  return forwarded || req.socket?.remoteAddress || "unknown";
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function clean(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone(value) {
  return value.replace(/\D/g, "").length >= 10;
}

function parseServices(value) {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  const unique = [];
  for (const item of list) {
    const name = clean(item, 40);
    if (ALLOWED_SERVICES.includes(name) && !unique.includes(name)) unique.push(name);
  }
  return unique;
}

function validate(payload) {
  const lead = {
    name: clean(payload.name, 120),
    phone: clean(payload.phone, 40),
    email: clean(payload.email, 160).toLowerCase(),
    location: clean(payload.location, 200),
    details: String(payload.details || "").trim().slice(0, 4000),
    services: parseServices(payload.services),
    company: clean(payload.company, 120),
  };

  if (lead.company) {
    return { honeypot: true, lead };
  }
  if (!lead.name || !lead.phone || !lead.email || !lead.location || !lead.details) {
    return { error: "Please fill in your name, phone, email, property location, and project details." };
  }
  if (!isPhone(lead.phone)) {
    return { error: "Please enter a phone number with at least 10 digits." };
  }
  if (!isEmail(lead.email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!lead.services.length) {
    return { error: "Please choose at least one service." };
  }
  return { lead };
}

function leadText(lead) {
  return [
    "New free estimate request for Croatan Land Services",
    "",
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Service needed: ${lead.services.join(", ")}`,
    `Property location: ${lead.location}`,
    "",
    "Project details:",
    lead.details,
  ].join("\n");
}

async function storeLead(lead) {
  const rows = await sql(
    `insert into estimate_leads (name, phone, email, services, location, details)
     values ($1, $2, $3, $4, $5, $6)
     returning id`,
    [lead.name, lead.phone, lead.email, lead.services.join(", "), lead.location, lead.details],
  );
  return rows[0]?.id ?? null;
}

async function markDelivery(id, delivered, error) {
  if (!id) return;
  await sql(
    `update estimate_leads
     set email_delivered = $2, email_error = $3
     where id = $1`,
    [id, delivered, error],
  );
}

async function sendLeadEmail(lead) {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!apiKey) {
    return { delivered: false, error: "email_unconfigured" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Croatan Land Services <beth.t@example.com>";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [TO_EMAIL],
        reply_to: lead.email,
        subject: `Free estimate request from ${lead.name}`,
        text: leadText(lead),
      }),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok && body && body.id) {
      return { delivered: true, error: null };
    }
    return { delivered: false, error: "email_rejected" };
  } catch {
    return { delivered: false, error: "email_failed" };
  } finally {
    clearTimeout(timer);
  }
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("too_large");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  return JSON.parse(raw);
}

async function handleEstimate(req) {
  if (req.method !== "POST") {
    return { status: 405, body: { ok: false, error: "Method not allowed." } };
  }

  let payload;
  try {
    payload = await readJson(req);
  } catch (error) {
    if (error.status === 413) {
      return { status: 413, body: { ok: false, error: "That request is too large." } };
    }
    return { status: 400, body: { ok: false, error: "Please send the estimate details as JSON." } };
  }

  const checked = validate(payload || {});
  if (checked.honeypot) {
    return { status: 200, body: { ok: true, delivered: false, stored: false } };
  }
  if (checked.error) {
    return { status: 400, body: { ok: false, error: checked.error } };
  }

  const ip = clientIp(req);
  if (rateLimited(ip)) {
    return { status: 429, body: { ok: false, error: "Please wait a few minutes and try again, or call (252) 202-2264." } };
  }

  const lead = checked.lead;
  let stored = false;
  let leadId = null;
  try {
    leadId = await storeLead(lead);
    stored = Boolean(leadId);
  } catch (error) {
    stored = false;
    console.error("estimate lead store failed");
  }

  const email = await sendLeadEmail(lead);
  if (stored) {
    try {
      await markDelivery(leadId, email.delivered, email.error);
    } catch {
      // The lead is already stored; delivery status is secondary.
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      delivered: email.delivered === true,
      stored,
    },
  };
}

module.exports = {
  handleEstimate,
  TO_EMAIL,
};
