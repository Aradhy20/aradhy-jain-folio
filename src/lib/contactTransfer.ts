export const CONTACT_TRANSFER_EVENT = "portfolio:transfer-to-contact";

export interface ContactTransferDetail {
  message: string;
  service?: string;
}

export const CONTACT_SERVICE_OPTIONS = [
  "Website Development (Next.js / Corporate Portal)",
  "E-commerce & Marketplace Storefront (Amazon/Flipkart/Meesho)",
  "Technical SEO & Website Optimization",
  "AI Automation & Custom Python Workflows",
  "Power BI & Business Intelligence Dashboards",
  "Institutional & College Web Portals",
  "Free 20-Min Project Consultation",
  "Monthly Retainer & Ongoing Support",
] as const;

export function mapServiceToContactOption(serviceTitle?: string): string | undefined {
  if (!serviceTitle) return undefined;
  const normalized = serviceTitle.toLowerCase();

  if (CONTACT_SERVICE_OPTIONS.includes(serviceTitle as (typeof CONTACT_SERVICE_OPTIONS)[number])) {
    return serviceTitle;
  }
  if (normalized.includes("seo")) {
    return "Technical SEO & Website Optimization";
  }
  if (normalized.includes("e-commerce") || normalized.includes("ecommerce") || normalized.includes("marketplace")) {
    return "E-commerce & Marketplace Storefront (Amazon/Flipkart/Meesho)";
  }
  if (normalized.includes("ai") || normalized.includes("python") || normalized.includes("automation")) {
    return "AI Automation & Custom Python Workflows";
  }
  if (normalized.includes("power bi") || normalized.includes("analytics") || normalized.includes("data")) {
    return "Power BI & Business Intelligence Dashboards";
  }
  if (normalized.includes("institutional") || normalized.includes("college")) {
    return "Institutional & College Web Portals";
  }
  if (normalized.includes("consultation")) {
    return "Free 20-Min Project Consultation";
  }
  if (normalized.includes("retainer") || normalized.includes("support")) {
    return "Monthly Retainer & Ongoing Support";
  }
  if (normalized.includes("website") || normalized.includes("portal")) {
    return "Website Development (Next.js / Corporate Portal)";
  }
  return undefined;
}

export function dispatchContactTransfer(detail: ContactTransferDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ContactTransferDetail>(CONTACT_TRANSFER_EVENT, { detail }));
}
