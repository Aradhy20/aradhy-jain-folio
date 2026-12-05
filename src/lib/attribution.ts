export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer?: string;
  landing_path?: string;
}

const STORAGE_KEY = "portfolio_attribution_v1";
const MAX_ATTR_LEN = 250;

function sanitizeAttr(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, MAX_ATTR_LEN);
}

/**
 * Captures UTM parameters, referrer, and landing path on the client.
 * Persists initial session attribution in sessionStorage when available.
 */
export function getAttributionData(): AttributionData {
  if (typeof window === "undefined") return {};

  let stored: AttributionData = {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      stored = JSON.parse(raw) as AttributionData;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }

  const params = new URLSearchParams(window.location.search);
  const current: AttributionData = {
    utm_source: sanitizeAttr(params.get("utm_source")) || stored.utm_source,
    utm_medium: sanitizeAttr(params.get("utm_medium")) || stored.utm_medium,
    utm_campaign: sanitizeAttr(params.get("utm_campaign")) || stored.utm_campaign,
    referrer: stored.referrer || sanitizeAttr(document.referrer),
    landing_path: stored.landing_path || sanitizeAttr(window.location.pathname),
  };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore sessionStorage restrictions
  }

  return current;
}
