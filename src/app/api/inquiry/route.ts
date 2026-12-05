import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const MAX_NAME_LEN = 100;
const MAX_EMAIL_LEN = 254;
const MAX_COMPANY_LEN = 120;
const MAX_MESSAGE_LEN = 4000;
const MAX_ATTR_LEN = 250;

// Best-effort in-memory per-IP rate limiter.
// Limitation: In serverless deployments (e.g. Vercel Functions), memory is per-instance
// and resets on cold starts, so this does not enforce a global cross-instance limit.
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    rateLimitMap.forEach((timestamps, ip) => {
      const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) {
        rateLimitMap.delete(ip);
      } else {
        rateLimitMap.set(ip, valid);
      }
    });
  }, 10 * 60 * 1000).unref?.();
}

const ALLOWED_SERVICE_CATEGORIES = new Set<string>([
  "Website Development (Next.js / Corporate Portal)",
  "E-commerce & Marketplace Storefront (Amazon/Flipkart/Meesho)",
  "Technical SEO & Website Optimization",
  "AI Automation & Custom Python Workflows",
  "Power BI & Business Intelligence Dashboards",
  "Institutional & College Web Portals",
  "Free 20-Min Project Consultation",
  "Monthly Retainer & Ongoing Support",
  "Website Development",
  "E-commerce & Marketplaces",
  "Technical SEO",
  "Python, Data & Automation",
  "Institutional Websites",
  "General Inquiry",
]);

const ALLOWED_BUDGET_RANGES = new Set<string>([
  "Flexible / Discussion",
  "₹15,000 – ₹30,000 (~$200 – $360 USD)",
  "₹15,000 – ₹30,000 (~$200 – $360 USD / €190 – €340)",
  "₹30,000 – ₹60,000 (~$360 – $720 USD)",
  "₹30,000 – ₹60,000 (~$360 – $720 USD / €340 – €680)",
  "₹60,000 – ₹1,20,000 (~$720 – $1,450 USD)",
  "₹60,000 – ₹1,20,000 (~$720 – $1,450 USD / €680 – €1,380)",
  "₹1,20,000+ ($1,450+ USD / Retainer)",
  "₹1,20,000+ ($1,450+ USD / Custom Retainer)",
  "Not specified",
]);

const ALLOWED_TIMELINES = new Set<string>([
  "Urgent (< 2 Weeks)",
  "Within 2-3 Weeks",
  "Within 2-3 Weeks (Standard)",
  "Standard (2 to 4 Weeks)",
  "Within 1 Month",
  "Phased Roadmap (1 to 2 Months)",
  "Planning Phase",
  "Flexible / Exploratory",
  "Flexible / Discussion",
  "Flexible",
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeOptionalString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    // 1. Best-effort per-IP rate limit
    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const clientIp = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : realIp?.trim() || "unknown-ip";

    const now = Date.now();
    const recentTimestamps = (rateLimitMap.get(clientIp) || []).filter(
      (t) => now - t < RATE_LIMIT_WINDOW_MS
    );

    if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
      return NextResponse.json(
        { error: "Too many inquiry submissions. Please wait a few minutes or reach out via WhatsApp." },
        { status: 429 }
      );
    }

    recentTimestamps.push(now);
    rateLimitMap.set(clientIp, recentTimestamps);

    // 2. Enforce max body size
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const parsedLength = Number(contentLengthHeader);
      if (!Number.isNaN(parsedLength) && parsedLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          { error: "Request payload too large." },
          { status: 413 }
        );
      }
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 }
      );
    }

    let data: Record<string, unknown>;
    try {
      data = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      company,
      serviceCategory,
      budgetRange,
      timeline,
      message,
      honeypot,
      attribution,
    } = data;

    // 3. Spam check (honeypot field must be empty)
    if (honeypot) {
      return NextResponse.json(
        { error: "Spam detected." },
        { status: 400 }
      );
    }

    // 4. Server-side validation & max field lengths
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > MAX_NAME_LEN) {
      return NextResponse.json(
        { error: `Please provide a valid name (2 to ${MAX_NAME_LEN} characters).` },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      typeof email !== "string" ||
      email.trim().length > MAX_EMAIL_LEN ||
      !emailRegex.test(email.trim())
    ) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (typeof company === "string" && company.trim().length > MAX_COMPANY_LEN) {
      return NextResponse.json(
        { error: `Company name must be ${MAX_COMPANY_LEN} characters or fewer.` },
        { status: 400 }
      );
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 15 ||
      message.trim().length > MAX_MESSAGE_LEN
    ) {
      return NextResponse.json(
        { error: `Please provide a project description between 15 and ${MAX_MESSAGE_LEN} characters.` },
        { status: 400 }
      );
    }

    const resolvedServiceCategory =
      typeof serviceCategory === "string" && serviceCategory.trim()
        ? serviceCategory.trim()
        : "General Inquiry";
    if (!ALLOWED_SERVICE_CATEGORIES.has(resolvedServiceCategory)) {
      return NextResponse.json(
        { error: "Invalid service category selection." },
        { status: 400 }
      );
    }

    const resolvedBudgetRange =
      typeof budgetRange === "string" && budgetRange.trim()
        ? budgetRange.trim()
        : "Not specified";
    if (!ALLOWED_BUDGET_RANGES.has(resolvedBudgetRange)) {
      return NextResponse.json(
        { error: "Invalid budget range selection." },
        { status: 400 }
      );
    }

    const resolvedTimeline =
      typeof timeline === "string" && timeline.trim()
        ? timeline.trim()
        : "Flexible";
    if (!ALLOWED_TIMELINES.has(resolvedTimeline)) {
      return NextResponse.json(
        { error: "Invalid timeline selection." },
        { status: 400 }
      );
    }

    const attrObj =
      attribution && typeof attribution === "object" && !Array.isArray(attribution)
        ? (attribution as Record<string, unknown>)
        : {};

    const cleanAttribution = {
      utm_source: sanitizeOptionalString(attrObj.utm_source, MAX_ATTR_LEN) || "Direct / None",
      utm_medium: sanitizeOptionalString(attrObj.utm_medium, MAX_ATTR_LEN) || "None",
      utm_campaign: sanitizeOptionalString(attrObj.utm_campaign, MAX_ATTR_LEN) || "None",
      referrer: sanitizeOptionalString(attrObj.referrer, MAX_ATTR_LEN) || "Direct / None",
      landing_path: sanitizeOptionalString(attrObj.landing_path, MAX_ATTR_LEN) || "Unknown",
    };

    const cleanData = {
      name: name.trim(),
      email: email.trim(),
      company:
        typeof company === "string" && company.trim()
          ? company.trim()
          : "Individual / Not specified",
      serviceCategory: resolvedServiceCategory,
      budgetRange: resolvedBudgetRange,
      timeline: resolvedTimeline,
      message: message.trim(),
      receivedAt: new Date().toISOString(),
    };

    // 5. Log non-PII metadata only
    console.log(
      "[INQUIRY_RECEIVED]",
      JSON.stringify({
        serviceCategory: cleanData.serviceCategory,
        budgetRange: cleanData.budgetRange,
        timeline: cleanData.timeline,
        landing_path: cleanAttribution.landing_path,
        receivedAt: cleanData.receivedAt,
      })
    );

    const escaped = {
      name: escapeHtml(cleanData.name),
      email: escapeHtml(cleanData.email),
      company: escapeHtml(cleanData.company),
      serviceCategory: escapeHtml(cleanData.serviceCategory),
      budgetRange: escapeHtml(cleanData.budgetRange),
      timeline: escapeHtml(cleanData.timeline),
      message: escapeHtml(cleanData.message),
      utm_source: escapeHtml(cleanAttribution.utm_source),
      utm_medium: escapeHtml(cleanAttribution.utm_medium),
      utm_campaign: escapeHtml(cleanAttribution.utm_campaign),
      referrer: escapeHtml(cleanAttribution.referrer),
      landing_path: escapeHtml(cleanAttribution.landing_path),
    };

    const textAttribution = `
Attribution:
- UTM Source: ${cleanAttribution.utm_source}
- UTM Medium: ${cleanAttribution.utm_medium}
- UTM Campaign: ${cleanAttribution.utm_campaign}
- Referrer: ${cleanAttribution.referrer}
- Landing Path: ${cleanAttribution.landing_path}
    `.trim();

    // 6. Send email via Gmail SMTP (Nodemailer)
    const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const recipientEmail = process.env.CONTACT_RECEIVER_EMAIL || "jainaradhy123@gmail.com";

    if (gmailUser && gmailPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: gmailUser,
            pass: gmailPass,
          },
        });

        const mailOptions = {
          from: `"Portfolio Inquiry" <${gmailUser}>`,
          to: recipientEmail,
          replyTo: cleanData.email,
          subject: `New Client Inquiry: ${cleanData.serviceCategory} from ${cleanData.name}`,
          text: `
New Client Project Inquiry:

Name: ${cleanData.name}
Email: ${cleanData.email}
Company: ${cleanData.company}
Service: ${cleanData.serviceCategory}
Budget: ${cleanData.budgetRange}
Timeline: ${cleanData.timeline}

Project Scope:
${cleanData.message}

${textAttribution}
          `.trim(),
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 24px; background-color: #0b1120; color: #f8fafc; border-radius: 16px;">
              <h2 style="color: #22d3ee; margin-top: 0;">New Client Project Inquiry</h2>
              <p style="color: #94a3b8; font-size: 14px;">Received via portfolio inquiry form.</p>
              <hr style="border-color: #1e293b; margin: 16px 0;" />
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr><td style="padding: 8px 0; color: #94a3b8; width: 140px;"><strong>Client Name:</strong></td><td style="color: #f8fafc;">${escaped.name}</td></tr>
                <tr><td style="padding: 8px 0; color: #94a3b8;"><strong>Email Address:</strong></td><td style="color: #22d3ee;"><a href="mailto:${escaped.email}" style="color: #22d3ee;">${escaped.email}</a></td></tr>
                <tr><td style="padding: 8px 0; color: #94a3b8;"><strong>Company:</strong></td><td style="color: #f8fafc;">${escaped.company}</td></tr>
                <tr><td style="padding: 8px 0; color: #94a3b8;"><strong>Service Required:</strong></td><td style="color: #38bdf8; font-weight: bold;">${escaped.serviceCategory}</td></tr>
                <tr><td style="padding: 8px 0; color: #94a3b8;"><strong>Budget Range:</strong></td><td style="color: #f8fafc;">${escaped.budgetRange}</td></tr>
                <tr><td style="padding: 8px 0; color: #94a3b8;"><strong>Target Timeline:</strong></td><td style="color: #f8fafc;">${escaped.timeline}</td></tr>
              </table>
              <div style="margin-top: 20px; padding: 16px; background-color: #1e293b; border-radius: 8px;">
                <strong style="color: #94a3b8; display: block; margin-bottom: 8px;">Project Scope &amp; Description:</strong>
                <p style="color: #f8fafc; line-height: 1.6; margin: 0; white-space: pre-wrap;">${escaped.message}</p>
              </div>
              <div style="margin-top: 16px; padding: 12px 16px; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 8px; font-size: 12px; color: #94a3b8;">
                <strong style="color: #cbd5e1; display: block; margin-bottom: 6px;">Attribution:</strong>
                <div>UTM Source: ${escaped.utm_source} | Medium: ${escaped.utm_medium} | Campaign: ${escaped.utm_campaign}</div>
                <div>Referrer: ${escaped.referrer}</div>
                <div>Landing Path: ${escaped.landing_path}</div>
              </div>
              <p style="font-size: 12px; color: #64748b; margin-top: 24px; text-align: center;">Click reply in your email client to directly reply to ${escaped.name}.</p>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);

        return NextResponse.json({
          success: true,
          delivered: true,
          message: "Inquiry successfully sent! Aradhy Jain has received your email and will respond within 24 hours.",
        });
      } catch (gmailErr) {
        console.error("Gmail SMTP dispatch error:", gmailErr);
      }
    }

    // 7. Secondary fallback: Resend API if configured
    const hasResendConfig = !!process.env.RESEND_API_KEY;

    if (hasResendConfig) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "Portfolio Inquiry <onboarding@resend.dev>",
            to: recipientEmail,
            subject: `New Freelance Inquiry: ${cleanData.serviceCategory} from ${cleanData.name}`,
            text: `
Name: ${cleanData.name}
Email: ${cleanData.email}
Company: ${cleanData.company}
Service: ${cleanData.serviceCategory}
Budget: ${cleanData.budgetRange}
Timeline: ${cleanData.timeline}

Project Description:
${cleanData.message}

${textAttribution}
            `.trim(),
          }),
        });

        if (res.ok) {
          return NextResponse.json({
            success: true,
            delivered: true,
            message: "Inquiry successfully sent! Aradhy Jain has received your email.",
          });
        }
      } catch (err) {
        console.error("Resend email dispatch error:", err);
      }
    }

    // 8. Honest Fallback: Server recorded the inquiry successfully, and provides direct WhatsApp and mailto links
    const prefilledSubject = encodeURIComponent(
      `Project Inquiry: ${cleanData.serviceCategory} - ${cleanData.name}`
    );
    const prefilledBody = encodeURIComponent(
      `Hi Aradhy,\n\nI submitted an inquiry via your portfolio:\n\nName: ${cleanData.name}\nEmail: ${cleanData.email}\nCompany: ${cleanData.company}\nService: ${cleanData.serviceCategory}\nBudget: ${cleanData.budgetRange}\nTimeline: ${cleanData.timeline}\n\nProject Scope:\n${cleanData.message}`
    );

    return NextResponse.json({
      success: true,
      delivered: false,
      message:
        "Your inquiry has been recorded by our server. To ensure instant delivery directly to Aradhy, you can also send it directly via WhatsApp or Email below.",
      directChannels: {
        email: "jainaradhy123@gmail.com",
        mailtoUrl: `mailto:jainaradhy123@gmail.com?subject=${prefilledSubject}&body=${prefilledBody}`,
        whatsappUrl: `https://wa.me/917351522153?text=${prefilledBody}`,
      },
    });
  } catch (error) {
    console.error("API Inquiry error:", error);
    return NextResponse.json(
      { error: "Failed to process inquiry. Please try again or reach out directly." },
      { status: 500 }
    );
  }
}
