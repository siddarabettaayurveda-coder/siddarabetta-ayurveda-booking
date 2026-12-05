import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const STORE_NAME = "siddarabetta-booking-availability";
const KEY = "unavailable-dates-and-times";
const emptySettings = () => ({
  dates: [],
  times: {},
  paymentButtonHidden: false,
  paymentLinksHidden: { bhim: false, gpay: false, phonepe: false },
  paymentControls: {
    main: { hidden: false, masked: false, locked: false },
    bhim: { hidden: false, masked: false, locked: false },
    gpay: { hidden: false, masked: false, locked: false },
    phonepe: { hidden: false, masked: false, locked: false },
  },
});

function normalizePaymentSettings(value) {
  const defaults = emptySettings();
  const incoming = value && typeof value === "object" ? value : {};
  const controls = incoming.paymentControls && typeof incoming.paymentControls === "object"
    ? incoming.paymentControls : null;
  const paymentControls = {};
  for (const key of ["main", "bhim", "gpay", "phonepe"]) {
    paymentControls[key] = {};
    for (const flag of ["hidden", "masked", "locked"]) {
      paymentControls[key][flag] = controls
        ? controls[key]?.[flag] === true
        : (flag === "hidden" && (key === "main"
            ? incoming.paymentButtonHidden === true
            : incoming.paymentLinksHidden?.[key] === true));
    }
  }
  return {
    paymentButtonHidden: paymentControls.main.hidden,
    paymentLinksHidden: {
      bhim: paymentControls.bhim.hidden,
      gpay: paymentControls.gpay.hidden,
      phonepe: paymentControls.phonepe.hidden,
    },
    paymentControls,
  };
}


// Availability blocks expire automatically using India Standard Time (IST).
function istNow() {
  return Date.now();
}
function timeExpiry(date, label) {
  const match = /^(ಬೆಳಿಗ್ಗೆ|ಮಧ್ಯಾಹ್ನ|ಸಂಜೆ|ರಾತ್ರಿ)\s*(\d{1,2}):(\d{2})$/.exec(label);
  if (!match) return Date.parse(`${date}T23:59:59+05:30`);
  const [, period, rawHour, rawMinute] = match;
  let hour = Number(rawHour);
  const minute = Number(rawMinute);
  if (period === "ಮಧ್ಯಾಹ್ನ") hour = hour === 12 ? 12 : hour + 12;
  else if (period === "ಸಂಜೆ") hour = hour === 12 ? 12 : hour + 12;
  else if (period === "ರಾತ್ರಿ") hour = hour === 12 ? 0 : hour + 12;
  return Date.parse(`${date}T${String(hour).padStart(2,"0")}:${String(minute).padStart(2,"0")}:00+05:30`);
}
function cleanExpiredBlocks(value) {
  const now = istNow();
  const dates = Array.isArray(value?.dates) ? value.dates.filter(d =>
    Date.parse(`${d}T23:59:59+05:30`) >= now
  ) : [];
  const times = {};
  for (const [date, slots] of Object.entries(value?.times || {})) {
    if (!Array.isArray(slots)) continue;
    const remaining = slots.filter(label => timeExpiry(date, label) >= now);
    if (remaining.length) times[date] = [...new Set(remaining)];
  }
  return { ...value, dates: [...new Set(dates)], times };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function passwordMatches(candidate, expected) {
  if (typeof candidate !== "string" || !expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function validSettings(value) {
  if (!value || !Array.isArray(value.dates) || !value.times || typeof value.times !== "object" || Array.isArray(value.times)) return false;
  const dateOK = value.dates.every(d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d));
  const timesOK = Object.entries(value.times).every(([d, slots]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(slots) && slots.length <= 100 && slots.every(t => typeof t === "string" && t.length <= 80));
  if (!dateOK || !timesOK || value.dates.length > 500) return false;

  if (value.paymentControls !== undefined) {
    if (!value.paymentControls || typeof value.paymentControls !== "object" || Array.isArray(value.paymentControls)) return false;
    for (const key of ["main", "bhim", "gpay", "phonepe"]) {
      const item = value.paymentControls[key];
      if (item !== undefined && (!item || typeof item !== "object" || Array.isArray(item))) return false;
      for (const flag of ["hidden", "masked", "locked"]) {
        if (item?.[flag] !== undefined && typeof item[flag] !== "boolean") return false;
      }
    }
  }
  if (value.paymentButtonHidden !== undefined && typeof value.paymentButtonHidden !== "boolean") return false;
  if (value.paymentLinksHidden !== undefined) {
    if (!value.paymentLinksHidden || typeof value.paymentLinksHidden !== "object" || Array.isArray(value.paymentLinksHidden)) return false;
    for (const key of ["bhim", "gpay", "phonepe"]) {
      if (value.paymentLinksHidden[key] !== undefined && typeof value.paymentLinksHidden[key] !== "boolean") return false;
    }
  }
  return true;
}

export default async (request) => {
  try {
    const store = getStore(STORE_NAME);
    if (request.method === "GET") {
      const stored = await store.get(KEY, { type: "json", consistency: "strong" }) || emptySettings();
      const cleaned = cleanExpiredBlocks(stored);
      if (JSON.stringify(cleaned.dates) !== JSON.stringify(stored.dates || []) ||
          JSON.stringify(cleaned.times) !== JSON.stringify(stored.times || {})) {
        await store.setJSON(KEY, { ...cleaned, ...normalizePaymentSettings(cleaned) });
      }
      return json({ ...cleaned, ...normalizePaymentSettings(cleaned) });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const expected = process.env.ADMIN_PASSWORD;
    if (!expected || expected.length < 12) return json({ error: "Admin password is not configured. Set ADMIN_PASSWORD in Netlify." }, 503);
    const supplied = request.headers.get("x-admin-password") || "";
    if (!passwordMatches(supplied, expected)) return json({ error: "Unauthorized" }, 401);

    const body = await request.json();
    if (body.action === "verify") {
      const stored = await store.get(KEY, { type: "json", consistency: "strong" }) || emptySettings();
      const cleaned = cleanExpiredBlocks(stored);
      if (JSON.stringify(cleaned.dates) !== JSON.stringify(stored.dates || []) ||
          JSON.stringify(cleaned.times) !== JSON.stringify(stored.times || {})) {
        await store.setJSON(KEY, { ...cleaned, ...normalizePaymentSettings(cleaned) });
      }
      const settings = { ...cleaned, ...normalizePaymentSettings(cleaned) };
      return json({ ok: true, settings });
    }
    if (body.action !== "save" || !validSettings(body.settings)) return json({ error: "Invalid settings" }, 400);
    const paymentSettings = normalizePaymentSettings(body.settings);
    const cleaned = cleanExpiredBlocks({
      dates: [...new Set(body.settings.dates)],
      times: body.settings.times,
      ...paymentSettings,
    });
    await store.setJSON(KEY, cleaned);
    const stored = await store.get(KEY, { type: "json", consistency: "strong" }) || emptySettings();
    const saved = { ...stored, ...normalizePaymentSettings(stored) };
    return json({ ok: true, settings: saved });
  } catch (error) {
    console.error("availability function error", error);
    return json({ error: "Server error. Please try again." }, 500);
  }
};
