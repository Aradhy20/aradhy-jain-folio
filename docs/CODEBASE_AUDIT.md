# Codebase Audit Report

**Repository:** `aradhy-jain-folio` (`portfolio` v0.1.0)  
**Audit Date:** 2026-12-05  
**Scope & Constraints:** Read-only inspection of source files and configuration (excluding `.env*` files, network calls, package installation, and edits to existing files).

---

## 1. Framework, Runtime & Build Configuration

- **Framework:** Next.js `14.2.16` using the **App Router** (`src/app/`), with `reactStrictMode: true` and `poweredByHeader: false` in [`next.config.mjs`](file:///Volumes/DevDrive/aradhy%20portfolio/next.config.mjs).
- **Language:** TypeScript `^5` with `"strict": true` in [`tsconfig.json`](file:///Volumes/DevDrive/aradhy%20portfolio/tsconfig.json) and path alias `@/*` mapped to `./src/*`.
- **Styling:** Tailwind CSS `^3.4.1` with `darkMode: ["class"]` ([`tailwind.config.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/tailwind.config.ts)) and PostCSS `^8`.
- **Security Headers (`next.config.mjs`):** Applied globally to `/(.*)`:
  - `X-Frame-Options: SAMEORIGIN`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **NPM Scripts (`package.json`):** `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`next lint`).

---

## 2. Dependencies (`package.json`)

### Production Dependencies
| Package | Version | Observed Role |
|:---|:---|:---|
| `next` | `14.2.16` | App Router framework, SSG, API routes, `next/image`, `next/font`, `next/script` |
| `react` / `react-dom` | `^18` | UI library |
| `@next/third-parties` | `^14.2.16` | `GoogleAnalytics` and `GoogleTagManager` components |
| `@vercel/analytics` | `^2.0.1` | Vercel Web Analytics (`<Analytics />`) |
| `@vercel/speed-insights` | `^2.0.0` | Vercel Speed Insights (`<SpeedInsights />`) |
| `framer-motion` | `^12.38.0` | Animations and transitions |
| `lucide-react` | `^1.8.0` | UI icon set |
| `react-icons` | `^5.6.0` | Additional icons (e.g., `FaGithub`) |
| `next-themes` | `^0.4.6` | Light/dark theme switching (`ThemeProvider`) |
| `nodemailer` | `^10.1.2` | Gmail SMTP email dispatch in `/api/inquiry` |
| `three` | `^0.186.1` | 3D WebGL canvas (`ThreeCanvas.tsx`) |
| `@types/three` | `^0.186.0` | TypeScript types for `three` (listed in `dependencies`) |
| `clsx` | `^2.1.1` | Conditional className utility |
| `tailwind-merge` | `^3.5.0` | Tailwind class deduplication |

### Dev Dependencies
- `typescript` (`^5`), `@types/node` (`^20`), `@types/react` (`^18`), `@types/react-dom` (`^18`), `@types/nodemailer` (`^8.0.2`), `eslint` (`^8`), `eslint-config-next` (`14.2.16`), `postcss` (`^8`), `tailwindcss` (`^3.4.1`).

---

## 3. All Routes & Pages (`src/app/`)

### Public App Pages
| Route | File | Rendering / Params |
|:---|:---|:---|
| `/` | [`src/app/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/page.tsx) | Static homepage composing Hero, TrustStrip, Projects, CommercialServices, WhyWorkWithMe, WorkingProcess, ClientLeadTools, About, Experience, Skills, DashboardSection, Certifications, Blog, Contact |
| `/freelance` | [`src/app/freelance/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/freelance/page.tsx) + [`layout.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/freelance/layout.tsx) | Client page wrapped in Server layout with metadata & BreadcrumbList |
| `/freelance-web-developer-noida` | [`src/app/freelance-web-developer-noida/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/freelance-web-developer-noida/page.tsx) | Static local landing page |
| `/services` | [`src/app/services/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/services/page.tsx) | Static services directory |
| `/services/[slug]` | [`src/app/services/[slug]/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/services/[slug]/page.tsx) | SSG via `generateStaticParams()` from `SERVICES_DATA` (6 slugs: `website-development`, `ecommerce-development`, `technical-seo`, `ai-automation`, `data-analytics`, `institutional-websites`) |
| `/blog` | [`src/app/blog/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/blog/page.tsx) | Static editorial hub |
| `/blog/[slug]` | [`src/app/blog/[slug]/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/blog/[slug]/page.tsx) | SSG via `generateStaticParams()` from `BLOG_POSTS` (2 published slugs: `business-website-cost-india`, `nextjs-vs-wordpress-for-business`) |
| `/projects/[slug]` | [`src/app/projects/[slug]/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/projects/[slug]/page.tsx) | SSG via `generateStaticParams()` from `PORTFOLIO_DATA.projects` (16 project slugs) |
| `/privacy` | [`src/app/privacy/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/privacy/page.tsx) | Static privacy policy page |
| `/terms` | [`src/app/terms/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/terms/page.tsx) | Static terms of service page |
| `404` | [`src/app/not-found.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/not-found.tsx) | Custom 404 page |

### Metadata, Verification & API Routes
| Route | File | Purpose |
|:---|:---|:---|
| `/robots.txt` | [`src/app/robots.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/robots.ts) | Dynamic `MetadataRoute.Robots` |
| `/sitemap.xml` | [`src/app/sitemap.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/sitemap.ts) | Dynamic `MetadataRoute.Sitemap` |
| `/google80fa28b362283c56.html` | [`src/app/google80fa28b362283c56.html/route.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/google80fa28b362283c56.html/route.ts) | GET handler returning Google site verification string (also present as a static file in `public/google80fa28b362283c56.html`) |
| `/api/inquiry` | [`src/app/api/inquiry/route.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/api/inquiry/route.ts) | `POST` endpoint for client inquiry forms |
| `/api/audit` | [`src/app/api/audit/route.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/api/audit/route.ts) | `POST` endpoint for server-side website diagnostic scan |

---

## 4. Existing SEO Setup

### Titles, Meta Descriptions & Verification
- **Root Layout ([`src/app/layout.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/layout.tsx)):**
  - `metadataBase`: `process.env.NEXT_PUBLIC_SITE_URL || "https://aradhy-jain-portfolio.vercel.app"`
  - `title.default`: `"Aradhy Jain | Web Developer, E-commerce & Digital Growth Specialist"`
  - `title.template`: `"%s | Aradhy Jain"`
  - `description`: 150-char summary of services.
  - `openGraph` & `twitter`: Configured with `summary_large_image` and `/creator_card_portrait.jpg` (1200×630).
  - `robots`: `index: true, follow: true` with `googleBot` max preview/snippet directives.
  - `verification.google`: `"dGd6wgpc-PRWKzlt6iIg4Vx-XctikxGPd_6Q8-qoiIc"`.
- **Child Pages:**
  - All child pages define unique `title` and `description` via static `metadata` or `generateMetadata()`.
  - Note: Fallback 404 metadata in `src/app/services/[slug]/page.tsx` line 42 still uses `"Service Not Found | Aradhy Jain"`, which would expand with the root template (`Service Not Found | Aradhy Jain | Aradhy Jain`) if an invalid slug is hit.

### Canonical URLs
- Defined via `alternates.canonical` on all public routes:
  - Relative paths (`/`, `/freelance`, `/blog`, `/privacy`, `/terms`, `/projects/${project.slug}`) resolved against `metadataBase`.
  - Absolute URLs (`${siteUrl}/services`, `${siteUrl}/services/${service.slug}`, `${siteUrl}/blog/${post.slug}`, `${siteUrl}/freelance-web-developer-noida`).

### Sitemap (`src/app/sitemap.ts`) & Robots (`src/app/robots.ts`)
- **`sitemap.ts`:** Outputs **31 URLs** total:
  - 7 static routes (`/`, `/services`, `/blog`, `/freelance`, `/freelance-web-developer-noida`, `/privacy`, `/terms`) with hardcoded ISO `lastModified` strings (`2026-11-19` or `2026-10-18`).
  - 6 service routes (`/services/[slug]`) with `lastModified: "2026-11-19T00:00:00.000Z"`.
  - 2 published blog routes (`/blog/[slug]`) using `post.updatedAt`.
  - 16 project routes (`/projects/[slug]`) conditionally including `lastModified` when `project.lastModified` is set.
- **`robots.ts`:** Allows `/` and disallows `/api/` for `*`, `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, and `ClaudeBot`, pointing to `${baseUrl}/sitemap.xml`.
- **`public/llms.txt`:** Present in `public/` for AI crawler context.

### Structured Data (JSON-LD)
- Serialized safely via [`serializeJsonLd`](file:///Volumes/DevDrive/aradhy%20portfolio/src/lib/jsonLd.ts) (`JSON.stringify(data).replace(/</g, "\\u003c")`).
- **Root (`layout.tsx`):** `@graph` containing `WebSite` (`#website`), `ProfilePage` (`#profilepage`), and `Person` (`#person`) with nested `OfferCatalog` (`#offercatalog`) listing 6 `Offer` → `Service` entities.
- **`/freelance` (`freelance/layout.tsx`):** `BreadcrumbList`.
- **`/freelance-web-developer-noida`:** `Service`, `BreadcrumbList`, `FAQPage`.
- **`/services`:** `BreadcrumbList`, `ItemList`.
- **`/services/[slug]`:** `Service` (with `OfferCatalog` and `PriceSpecification`), `FAQPage`, `BreadcrumbList`.
- **`/blog`:** `CollectionPage`, `BreadcrumbList`.
- **`/blog/[slug]`:** `BlogPosting`, `BreadcrumbList`.
- **`/projects/[slug]`:** `["CreativeWork", "TechArticle"]`, `BreadcrumbList`.

---

## 5. Enquiry Form (`Contact.tsx`, `FreelancePage`, `ServiceInquiryForm.tsx` & `/api/inquiry`)

- **Frontend Forms:** Three client components submit JSON via `fetch("/api/inquiry", { method: "POST" })`:
  1. [`src/components/sections/Contact.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/sections/Contact.tsx) (homepage `#contact`)
  2. [`src/app/freelance/page.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/freelance/page.tsx) (`/freelance`)
  3. [`src/components/services/ServiceInquiryForm.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/services/ServiceInquiryForm.tsx) (`/services/[slug]` and `/freelance-web-developer-noida`)
- **Fields & Client Validation:** `name`, `email`, `company`, `serviceCategory` (mapped from `service` in `Contact.tsx`), `budgetRange`, `timeline`, `message` (min 15 chars), and hidden `honeypot` field. Fires GA4 events `form_start`, `form_submit`, and `generate_lead`.
- **Backend Handler ([`src/app/api/inquiry/route.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/api/inquiry/route.ts)):**
  1. Rejects non-empty `honeypot` (`400 Spam detected.`).
  2. Validates `name` (≥ 2 chars), `email` (regex), `message` (≥ 15 chars).
  3. Logs sanitized payload to server stdout (`[INQUIRY_RECEIVED]`).
  4. **Primary Delivery:** If `GMAIL_USER`/`SMTP_USER` and `GMAIL_APP_PASSWORD`/`SMTP_PASS` env vars exist, sends HTML + text email via `nodemailer` (`service: "gmail"`).
  5. **Secondary Fallback:** If `RESEND_API_KEY` exists, posts to `https://api.resend.com/emails` from `onboarding@resend.dev`.
  6. **Graceful Direct-Channel Fallback:** If neither email transport succeeds/is configured, returns `{ success: true, delivered: false, directChannels: { email, mailtoUrl, whatsappUrl } }` so the user can send the prefilled inquiry via WhatsApp or email.

---

## 6. Proposal Builder & Diagnostic Tool (`ClientLeadTools.tsx` & `/api/audit`)

Located in [`src/components/sections/ClientLeadTools.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/sections/ClientLeadTools.tsx) (`#audit-tool`), exposing 3 tabs:

1. **Live Website Audit (Diagnostic Tool):**
   - Requires a target URL (plus sample quick-fill buttons) and a consent checkbox before calling `POST /api/audit`.
   - **Backend ([`src/app/api/audit/route.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/app/api/audit/route.ts)):**
     - **Rate Limiting:** In-memory `Map` limiting each IP (`x-forwarded-for`) to `6` requests per `5` minutes (`429` on exceed).
     - **SSRF Protection:** Rejects non-HTTP/HTTPS protocols, non-80/443 ports, local/internal TLDs (`.local`, `.localhost`, `.internal`, `.test`, `.example`, `.invalid`, `.onion`, `.arpa`), and resolves DNS (`dns.promises.lookup(..., { all: true })`) to block private, loopback, link-local (`169.254.0.0/16`), CGNAT, and multicast IPv4/IPv6 ranges (`isRestrictedIp`).
     - **Fetch & Limits:** 6.5s `AbortController` timeout; reads up to 350 KB of response body.
     - **Checks Performed:** Measures TTFB (`responseDurationMs`), HTTPS status, security headers (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`), HTML `<title>`, meta `description`, `viewport`, `<link rel="canonical">`, OpenGraph, Twitter card, `application/ld+json` count, `<h1>` count, and `<img>` `alt` attributes. Returns a clamped heuristic score (`35`–`98`), strengths, recommendations, and a disclaimer.

2. **Proposal & Brief Builder:**
   - Purely client-side generator selecting from `PORTFOLIO_DATA.services`, business name, industry, timeline preference, and custom notes.
   - Outputs a formatted plain-text proposal draft (objective, deliverables, timeline/revisions, explicit exclusions, zero-markup third-party expense policy, and contact info) with copy-to-clipboard and a "transfer to contact" helper.
   - *Implementation detail observed:* `handleTransferToContact` sets `.value` directly on `#contact-message` and `#contact-service` DOM elements, whereas `Contact.tsx` manages those inputs as controlled React state (`useState`).

3. **Marketplace Listing Generator:**
   - Purely client-side template generator producing a product title, 5 bullet points, and keyword list from product name, material, dimensions, and features.

---

## 7. Third-Party Scripts & Analytics

- **Root Layout (`src/app/layout.tsx`):**
  - `<GoogleTagManager gtmId="GTM-57JWHC7B" />` (`@next/third-parties/google`)
  - `<GoogleAnalytics gaId="G-QDMZLRNP6B" />` (`@next/third-parties/google`)
  - `<Script id="microsoft-clarity" strategy="afterInteractive">` loading `https://www.clarity.ms/tag/zfwie8vxkv?ref=bwt`
  - `<SpeedInsights />` (`@vercel/speed-insights/next`)
  - `<Analytics />` (`@vercel/analytics/react`)
  - `next/font/google` loading `Outfit` and `Inter` (`display: "swap"`).
- **Custom Tracking ([`src/lib/analytics.ts`](file:///Volumes/DevDrive/aradhy%20portfolio/src/lib/analytics.ts)):**
  - `trackEvent()` dispatches to `window.gtag` (falling back to `window.dataLayer.push`) and strips PII keys (`email`, `name`, `phone`, `telephone`, `mobile`, `message`, `company`, `address`, `password`, `token`, `clientname`, `user_name`, `user_email`).
  - [`AnalyticsNavigationTracker.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/AnalyticsNavigationTracker.tsx) tracks client-side route/query changes (`page_view`).
  - [`SectionViewTracker.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/SectionViewTracker.tsx) uses `IntersectionObserver` on `#projects`, `#services`, `#about`, and `#contact` to fire `scroll` events.
- **Deferred Widgets ([`DeferredInteractiveWidgets.tsx`](file:///Volumes/DevDrive/aradhy%20portfolio/src/components/DeferredInteractiveWidgets.tsx)):** Lazily loads `Chatbot` and `WhatsAppPopup` on `requestIdleCallback` (4s timeout) or first user interaction (`scroll`, `keydown`, `pointerdown`, `touchstart`).

---

## 8. Image Handling

- **Next.js Config (`next.config.mjs`):** `images.formats` is `["image/avif", "image/webp"]` with `minimumCacheTTL: 31536000` (1 year). No `remotePatterns` or `domains` are configured, consistent with all images being served locally from `public/`.
- **Component Usage:** Every image rendered in JSX across `src/` uses `next/image` (`<Image />`); no raw `<img>` tags exist in components or pages.
  - Responsive `fill` + `sizes` is used for project cards (`Projects.tsx`), `ProjectCaseStudyModal.tsx`, `projects/[slug]/page.tsx`, `services/[slug]/page.tsx`, and `ProfileAvatar.tsx` (which also has an `onError` fallback card).
  - Fixed `width`/`height` is used for author avatars (`blog/page.tsx`, `blog/[slug]/page.tsx`) and the freelance hero showcase (`freelance/page.tsx`).
  - `priority` is applied to above-the-fold images in `ProfileAvatar.tsx`, `freelance/page.tsx`, and `projects/[slug]/page.tsx`.

---

## 9. Uncertainties & Items Not Verified

1. **Environment Variables & Email Transport:** `.env*` files were not read per audit rules, so it is unverified which email credentials (`GMAIL_USER`/`GMAIL_APP_PASSWORD` or `RESEND_API_KEY`) or `NEXT_PUBLIC_SITE_URL` values are configured in local or production environments.
2. **Duplicate Verification Endpoint:** Both `public/google80fa28b362283c56.html` and `src/app/google80fa28b362283c56.html/route.ts` exist; we did not run `next build` or inspect `.next/` output to confirm which takes precedence during production routing.
3. **Proposal Transfer to Controlled Contact Form:** Because `handleTransferToContact` in `ClientLeadTools.tsx` mutates DOM `.value` directly rather than updating React state in `Contact.tsx`, it is unverified without runtime browser testing whether transferred proposal text persists when the user submits `Contact.tsx`.
4. **Rate Limiter Persistence in Serverless:** `/api/audit` uses an in-memory `Map` for IP rate limiting, which is per-instance in serverless deployments; actual production behavior under concurrent serverless scaling was not tested.
5. **Unused/Legacy Root Files:** Root-level files (`Aradhy_Jain_Resume.pdf`, `Profile-2.pdf`, `tweet_emotions.csv`, `WhatsApp Image 2026-04-05 at 5.04.51 PM.jpeg`, and multiple `*_REPORT.md` files) were observed in `ls -la` but not inspected.
