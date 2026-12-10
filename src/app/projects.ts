/* Project data (fourteen projects, newest first) — the single source of truth for the chat's project cards,
   the facts the chat model is given (api/chat/prompt.ts) AND the crawlable
   case-study routes under /work/[slug]. Plain data, no "use client": client
   components and server routes both import it.

   Every claim here is grounded in the actual repos (cloned and mined) — the
   arch trees, the "what broke" notes, the code excerpts and the `kpis` numbers
   all point at real files. Don't add claims that aren't in the code. */

export type Project = {
  /** URL segment for /work/[slug]. Never change one once it has been indexed. */
  slug: string;
  title: string;
  blurb: string;
  /** The case study's opening beat: what problem the build set out to solve. */
  problem: string;
  /** The decisions taken — what was built and why it was built that way. */
  highlights: string[];
  /** The outcome: what actually shipped and what verifies it. */
  result: string[];
  /** Numbers counted out of the repo, not estimated. Each one is checkable by
      cloning the repo and running the command in the trailing comment. */
  kpis: { label: string; value: string }[];
  role: string;
  context: string;
  /** "build" is my own product or a bootcamp build, "client" a paid site
      for someone else or my employer's. The prompt tells the model which is
      which; every project gets a case study either way. */
  kind: "build" | "client";
  stack: string[];
  /** Null for a private app or a private repo: no link is shown. */
  live: string | null;
  code: string | null;
  shot: string;
  /** A screen recording of the project in use (H.264, no audio), and a
      frame of it as the poster ("-thumb" twin as for every still). */
  video: { src: string; poster: string; width: number; height: number } | null;
  domain: string | null;
  gallery: { src: string; label: string }[];
  /** The screens are phone-sized (portrait), so pages show them narrow. */
  phone?: boolean;
  /** A one-line honest status shown under the links. */
  note?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "apg-recruiting",
    title: "APG Recruiting",
    blurb:
      "The website of APG Recruiting, a Nashville company that recruits CDL truck drivers for carriers across the US, built for the client from a designer's Figma: carriers who need drivers and drivers who need work each have a form from the first screen, the pay-per-driver model is set against retainer recruiters, and every page is in English and Spanish. Next.js on Cloudflare Workers.",
    problem:
      "Carriers with parked trucks and drivers looking for work land on the same page; each has to see at once that it is for them and get in touch in a couple of minutes, in English or in Spanish.",
    highlights: [
      "Two forms in one, carriers and drivers on tabs, on the first screen: a Server Action checks the fields, keeps what was typed when something is missing, drops bots through a hidden honeypot field and emails the lead through Resend",
      "English at the plain addresses and Spanish under /es from one set of pages: a proxy serves the plain addresses as English, /en redirects so there is never a second copy, hreflang pairs each page with its twin, and nobody is sent to a language automatically",
      "A Spanish lead is flagged in the email's subject, and the form's choices keep their English values, so the team reads every lead the same way",
      "A dot map of the lower 48 states, made by a script, with routes drawn out of Nashville one after another as it scrolls in (after Aceternity's World Map on 21st.dev)",
      "Moved from Vercel to Cloudflare Workers through OpenNext; the Worker's own entry answers a missing file with a 404 itself, because Next rendering an unknown address there hung and returned a 500",
    ],
    result: [
      "Live at apgrecruiting.com since December 2026, on Cloudflare Workers, with www sent to the plain domain.",
      "Every form carries a consent line for calls, texts and email (reply STOP to opt out), matching the privacy policy, in both languages.",
      "Cards that slide in blinked twice on iPhones: Safari replayed the hover transition along with the scroll animation, so the two now sit on separate elements.",
    ],
    kpis: [
      // src/app/sitemap.ts: five pages, each listed in both languages
      { label: "pages", value: "5, each in English and Spanish" },
      // fieldsByType in src/app/actions.ts
      { label: "lead forms", value: "2, carriers and drivers" },
      // git log --oneline | wc -l, first commit 9 Nov 2026
      { label: "commits", value: "28 since 9 November 2026" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Freelance, November to December 2026",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "Motion", "Resend", "Cloudflare Workers"],
    live: "https://apgrecruiting.com/",
    code: "https://github.com/Toshkee/APGSolutions",
    note: "The photos and the hero footage are stock placeholders until the client sends their own, and the forms are not connected to the client's mailbox yet.",
    shot: "/images/projects/apgrecruiting.webp",
    video: null,
    domain: "apgrecruiting.com",
    gallery: [
      { src: "/images/projects/apgrecruiting.webp", label: "Pay per driver, with the form on the first screen" },
      { src: "/images/projects/apgrecruiting-map.webp", label: "Drivers in all 48 states, from Nashville" },
      { src: "/images/projects/apgrecruiting-pricing.webp", label: "APG against retainer recruiters" },
      { src: "/images/projects/apgrecruiting-es.webp", label: "The same site in Spanish" },
    ],
  },
  {
    slug: "as-motors",
    title: "AS Motors",
    blurb:
      "A showroom web app for AS Motors, a premium car dealer next to the Hilton Garden Inn in Tirana, built for the client: the whole stock in Albanian and English, featured cars, brands, search and filters, every car with its own page and a Share button, a call and WhatsApp always at hand, and an admin the dealer runs from a phone. Next.js on Cloudflare Workers, with the cars in D1 and the photos in R2.",
    problem:
      "A buyer of an expensive car wants to see what is in stock and get in touch straight away, and the dealer needs to keep that stock current from a phone, without a developer.",
    highlights: [
      "Next.js 16 on Cloudflare Workers through OpenNext: cars in D1 and photos in R2, read per request, so an edit in the admin shows on the next page load",
      "Photos are resized on the phone before upload, to 1080, 828, 640 and 360 px WebP (JPEG where an older iPhone cannot make WebP), and a custom image loader picks the size: no paid image resizing",
      "One-password admin: a signed HttpOnly cookie for 30 days with no session table, five wrong tries per five minutes per IP counted in D1, and every admin page and action behind requireAdmin()",
      "A car opens as a sheet over the stock (an intercepting route) and has its own page; Share hands the phone's share menu its photos, its link, or a one-page A4 spec sheet made in the browser with pdf-lib",
      "Albanian and English for the site and the admin, one choice per device; car values are stored in English and translated only for display",
    ],
    result: [
      "Live at as-motors.co since December 2026, deployed by Cloudflare Workers Builds on every push to main; it opened with the 34 cars from the dealer's Instagram posts.",
      "Each car is for sale, coming soon or sold, set in the admin; a sold car keeps its photos in colour and says Sold where the price goes.",
      "Search engines get listing data: the showroom as an AutoDealer and each car as a Car and Product with an Offer, with canonical links and every car's photos in the sitemap.",
    ],
    kpis: [
      // scripts/seed/cars.mts: the rows, taken from the @asmotors.co posts
      { label: "cars at launch", value: "34, from its Instagram posts" },
      // lib/photo-prep.ts: full (1080) plus 828, 640 and 360
      { label: "sizes per photo", value: "4, made on the phone" },
      // git log --oneline | wc -l, first commit 29 Nov 2026
      { label: "commits", value: "29 since 29 November 2026" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Freelance, December 2026",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "Cloudflare Workers", "D1", "R2"],
    live: "https://as-motors.co/",
    code: "https://github.com/Toshkee/asmotors",
    shot: "/images/projects/asmotors.webp",
    video: {
      src: "/video/projects/as-motors.mp4",
      poster: "/images/projects/as-motors-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "as-motors.co",
    gallery: [
      { src: "/images/projects/asmotors.webp", label: "Featured cars and brands" },
      { src: "/images/projects/asmotors-stock.webp", label: "The stock, with search and filters" },
      { src: "/images/projects/asmotors-sheet.webp", label: "A car, opened over the stock" },
      { src: "/images/projects/asmotors-car.webp", label: "A car's own page" },
    ],
  },
  {
    slug: "aqua-bianca",
    title: "Aqua Bianca",
    blurb:
      "The new website of Aqua Bianca, a natural spring water company bottling at Kolašin and one of the biggest in Montenegro and the region, built for the client: one page in Montenegrin and English, plain HTML, CSS and JavaScript with Three.js, where the water in the hero ripples under the cursor, the real bottles carry a scroll story from the source to the table, and a section for partners sets out the range for trade orders.",
    problem:
      "The old site was a Squarespace template: no hierarchy, the About page one wall of text, products without detail, the videos a list of embeds, and nothing for the businesses that buy by the pallet: distributors, hotels and restaurants, offices with water coolers.",
    highlights: [
      "No build step: one HTML page and seven vanilla ES modules, with Three.js through an import map",
      "The hero plays the nature video as a live WebGL texture whose water ripples after the cursor; under reduced motion or blocked autoplay the aerial photo stays instead",
      "A showcase of all 13 formats, from the 0.25 l Junior to the 19 l cooler bottle, with a liquid fill between products and carbonation bubbles for the sparkling water",
      "A sticky scroll story, from source to bottle, told with the real bottles cut out of the client's product photography",
      "For partners: the bottle line-up, a range table filtered by spring, sparkling or cooler, and enquiry links that preselect the contact form's topic",
    ],
    result: [
      "Live at aquabianca.com in Montenegrin and English, in place of the Squarespace site, built in November 2026.",
      "English is a map keyed by the Montenegrin text, so the HTML stays one language and the modules that write their own text (the showcase, the table, the counters) redraw when the language changes.",
      "The videos below the hero load just before they scroll in, every video plays only while it is on screen, and both WebGL loops stop as soon as their section leaves it.",
    ],
    kpis: [
      // grep -c "cat: '" main.js (the PRODUCTS list)
      { label: "product formats", value: "13: PET, glass and cooler bottles" },
      // i18n.js: the keys of the EN map
      { label: "translated strings", value: "224, Montenegrin to English" },
      // ls *.js; wc -l *.js
      { label: "build step", value: "none: 7 ES modules, ~1,000 lines" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Freelance, November 2026",
    stack: ["HTML", "CSS", "JavaScript", "Three.js", "WebGL"],
    live: "https://aquabianca.com/?lang=en",
    code: "https://github.com/Toshkee/AquaBianca",
    note: "The trade table's logistics columns (units per pack, packs per pallet, EAN) and the contact form are waiting on details from the client.",
    shot: "/images/projects/aquabianca.webp",
    video: {
      src: "/video/projects/aqua-bianca.mp4",
      poster: "/images/projects/aqua-bianca-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "aquabianca.com",
    gallery: [
      { src: "/images/projects/aquabianca.webp", label: "Hero" },
      { src: "/images/projects/aquabianca-story.webp", label: "Scroll story" },
      { src: "/images/projects/aquabianca-range.webp", label: "The range" },
      { src: "/images/projects/aquabianca-partners.webp", label: "For partners" },
    ],
  },
  {
    slug: "reform-fitness",
    title: "Reform Fitness",
    blurb:
      "A members' app for a fitness and pilates studio in Podgorica, built through Vaky: members book, cancel and move their own classes, track their membership, weight and meal plan, and get notifications on their phone; the owner runs members, payments and the schedule from a panel in the same app. An installable PWA, no app store.",
    problem:
      "Classes at the studio's two locations, Fitness and Pilates, were booked by message, over Viber and WhatsApp, straight with the owner.",
    highlights: [
      "React 19 + TypeScript PWA (vite-plugin-pwa): installs to the home screen, with a service worker for the app cache and push",
      "Firebase backend: Auth, Firestore, Cloud Functions, Storage and Cloud Messaging, all in europe-west3 (Frankfurt)",
      "Owner's panel in the same app: members, memberships and payments, the schedule, a weekly template and invites",
    ],
    result: [
      // 100+: the Reform case study on vaky.me (src/i18n/en.ts in the Vaky.me repo)
      "Live for the studio's members, built and shipped in October 2026; more than 100 members use it across both studios.",
      "Tested at three levels: unit tests, Firestore rules and the API against the Firebase emulators, and an end-to-end run through the Functions emulator.",
    ],
    kpis: [
      // grep -cE '^export const [a-zA-Z]+ = (callable|scheduled|created|updated)' functions/src/index.ts
      { label: "Cloud Functions", value: "27: bookings, invites, reminders, push" },
      // git ls-files | grep -E '\.(test|spec)\.(ts|tsx)$' | xargs grep -hE '^\s*(it|test)(\.each\([^)]*\))?\(' | wc -l
      { label: "tests", value: "919 in 98 files" },
      // git log --oneline | wc -l, first commit 1 Oct 2026
      { label: "commits", value: "54 since 1 October 2026" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Vaky, October 2026",
    stack: ["React 19", "TypeScript", "Tailwind CSS", "Firebase", "PWA"],
    // The app is for the studio's members only and the repo is private, so
    // there is nothing public to link, as on vaky.me.
    live: null,
    code: null,
    shot: "/images/projects/reform-fitness-home.webp",
    video: {
      src: "/video/projects/reform-fitness.mp4",
      poster: "/images/projects/reform-fitness-demo.webp",
      width: 720,
      height: 1558,
    },
    domain: null,
    phone: true,
    note: "The app is private, for the studio's members only, so there is no link to it. The screens and the demo clip are from its demo build, with made-up members.",
    gallery: [
      { src: "/images/projects/reform-fitness-home.webp", label: "Home" },
      { src: "/images/projects/reform-fitness-schedule.webp", label: "Schedule" },
      { src: "/images/projects/reform-fitness-panel.webp", label: "Owner's panel" },
    ],
  },
  {
    slug: "distinct",
    title: "Distinct",
    blurb:
      "A redesign for Distinct, a Podgorica firm in accounting, marketing and consulting, built for a client: a bilingual static Vite site with GSAP and Lenis motion, a case study page for every project, and the motion graphics made in Remotion.",
    problem:
      "A firm with three practices needed a site that says what it does on the first screen, shows its work by practice, and asks a visitor what they need before anything else, in Montenegrin and in English.",
    highlights: [
      "The three practices on the first screen, each with its own seamless 6 s loop rendered in Remotion",
      "Selected work filtered by practice, and a case study page for each project, built at /projekti/<slug>/ and /en/projekti/<slug>/",
      "Montenegrin is the source; the build writes the English pages from keyed translations and fails if a page's element count changes",
      "Page changes without a reload: the next page is fetched under a wipe, and a page from a newer deploy loads normally instead",
    ],
    result: [
      "Live at distinct.co.me, deployed by Cloudflare Workers Builds on every push, as static assets with no server code.",
      "Every page ships in both languages with its own title, description, canonical address and hreflang pair, and both are in the sitemap.",
      "The contact form asks what the visitor needs first (finance, marketing, consulting, company registration) and hands the message to their email app; there is no backend to keep running.",
    ],
    kpis: [
      // grep -c "slug:" site/src/projects.js
      { label: "case study pages", value: "23, each in two languages" },
      // grep -c "<Composition" video/src/Root.tsx
      { label: "Remotion compositions", value: "7: showreels, loops, share image" },
      // git log --oneline | wc -l
      { label: "commits", value: "35 since 23 October 2026" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Vaky, October 2026",
    stack: ["Vite", "JavaScript", "GSAP", "Lenis", "Remotion", "Cloudflare Workers"],
    live: "https://distinct.co.me/en/",
    code: null,
    note: "The repository is private, so there is no code link.",
    shot: "/images/projects/distinct.webp",
    video: null,
    domain: "distinct.co.me",
    gallery: [
      { src: "/images/projects/distinct.webp", label: "Home" },
      { src: "/images/projects/distinct-services.webp", label: "Services" },
      { src: "/images/projects/distinct-work.webp", label: "Selected work" },
      { src: "/images/projects/distinct-contact.webp", label: "Contact form" },
    ],
  },
  {
    slug: "infostream",
    title: "Infostream",
    blurb:
      "The company website of Infostream, the Podgorica software house I work for: a bilingual Next.js site, English and Montenegrin, that presents twenty years of finance, HR and document-management systems for Montenegrin institutions, with a page per expertise domain, hosted on the company's own server.",
    problem:
      "Infostream needed a site that explains two decades of enterprise work in a few screens, in two languages, runs on the company's own server, and whose copy can change without anyone touching a component.",
    highlights: [
      "Next.js 16 App Router with one [lang] segment: English and Montenegrin from two JSON dictionaries, and a repo check that fails the moment their key trees differ",
      "GSAP and Lenis scroll: a pinned Expertise section scrubs one CSS variable per frame, all of it gated on prefers-reduced-motion",
      "Strict CSP and security headers, no environment variables, no API routes; deployed to the company's VPS with an atomic release switch (build beside the live release, then one symlink) behind Cloudflare",
    ],
    result: [
      "Built from May to October 2026 and live at infostream.co.me in both languages, with a generated OG image per locale.",
      "Handed over with a hosting guide and a deploy script: a failed build never touches the live release, and a rollback is one symlink.",
      "Every visible word lives in the dictionaries, so the two languages cannot drift apart: the parity check runs with lint and typecheck before every release.",
    ],
    kpis: [
      // git rev-list --count HEAD; first commit 26 May 2026, last 2 Oct 2026
      { label: "commits", value: "119, May to October 2026" },
      // src/lib/dict/eng.json: leaf strings; mne.json must match key for key
      { label: "translated strings", value: "301 per language, parity checked" },
      // src/lib/dict/eng.json: expertise.items[].clients, 6 + 6 + 9
      { label: "client systems listed", value: "21 across three domains" },
    ],
    role: "Solo build, in my job at Infostream",
    kind: "client",
    context: "Infostream, May to October 2026",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "GSAP", "nginx on a VPS"],
    live: "https://infostream.co.me/eng",
    code: null,
    shot: "/images/projects/infostream.webp",
    video: {
      src: "/video/projects/infostream.mp4",
      poster: "/images/projects/infostream-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "infostream.co.me",
    gallery: [
      { src: "/images/projects/infostream.webp", label: "Home" },
      { src: "/images/projects/infostream-finance.webp", label: "Finance domain page" },
      { src: "/images/projects/infostream-mne.webp", label: "Home, in Montenegrin" },
    ],
    note: "The company's own site, built as its developer; the repository is Infostream's, so there is no public code link.",
  },
  {
    slug: "vaky",
    title: "Vaky.me",
    blurb:
      "My own web studio's site and back office: a bilingual static Next.js export selling websites, apps and motion design videos to local businesses, with pages of their own for US and European small businesses, and Cloudflare Pages Functions behind it that take an enquiry through lead, project, private onboarding brief and build brief. No payments, no CMS.",
    problem:
      "A one-person studio needed a site that sells websites to Montenegrin restaurants, salons and gyms, and a way to take an enquiry through to a signed-off brief without email threads and spreadsheets.",
    highlights: [
      "Static Next.js 16 export in two languages, plus a /us/ page without the euro prices and a /eu/ page for Europe outside the Balkans; 15 concept sites for Montenegrin trades under /demo and 50 for US businesses under /c/, each a real page",
      "Redesigned in November 2026: the hero is a three.js V, a lattice of crosses that gathers, cuts and scatters and can be dragged, over ASCII dot fields, and the sections dive in as sheets",
      "The motion design videos it sells and shows are rendered from a Remotion project in the same repo",
      "Pages Functions + D1 + R2: lead form, admin dashboard, single-use onboarding links that carry the package server-side",
      "Three layers before a stranger's write: edge rate limit, honeypot, Turnstile, and an address whose domain takes no mail is refused; strict CSP from public/_headers",
    ],
    result: [
      "Live at vaky.me, and two client sites listed on this page (Villa Vučje, Mandarina) came in through it. Its work section shows Reform Fitness, Distinct, Villa Vučje, Mandarina and Infostream.",
      "A lead is stored first and emailed after, off the request: the database is the record and the inbox a courtesy, so a mail outage never loses an enquiry.",
      "CI runs lint, both tsconfigs (site and Workers), the export, the Functions build, npm audit and an axe pass against the served export.",
    ],
    kpis: [
      // find functions/api -name '*.ts' | wc -l
      { label: "API endpoints", value: "24 Pages Functions" },
      // ls src/app/\(me\)/demo | wc -l; ls public/c | grep -v '^_' | wc -l
      { label: "concept sites", value: "15 in Montenegro, 50 for the US" },
      // grep -c 'file: "' src/i18n/en.ts (the motion row; public/video also
      // keeps the two showreels the November redesign took off the page)
      { label: "motion design videos", value: "7 on the site, Remotion" },
    ],
    role: "Solo build, own studio",
    kind: "build",
    context: "Vaky, since August 2026",
    stack: ["Next.js 16", "TypeScript", "three.js", "Cloudflare Pages Functions", "D1", "R2", "Remotion"],
    live: "https://vaky.me/en/",
    code: null,
    note: "The studio's repository is private, so there is no code link.",
    shot: "/images/projects/vaky.webp",
    video: null,
    domain: "vaky.me",
    gallery: [
      { src: "/images/projects/vaky.webp", label: "Home" },
      { src: "/images/projects/vaky-work.webp", label: "Live work" },
      { src: "/images/projects/vaky-motion.webp", label: "Motion design videos" },
      { src: "/images/projects/vaky-pricing.webp", label: "Pricing" },
    ],
  },
  {
    slug: "vaky-kids",
    title: "Vaky Kids",
    blurb:
      "My studio's own product, next to Vaky.me: personalised cartoons in which a child is the hero, with their name in the opening titles and narration in Montenegrin. vakykids.me is a static Next.js page that plays a live version of those opening titles with the child's name, then takes the order in an eight-step wizard.",
    problem:
      "One page whose only job is to turn a parent who tapped through from Instagram, TikTok or a Facebook group into an order, on a phone, in the in-app browser.",
    highlights: [
      "Name first: the parent types the child's name and presses play, the curtains open and a live version of the films' opening titles, painted shots moved by GSAP, lands on that name; the same name follows them down the page",
      "An order wizard with one question per screen, like an app (name, age, occasion, theme, package, extras, review, contact), ending in a form that posts to a Cloudflare Pages Function",
      "The order is emailed through Resend and kept in no database; if sending fails the visitor is told and offered WhatsApp or email with the same text, so nothing they typed is lost",
      "3D toys in the site's sticker style, toon shading with a dark outline, built in three.js from simple shapes so there are no models to download; the balloons pop when clicked",
    ],
    result: [
      "Live at vakykids.me since November 2026, deployed by Cloudflare Pages on every push to main.",
      "Honest about how the films are made: I write the story, direct it and pick and fix every shot, and the pictures, animation, narration and music are made with AI tools on paid plans. The site says so in its steps, its FAQ and its privacy page.",
      "The site never takes a child's photo: the order asks for the name, the age and what the child loves, and photos are sent later, in the conversation, and deleted once the film is delivered.",
    ],
    kpis: [
      // STEPS in src/components/OrderWizard.tsx
      { label: "order wizard", value: "8 steps, one question per screen" },
      // ToyKind in src/components/toys/scene.ts
      { label: "3D toys", value: "8 kinds, no model files" },
      // git log --oneline | wc -l, first commit 20 Nov 2026
      { label: "commits", value: "27 since 20 November 2026" },
    ],
    role: "Solo build, own product",
    kind: "build",
    context: "Vaky, November 2026",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "GSAP", "three.js", "Cloudflare Pages Functions"],
    live: "https://vakykids.me/",
    code: "https://github.com/Toshkee/VakyKids",
    note: "The site is in Montenegrin only, for parents in Montenegro.",
    shot: "/images/projects/vakykids.webp",
    video: {
      src: "/video/projects/vaky-kids.mp4",
      poster: "/images/projects/vaky-kids-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "vakykids.me",
    gallery: [
      { src: "/images/projects/vakykids.webp", label: "Name first" },
      { src: "/images/projects/vakykids-film.webp", label: "What a film holds" },
      { src: "/images/projects/vakykids-how.webp", label: "How it's made" },
      { src: "/images/projects/vakykids-packages.webp", label: "Packages" },
    ],
  },
  {
    slug: "cryptoflow",
    title: "CryptoFlow",
    blurb:
      "A real-time crypto futures & spot trading terminal: live Binance data streamed over WebSockets into candle charts, a depth order book and a trades tape; every position settles server-side with paper money.",
    problem:
      "Practise leveraged futures trading with the feel of a real exchange, live prices and real settlement math included, and none of the real-money risk.",
    highlights: [
      "Live Binance WebSocket feeds: candles, depth and trades on one socket",
      "Server-authoritative engine: 1-125× leverage, client prices ignored",
      "Concurrency-safe wallet: row locks and atomic transactions",
      "Redesigned in October 2026 as a Bloomberg-style terminal: F1-F3 screen keys, a command line (BTC opens the terminal, BTC DES the coin page) and a live 16-perp monitor",
    ],
    result: [
      "Shipped and live: spot and futures both settle against the server's own Binance price, so a tampered client can't mint balance.",
      "The double-spend and double-close races are covered by threaded tests that run against a real Postgres in CI, not asserted in a README.",
      "Survives its own hosting: the free-tier API sleeps, so the frontend degrades to a mark-price mirror instead of erroring.",
    ],
    kpis: [
      // backend/*/urls.py: accounts 9 + markets 10 + futures 5
      { label: "REST endpoints", value: "24 across 3 Django apps" },
      // find backend -name 'test*.py' -not -path '*/venv/*' | xargs grep -c '^\s*def test_'
      { label: "backend tests", value: "48, run against Postgres in CI" },
      { label: "leverage range", value: "1-125×, settled server-side" },
    ],
    role: "Solo build",
    kind: "build",
    context: "General Assembly, rebuilt 2026",
    stack: ["React 19", "TypeScript", "Django REST", "WebSockets", "PostgreSQL"],
    live: "https://cryptofloww.netlify.app/",
    note: "The demo API runs on a free tier, so the first request may take a moment to wake.",
    code: "https://github.com/Toshkee/CryptoFlow",
    // The landing page leads (his pick); the terminal still is in the gallery.
    shot: "/images/projects/cryptoflow-landing.webp",
    video: {
      src: "/video/projects/cryptoflow.mp4",
      poster: "/images/projects/cryptoflow-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "cryptofloww.netlify.app",
    gallery: [
      { src: "/images/projects/cryptoflow-landing.webp", label: "Landing" },
      { src: "/images/projects/cryptoflow-terminal.webp", label: "Trading terminal" },
      { src: "/images/projects/cryptoflow-markets.webp", label: "Live markets" },
    ],
  },
  {
    slug: "ronin-duel",
    title: "Ronin Duel",
    blurb:
      "A juice-driven 2D fighting game in the browser: two dueling ronin, frame-accurate combat and an AI opponent. A vanilla-JS bootcamp prototype rebuilt into a tested, CI-deployed Phaser 4 game.",
    problem:
      "Make browser combat actually feel good, with weighty hits, a real AI opponent and game-feel polish, on top of a tested, production-grade codebase.",
    highlights: [
      "Hitboxes live only on active frames, backed by a unit-tested damage core",
      "State-machine AI (Easy / Normal / Hard) or 2-player local",
      "Hitstop, screen shake, knockback, slow-mo KO and Web Audio sound",
    ],
    result: [
      "Splitting the rules engine out of the renderer made the combat core testable in plain node: hit math, chip damage and round rules run without Phaser or a DOM.",
      "One swing used to damage on every overlapping frame; hitboxes now live only on the attack's active window, a latch caps each swing at one hit, and victims get 0.35 s of i-frames.",
      "Every push is gated on lint, tsc, tests and build before it deploys to GitHub Pages, so a red build never reaches the live demo.",
    ],
    kpis: [
      // tests/combat.test.ts: grep -c '^\s*(it|test)\('
      { label: "unit tests", value: "16 on the pure combat core" },
      { label: "AI tiers", value: "3, driving the same 5 inputs a player has" },
      { label: "audio files shipped", value: "0, all Web Audio synthesis" },
    ],
    role: "Solo build",
    kind: "build",
    context: "General Assembly, rebuilt 2026",
    stack: ["Phaser 4", "TypeScript", "Vite", "Vitest", "Playwright"],
    live: "https://toshkee.github.io/Ronin-Duel/",
    code: "https://github.com/Toshkee/Ronin-Duel",
    shot: "/images/projects/ronin-duel.webp",
    video: {
      src: "/video/projects/ronin-duel.mp4",
      poster: "/images/projects/ronin-duel-demo.webp",
      width: 1920,
      height: 1080,
    },
    domain: "toshkee.github.io",
    gallery: [
      { src: "/images/projects/ronin-duel-menu.webp", label: "Title & mode select" },
      { src: "/images/projects/ronin-duel-fight.webp", label: "In-match combat" },
      { src: "/images/projects/ronin-duel-combo.webp", label: "Combos & hit effects" },
    ],
  },
  {
    slug: "arc-anime-tracker",
    title: "Arc: Anime Tracker",
    blurb:
      "A modern anime tracker: search 500,000+ live AniList titles, build a watchlist, track episodes and ratings, then turn your taste into stats. A bootcamp CRUD app rebuilt on Next.js 16 and TypeScript.",
    problem:
      "Track what you're watching against a live, half-million-title catalogue, and rebuild a fragile bootcamp CRUD app into a typed, tested, server-rendered product.",
    highlights: [
      "Live AniList GraphQL catalogue, proxied and cached server-side",
      "Auth.js sign-in, owner-scoped watchlist on Prisma + PostgreSQL",
      "Stats dashboard: episodes, hours, completion, score and genre mix",
    ],
    result: [
      "The rebuild closed a real IDOR: in v1 any signed-in user could edit another user's list by guessing an id, and every mutation is now scoped to the session's user id.",
      "v1 wiped and re-copied title data on every dashboard load; the rewrite caches one Title row per anime behind a 7-day TTL, so the AniList API is hit once per title instead of once per view.",
      "Typed end to end and gated in CI, including Playwright against a real Postgres service container.",
    ],
    kpis: [
      { label: "catalogue", value: "500,000+ live AniList titles" },
      // src/**/*.test.ts(x): 11 + 8 + 5 + 7 + 3
      { label: "unit tests", value: "34, plus a Playwright e2e suite" },
      // prisma/schema.prisma: grep -c '^model '
      { label: "data model", value: "6 Prisma models" },
    ],
    role: "Solo build",
    kind: "build",
    context: "General Assembly, rebuilt 2026",
    stack: ["Next.js 16", "TypeScript", "AniList API", "Prisma", "PostgreSQL"],
    live: "https://arc-anime.vercel.app",
    code: "https://github.com/Toshkee/anime-watchlist",
    shot: "/images/projects/anime-watchlist.webp",
    video: {
      src: "/video/projects/anime-watchlist.mp4",
      poster: "/images/projects/anime-watchlist-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "arc-anime.vercel.app",
    gallery: [
      { src: "/images/projects/anime-watchlist-home.webp", label: "Search & trending" },
      { src: "/images/projects/anime-watchlist-browse.webp", label: "Browse catalogue" },
      { src: "/images/projects/anime-watchlist-detail.webp", label: "Title detail" },
    ],
  },
  {
    slug: "meet2explore",
    title: "Meet2Explore",
    blurb:
      "Full-stack React travel app to discover destinations and find companions, built collaboratively with a team of four.",
    problem:
      "Help travellers pick a destination and find people to explore it with.",
    highlights: [
      "Team of four with real git flow: branches, PRs, merged final releases",
      "Owned a full-stack slice: city discovery, trip join/leave, live chat",
      "Socket.IO room-per-trip chat persisting history to MongoDB",
    ],
    result: [
      "Delivered inside a one-week team sprint with real git flow: feature branches, PRs and merge conflicts across two repos, and I merged the final PRs on both.",
      "My slice worked end to end: browse trips by city, join and leave with idempotent server checks, and a live room-per-trip chat that persists every message.",
      "The demo's Heroku backend has since lapsed, so sign-in and live trips are offline; the site says so plainly rather than linking a demo that silently fails.",
    ],
    kpis: [
      // gh api repos/Toshkee/Meet2Explore-{Frontend,Backend}/contributors: 9 + 11 of 35 + 31
      { label: "my commits", value: "20 of 66, across both repos" },
      { label: "team", value: "4 contributors, 2 repos" },
      { label: "sprint", value: "one week, 18-24 Nov 2025" },
    ],
    role: "Team of 4, full-stack slice",
    kind: "build",
    context: "General Assembly, 2025",
    stack: ["React", "Node.js", "Express", "MongoDB", "Socket.IO"],
    live: "https://meet2explore.netlify.app/",
    note: "The demo's backend host has lapsed, so sign-in and live trips are offline; the landing page still loads.",
    code: "https://github.com/Toshkee/Meet2Explore-Frontend",
    shot: "/images/projects/meet2explore.webp",
    // The backend has lapsed, so the demo walks the landing's slides only.
    video: {
      src: "/video/projects/meet2explore.mp4",
      poster: "/images/projects/meet2explore-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "meet2explore.netlify.app",
    gallery: [
      { src: "/images/projects/meet2explore-hero.webp", label: "Discover destinations" },
      { src: "/images/projects/meet2explore-trips.webp", label: "Plan group trips" },
      { src: "/images/projects/meet2explore-meet.webp", label: "Meet new people" },
    ],
  },
  {
    slug: "villa-vucje",
    title: "Villa Vučje",
    blurb:
      "A guest-facing site for a mountain holiday house near Kolašin, built for a client: a fast, bilingual static Astro site that sells the house and hands booking off to the owner's channels.",
    problem:
      "A family-run villa needed a real web presence that loads instantly on holiday-planning phones, reads naturally in both Montenegrin and English, and drives guests to Booking.com and Airbnb without a booking backend to maintain.",
    highlights: [
      "Bilingual static Astro site: sr at /, en at /en, hreflang and one canonical host",
      "Every photo built to AVIF + WebP + JPEG at build time, hero cropped portrait for phones",
      "Native <dialog> lightbox, sticky booking bar and section reveals: five small scripts, no framework",
    ],
    result: [
      "Live at villavucje.me on a Cloudflare Worker serving static assets, with hashed builds cached for a year and everything else revalidated.",
      "Phones never download a landscape hero and throw most of it away: the portrait crop is rendered at build time from the same source photo.",
      "Nothing on the page is unconfirmed. Facts, prices and contact details live in one config file the owner signed off on, and the VacationRental JSON-LD is generated from it.",
    ],
    kpis: [
      // ls src/assets/photos | wc -l
      { label: "photographs", value: "14, each in AVIF, WebP and JPEG" },
      // wc -l src/scripts/*.ts
      { label: "client-side code", value: "5 native scripts, ~370 lines" },
      { label: "locales", value: "2, with hreflang and a shared config" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Freelance, September 2026",
    stack: ["Astro 7", "TypeScript", "Cloudflare Workers"],
    live: "https://villavucje.me/en/",
    code: "https://github.com/Toshkee/VillaVucje",
    shot: "/images/projects/villavucje-hero.webp",
    video: {
      src: "/video/projects/villa-vucje.mp4",
      poster: "/images/projects/villa-vucje-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "villavucje.me",
    gallery: [
      { src: "/images/projects/villavucje-hero.webp", label: "Hero" },
      { src: "/images/projects/villavucje-gallery.webp", label: "Gallery" },
      { src: "/images/projects/villavucje-location.webp", label: "Location" },
    ],
  },
  {
    slug: "mandarina-petrovac",
    title: "Mandarina, Petrovac",
    blurb:
      "A seaside apartment's website, built for a client: a bilingual static Astro site with a typed translation layer and a photo manifest, deployed as a Cloudflare Worker with no database, CMS or analytics.",
    problem:
      "An apartment above Petrovac needed a page that feels like the place, works in both languages, and can be updated by swapping a photo or a line of copy without anyone touching components.",
    highlights: [
      "Typed i18n: both locales satisfy one Translations interface, so a missing string is a type error",
      "Photo manifest with localized alt text, captions and focal points for every crop",
      "Accessible <dialog> lightbox with arrow keys, swipe and focus return; reveals honour reduced motion",
    ],
    result: [
      "Live at mandarinapt.me. Booking is handed to Booking.com and Airbnb, so there is nothing on the site that can break, expire or leak.",
      "Copy and images are data, not markup: the owner's facts sit in one config, translations in two files and photos in a manifest, each checked by astro check.",
      "Motion is opt-in by device: the hero video only attaches on wide screens with no data-saver or reduced-motion, and the magnetic links stay still on touch.",
    ],
    kpis: [
      // ls src/assets/photos | wc -l
      { label: "photographs", value: "10, each with localized alt and caption" },
      // src/i18n/types.ts
      { label: "translation keys", value: "one typed interface, 2 locales" },
      // package.json dependencies
      { label: "runtime dependencies", value: "5, no framework on the client" },
    ],
    role: "Solo build, client work",
    kind: "client",
    context: "Freelance, September 2026",
    stack: ["Astro 7", "TypeScript", "Cloudflare Workers"],
    live: "https://mandarinapt.me/en/",
    code: "https://github.com/Toshkee/MandarinaPetrovac",
    shot: "/images/projects/mandarina-hero.webp",
    video: {
      src: "/video/projects/mandarina-petrovac.mp4",
      poster: "/images/projects/mandarina-petrovac-demo.webp",
      width: 1920,
      height: 1200,
    },
    domain: "mandarinapt.me",
    gallery: [
      { src: "/images/projects/mandarina-hero.webp", label: "Hero" },
      { src: "/images/projects/mandarina-pool.webp", label: "Pool" },
      { src: "/images/projects/mandarina-gallery.webp", label: "Gallery" },
    ],
  },
];

// Engineering "case files": the Architecture, "What broke" and code
// sections of a case study (work/[slug]). Every line is grounded in the
// actual repos (cloned + mined) — the
// arch trees, the "what broke" notes and the code excerpts all point at real
// files. Don't add claims that aren't in the code.
export const VAKY_CASE = {
  codeFile: "lead.ts",
  arch: `cloudflare pages ── next 16 static export
 │  (me)/ and (en)/ route groups
 │   three.js V hero · ascii dot fields
 │   15 concept sites under /demo
 │   /us/ and /eu/ · 50 US concepts in /c/
 │   public/_headers: strict CSP
 └─ functions/ pages functions
     ├ api/lead  the one public write
     │   honeypot · rate limit · turnstile
     ├ api/admin/*  cookie session
     │   leads → projects → briefs
     ├ api/onboarding/*  private links
     │   package lives server-side
     └ start/[token]  single-use
         D1 (sqlite) · R2 private bucket
         email off the request`,
  notes: `## what I decided, and why

- a lead is stored first and the
  email goes out after, off the
  request (waitUntil). the database
  is the record, the inbox is a
  courtesy: a mail provider's bad
  minute never turns into "something
  went wrong" over an enquiry that
  was in fact saved.

- the package is decided once, when
  the onboarding link is minted, and
  lives on the server-side row. no
  query string or request body can
  change which package a client's
  answers are validated against.

- the honeypot answers a bot with a
  cheerful 200 and stores nothing:
  telling it it was caught is
  telling it what to fix.

- turnstile fails open when its
  verifier is unreachable and the
  rate limiter holds in that window;
  refusing a paying client's brief
  over Cloudflare's bad minute would
  lose real work. written down in
  docs/onboarding-setup.md.`,
  code: `// functions/api/lead.ts — the one public write
export const onRequestPost = async (
  { request, env, waitUntil }
) => {
  const raw = await readJson(request, 16 * 1024);
  if (!raw || typeof raw !== "object")
    return fail("bad-request");
  const body = raw as Body;

  // honeypot: only software fills it.
  // a hit gets a cheerful 200 and is
  // stored nowhere
  if (textField(body.website, 10))
    return json({ ok: true });

  const name = textField(body.name, 120);
  const email = textField(body.email, 160);
  if (!name || !isValidEmail(email))
    return fail("bad-request");

  const ip = clientIp(request);
  const identity = await hashIp(
    env.ONBOARDING_TOKEN_SECRET, ip);
  if (!(await withinLimit(
    env.DB, LIMITS.lead, identity, Date.now()
  ))) return fail("rate-limit");

  // stored first, emailed after, off
  // the request
  await recordLead(env.DB, lead);
  waitUntil(notifyVaky(lead));
  return json({ ok: true });
};`,
};

export const CRYPTOFLOW_CASE = {
  // Lines are kept ≤ ~42 chars so the panes never scroll sideways on a phone.
  codeFile: "close.py",
  arch: `browser ── react 19 + vite SPA
 │  wss → binance
 │   ticker · depth20 · kline · aggTrade
 │   one multiplexed socket
 │   auto-reconnect · 8s watchdog
 └─ REST + JWT
     django rest framework
      ├ accounts/ auth · throttles
      ├ markets/  spot · price authority
      │    ~3s price cache · fail-fast 503
      └ futures/  1–125× perps
           margin + liquidation math
           postgres · row locks
           CHECK (balance >= 0)`,
  notes: `## what broke, what I did about it

- client prices meant infinite money.
  every fill now uses the server's own
  Binance price; the client's number
  is ignored by design.

- double-spend race on the wallet.
  every balance change runs in
  transaction.atomic() +
  select_for_update(), with a DB
  CHECK (balance >= 0) behind it.

- transfers lock both wallets in a
  fixed order — no deadlocks.

- proven, not assumed: threaded
  double-close / double-spend tests
  race a real Postgres in CI.`,
  code: `# futures/views.py — close a position
pnl = calculate_pnl(
    pos.entry_price, current_price,
    pos.side, pos.amount,
)

# credit is floored at 0: a blown-up
# position loses at most its margin,
# so the wallet never goes negative.
credited = max(
    Decimal("0"),
    pos.initial_margin + pnl,
)

pos.status = "CLOSED"
pos.closed_at = timezone.now()
pos.pnl = pnl
pos.save()

wallet.balance += credited
wallet.save()`,
};

// Ronin Duel — grounded in github.com/Toshkee/Ronin-Duel (src/core, the
// vitest suite and .github/workflows/deploy.yml).
export const RONIN_CASE = {
  codeFile: "Fighter.ts",
  arch: `browser ── phaser 4 + vite, strict TS
 │  scenes: boot → menu → fight → result
 │
 ├ core/ — zero phaser imports
 │   combat.ts  pure rules engine
 │    AABB hits · chip damage · rounds
 │    16 unit tests, run in plain node
 │   input.ts  one seam, 5 actions
 │    keyboard · touch · AI all write
 │    {left,right,jump,attack,block}
 │   Fighter.ts  explicit FSM
 │    idle/run/jump/attack/hurt/dead
 │
 ├ AIController — reactive policy
 │   distance bands · cooldowns
 │   easy / normal / hard tiers
 └ audio — 100% synthesized web audio
     zero sound files shipped`,
  notes: `## what broke, what I did about it

- game logic tangled with the
  renderer can't be tested. the
  combat core is pure TS — no
  phaser, no DOM — so hit math,
  chip damage and round rules run
  as 16 vitest cases in node.

- one swing dealt damage on every
  overlapping frame. hitboxes now
  live only on the active window
  of the attack anim, a hasHit
  latch caps each swing at one
  hit, and victims get 0.35s of
  i-frames.

- the CPU can't cheat: the AI
  writes the same five input
  actions a keyboard would — the
  fighter can't tell them apart.

- CI gates every push: lint,
  tsc --noEmit, vitest, build —
  then deploys to github pages.`,
  code: `// core/Fighter.ts — one hit per swing
/** True only on the active frames
 *  of a swing that hasn't
 *  connected yet. */
isHitActive(): boolean {
  if (this.state !== 'attack'
      || this.hasHit) return false;
  const p = this.attackDuration > 0
    ? this.attackElapsed
        / this.attackDuration
    : 0;
  return p >= this.config
               .attack.activeStart
      && p <= this.config
               .attack.activeEnd;
}

markConnected(): void {
  this.hasHit = true;
}`,
};

// Arc — grounded in github.com/Toshkee/anime-watchlist (lib/anilist, the
// server actions, prisma/schema.prisma; v1 preserved on legacy-express).
export const ARC_CASE = {
  codeFile: "watchlist.ts",
  arch: `browser ── next 16 app router (RSC)
 │  no client → AniList calls, ever
 │
 ├ lib/anilist/
 │   client.ts  fetch + data cache
 │    per-query TTLs · cache tags
 │    429 retry-after · backoff
 │   normalize.ts  raw → UI contract
 │
 ├ server actions ("use server")
 │   session → requireUserId()
 │   zod-parsed input · revalidate
 │
 ├ auth — edge/node split
 │   proxy.ts guards /library /stats
 │   prisma adapter + bcrypt (node)
 │
 └ postgres (neon) · prisma
     Title cache · 7-day TTL
     entries @@unique(user, title)`,
  notes: `## what broke, what I did about it

- v1 (express/mongo) had an IDOR:
  any signed-in user could edit
  anyone's list by guessing an id.
  every mutation is now scoped —
  updateMany({ userId, titleId })
  with the id read from the
  session, never from the client.

- v1 wiped the DB on every
  dashboard load and copied title
  data per user. now: one cached
  Title row per anime, a unique
  (user, title) watchlist entry.

- ongoing shows (one piece) have
  no episode total, so progress
  couldn't be clamped. the server
  re-derives the real ceiling
  from nextAiringEpisode - 1.

- CI runs lint, tsc and vitest,
  then playwright against a real
  postgres service container.`,
  code: `// actions/watchlist.ts — save progress
export async function
updateEntryAction(input: unknown) {
  const userId = await requireUserId();
  const { titleId, ...patch } =
    watchlistUpdateSchema.parse(input);

  // ongoing shows report no fixed
  // total — re-derive the ceiling.
  if (patch.progress != null) {
    const title =
      await ensureTitleCached(titleId);
    const cap = title?.episodes ?? null;
    patch.progress = cap != null
      ? Math.min(patch.progress, cap)
      : Math.max(0, patch.progress);
  }

  await updateEntry(
    userId, titleId, patch);
  revalidateFor(titleId);
  return { ok: true as const };
}`,
};

// Villa Vučje and Mandarina — grounded in Toshkee/VillaVucje and
// Toshkee/MandarinaPetrovac; both are solo client builds.
export const M2E_CASE = {
  codeFile: "trips.js",
  arch: `netlify ── react 19 SPA (vite)
 │  services/ per-domain axios
 │   clients · bearer JWT per call
 │  sockets/ one io() singleton
 │   dev/prod url switch
 │
 └─ heroku ── express 5 + mongoose
     ├ auth  bcrypt + jwt (30d)
     │   protect → req.user
     ├ trips  join / leave / byCity
     │   idempotent participants[]
     ├ messages  history REST
     └ socket.io  room per trip
         activity_\${id} · persisted
         to mongo · system msgs

team of 4 · feature branches + PRs
my slice: discovery → join → chat`,
  notes: `## built with a team of four

- nine days, real git flow:
  feature branches, PRs, merge
  conflicts and all. I merged the
  final PRs on both repos and
  wired the prod URLs + heroku
  Procfile.

- my vertical slice, client and
  server: browse trips by city,
  join/leave with idempotent
  server checks, and a live
  room-per-trip chat persisting
  every message to mongo.

- own-message alignment broke:
  mongo ObjectId !== string. both
  tiers now normalize userId with
  String() before comparing.

- socket listeners leaked across
  route changes — named handlers
  + socket.off cleanup in the
  effect fixed it.`,
  code: `// tripController.js — join a trip
export async function joinTrip(req, res) {
  try {
    const trip =
      await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    // idempotent: joining twice
    // doesn't duplicate you
    if (trip.participants
        .includes(req.user._id)) {
      return res.json(
        { message: "Already joined" });
    }

    trip.participants.push(req.user._id);
    await trip.save();

    res.json({ success: true, trip });
  } catch (err) {
    res.status(500)
      .json({ message: err.message });
  }
}`,
};

export const VILLA_CASE = {
  codeFile: "responsive.ts",
  arch: `cloudflare worker ── static assets
 │  dist/ from astro build
 │   _astro/* immutable, 1y
 │   everything else revalidates
 │
 └─ astro 7, strict TS, zero UI lib
     ├ config/  property · site
     │   i18n (sr + en) · media
     ├ lib/     responsive.ts
     │   avif + webp + jpg per width
     │   hero.ts portrait crop
     ├ components/ 15 .astro files
     │   scoped css, no runtime
     └ scripts/ 5 native TS files
         nav · reveal · gallery
         booking-bar · hero-video`,
  notes: `## what I made sure of

- phones were downloading the full
  landscape hero and cropping most
  of it away. hero.ts now renders a
  3:2 portrait set at build time
  from the same photo, and the
  layout preloads the right one.

- Cloudflare merges every matching
  _headers rule, so a /* Cache-
  Control was being concatenated
  onto the /_astro/* one and the
  shortest max-age won. only the
  hashed path sets it now.

- one canonical host: www → apex
  301 at the edge, hreflang for
  both locales, x-default on sr.

- no unconfirmed facts on the page.
  the VacationRental JSON-LD is
  generated from the same config
  the owner signed off on.`,
  code: `// lib/responsive.ts — one photo, three formats
export async function buildResponsiveSet(
  image: ImageMetadata,
  widths: readonly number[],
  quality = QUALITY,
): Promise<ResponsiveSet> {
  // never upscale: candidate widths
  // are clamped to the source width
  const list = clampWidths(widths, image.width);
  const [avif, webp, jpg] = await Promise.all([
    getImage({ src: image, widths: list,
      format: 'avif', quality: quality.avif }),
    getImage({ src: image, widths: list,
      format: 'webp', quality: quality.webp }),
    getImage({ src: image, widths: list,
      format: 'jpg', quality: quality.jpg }),
  ]);
  // the <img src> fallback is a mid-size
  // rendition, not the largest one
  const mid = list[Math.floor(list.length / 2)]
    ?? image.width;
  const fallback = await getImage({ src: image,
    width: mid, format: 'jpg' });
  return {
    avif: avif.srcSet.attribute,
    webp: webp.srcSet.attribute,
    fallbackSrc: fallback.src,
    fallbackSrcset: jpg.srcSet.attribute,
    width: image.width,
    height: image.height,
  };
}`,
};

export const MANDARINA_CASE = {
  codeFile: "reveal.ts",
  arch: `cloudflare worker ── static assets
 │  dist/ from astro build
 │
 └─ astro 7, strict TS
     ├ config/property.ts
     │   verified facts only
     │   null hides a section
     ├ i18n/  me.ts · en.ts
     │   both satisfy Translations
     │   missing key = type error
     ├ content/media.ts
     │   photo manifest: alt,
     │   caption, placement, focal
     ├ components/ 20 .astro files
     └ scripts/ 6 native TS files
         menu · reveal · gallery
         booking-bar · hero-video
         magnetic`,
  notes: `## what I made sure of

- content is data, not markup.
  the owner's facts, both
  translations and every photo
  live in typed files, so a
  wrong or missing value fails
  astro check instead of
  shipping.

- the lightbox is a native
  <dialog>: focus trap, Escape
  and focus restore come free.
  arrows, swipe and a live
  counter are the only code.

- motion is opt-in by device.
  the hero video attaches only
  on wide screens with no
  data-saver, no slow network
  and no reduced-motion, and
  pauses off-screen. magnetic
  links stay still on touch.

- if the IntersectionObserver
  never fires, a 4s safety net
  reveals everything anyway.`,
  code: `// scripts/reveal.ts — never hide content
const targets =
  document.querySelectorAll<HTMLElement>('[data-reveal]');
const reduced = window.matchMedia(
  '(prefers-reduced-motion: reduce)').matches;

if (targets.length) {
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
    targets.forEach((el) => observer.observe(el));

    // safety net: never leave content hidden
    // if an observer callback never fires
    window.setTimeout(
      () => targets.forEach((el) => el.classList.add('is-visible')),
      4000,
    );
  }
}`,
};

export type CaseFile = typeof CRYPTOFLOW_CASE;

export const CASES: Record<string, CaseFile> = {
  "Vaky.me": VAKY_CASE,
  CryptoFlow: CRYPTOFLOW_CASE,
  "Ronin Duel": RONIN_CASE,
  "Arc: Anime Tracker": ARC_CASE,
  Meet2Explore: M2E_CASE,
  "Villa Vučje": VILLA_CASE,
  "Mandarina, Petrovac": MANDARINA_CASE,
};

// Every screenshot in public/images/projects ships as a full-width .webp and
// a 640px "-thumb.webp" twin. The /work index and the chat's gallery strip
// render at 288px or less, so they take the twin.
export const thumbOf = (src: string) => src.replace(/\.webp$/, "-thumb.webp");

export const projectBySlug = (slug: string): Project | undefined =>
  PROJECTS.find((p) => p.slug === slug);
