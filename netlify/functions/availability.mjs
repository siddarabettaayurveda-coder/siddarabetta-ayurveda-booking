
import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const STORE_NAME = "siddarabetta-booking-availability";
const KEY = "unavailable-dates-and-times";
const emptySettings = () => ({ dates: [], times: {} });

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function passwordMatches(candidate, expected) {
  if (typeof candidate !== "string" || !expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function validSettings(value) {
  if (!value || !Array.isArray(value.dates) ||
      !value.times || typeof value.times !== "object" ||
      Array.isArray(value.times)) return false;

  const dateOK = value.dates.every(
    d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)
  );

  const timesOK = Object.entries(value.times).every(
    ([d, slots]) => /^\d{4}-\d{2}-\d{2}$/.test(d) &&
      Array.isArray(slots) && slots.length <= 100 &&
      slots.every(t => typeof t === "string" && t.length <= 80)
  );

  return dateOK && timesOK && value.dates.length <= 500;
}

export default async (request) => {
  try {
    const store = getStore(STORE_NAME);

    if (request.method === "GET") {
      const settings = await store.get(KEY, {
        type: "json",
        consistency: "strong"
      }) || emptySettings();
      return json(settings);
    }

    if (request.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    const expected = process.env.ADMIN_PASSWORD;

    if (!expected || expected.length < 12)
      return json({
        error: "Admin password is not configured. Set ADMIN_PASSWORD in Netlify."
      }, 503);

    const supplied = request.headers.get("x-admin-password") || "";

    if (!passwordMatches(supplied, expected))
      return json({ error: "Unauthorized" }, 401);

    const body = await request.json();

    if (body.action === "verify") {
      const settings = await store.get(KEY, {
        type: "json",
        consistency: "strong"
      }) || emptySettings();

      return json({ ok: true, settings });
    }

    if (body.action !== "save" || !validSettings(body.settings))
      return json({ error: "Invalid settings" }, 400);

    await store.setJSON(KEY, {
      dates: [...new Set(body.settings.dates)],
      times: body.settings.times
    }, { onlyIfMatch: undefined });

    const saved = await store.get(KEY, {
      type: "json",
      consistency: "strong"
    }) || emptySettings();

    return json({ ok: true, settings: saved });

  } catch (error) {
    console.error("availability function error", error);
    return json({ error: "Server error. Please try again." }, 500);
  }
};
