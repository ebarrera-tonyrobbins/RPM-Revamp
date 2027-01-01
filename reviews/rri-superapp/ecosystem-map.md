# Tony Robbins / Robbins Research International (RRI) Digital Product Ecosystem Map

**Research date:** 24 August 2026 (America/Santo_Domingo, AST)  
**Scope:** Public, primary-source research only. No logins. Unverified items are marked as such.  
**Legal entity (apps, shop, events, support):** Robbins Research International, Inc., 9051 Mira Mesa Blvd, P.O. Box 261229, San Diego, CA 92196. Support email: `[email redacted]`. Sales phone commonly listed as [phone redacted] / [phone redacted].

This is a factual inventory of what exists in the wild as of late August 2026, for a superapp exploration. It does not invent products.

---

## How to read this

Status labels:
- **Live** — public page/app is current, updated in 2025–2026, or actively selling future dates.
- **Stale** — listing exists but last material app update is years old, or content is leftover from a prior cycle.
- **Unclear** — public evidence is incomplete, conflicting, or behind a login/paywall.

Platform notes are only what is visible from public pages, store listings, CDN hosts, package IDs, and support docs. Internal CRM/OMS is not fully visible from outside.

---

## 1. Inventory

### 1.1 Official websites and brand properties

| Product / property | Job it does | Platform (visible) | URL | Status |
|---|---|---|---|---|
| tonyrobbins.com | Master brand hub: events, programs, shop, coaching, blog, podcast embed | Modern CMS (Sanity images: `cdn.sanity.io`); shop catalog uses Shopify (`cdn.shopify.com`) | https://www.tonyrobbins.com/ | Live |
| Programs hub | Lists paid memberships: Inner Circle, a business community, Platinum Partnership, Tony Robbins AI | Same site | https://www.tonyrobbins.com/programs | Live |
| The Robbins Success System | Positions the 4-part model: Immersion / Coaching / Daily Tools / Community | Same site | https://www.tonyrobbins.com/the-system | Live |
| Events index | Browse upcoming events; phone CTA [phone redacted] | Same site | https://www.tonyrobbins.com/events | Live |
| Events calendar | Date grid + filters for UPW, Life & Wealth Mastery Fiji, Love & Passion, Advanced Business Mastery, RPM, Date With Destiny, Business Mastery, Life Mastery, Wealth Mastery | Same site | https://www.tonyrobbins.com/events-calendar | Live |
| go.tonyrobbins.com | High-conversion landing / checkout pages for events, AI, coaching (separate from the marketing site) | Custom landing stack (not Eventbrite/Cvent) | e.g. https://go.tonyrobbins.com/upw · https://go.tonyrobbins.com/tony-ai · https://go.tonyrobbins.com/dwd · https://go.tonyrobbins.com/rpm | Live |
| Members Portal | Account, tickets, workbooks, coaching info, billing | `portal.tonyrobbins.com` | https://portal.tonyrobbins.com · password help: https://portal.tonyrobbins.com/login/password-help | Live (login-gated) |
| Client Experience Support | Help center for apps, events, portal, RPM, Time to Rise | Zendesk-style `/hc/` behind Cloudflare | https://support.tonyrobbins.com/ · https://www.tonyrobbins.com/help | Live |
| Tony Robbins Arena (web) | Membership communities: Inner Circle, Business Accelerator, Mastery Community | Mighty Networks (`mightynetworks.com` terms; Play Store publisher Mighty Software) | https://arena.tonyrobbins.com/ | Live |
| Time to Rise Summit | Annual free 3-day virtual summit (Jan). 2026 ran Jan 29–31. Next year’s dates posted late December. | Dedicated site + tonyrobbins.com event/blog pages; delivery via YouTube (free) and Zoom (Gold/VIP) | https://timetorisesummit.com/join-now · https://www.tonyrobbins.com/events/time-to-rise-summit | Live (between cycles as of 24 Aug 2026) |
| Tony Robbins Europe / UPW Europe | Official European UPW organizer (Greator). Cologne in-person 3–6 Sep 2026. Separate tickets, FAQ, onsite flow. | Greator-owned site | https://www.tony-robbins-europe.com/ | Live |
| Robbins-Madanes Training (RMT) | Official life-coach certification school of Tony Robbins & Cloe Madanes (Strategic Intervention). Core 100 / Core 200. Separate brand and login. | rmtcenter.com | https://rmtcenter.com/ | Live |
| The Tony Robbins Foundation | Nonprofit: Basket Brigade, youth leadership, inmate empowerment, grants, event scholarships, merch shop | Separate site | https://www.thetonyrobbinsfoundation.org/ · https://www.tonyrobbins.com/contribution | Live |
| Namale Resort & Spa | Tony-owned luxury resort in Savusavu, Fiji; venue for Life & Wealth Mastery | Separate hospitality site | https://www.namalefiji.com/ | Live |
| Unshakeable.com | Book / wealth-playbook marketing site (Tony Robbins + Peter Mallouk / Creative Planning) | Separate promo site | https://www.unshakeable.com/ | Live (book promo; not a product portal) |
| Sage Robbins | Partner brand: newsletter *The Mirror*; co-leads relationship content and Love & Passion / Date With Destiny relationship days | Separate site | https://www.sagerobbins.com/ | Live |
| Steno.ai (vendor) | Built the Tony Robbins AI Twin; package ID `com.steno.ai.coachingai` | Third-party AI-twin platform | https://steno.ai/ · https://www.steno.ai/blog/the-future-is-personal-tony-robbins-ai-twin | Live (vendor, not an RRI property) |
| CoachingAI.com | Web client for Tony Robbins AI (text/chat) | Steno-powered web app | https://CoachingAI.com (cited in official support) | Live (not independently fetched; cited by RRI support) |
| RPMplanner.com | Web RPM Planner + “Tony RPM AI” (voice coaching on web only) | Separate web app | https://RPMplanner.com (cited in official support) | Live (not independently fetched; cited by RRI support) |
| Life Force (book + adjacent health brand) | Book *Life Force*; tonyrobbins.com AI page also links “Lifeforce Nutraceuticals.” lifeforce.com is a biomarker/clinician health service (“You’ve read the book. Now take control.”). Ownership vs. partnership is not fully evidenced from public pages. | Separate commercial site | https://www.lifeforce.com/ | Live, adjacent; relationship to RRI not fully evidenced |
| Creative Planning | Tony is publicly disclosed as Chief of Investor Psychology; Wealth Mastery is taught with “trusted financial partners.” Not an RRI product. | Creative Planning RIA | Disclosed on https://www.tonyrobbins.com/events/wealth-mastery | Live, adjacent |

**High-level brand language (from public pages, not a design audit):** cinematic video-first heroes; high-energy first-person copy (“progress equals happiness,” “unshakeable,” “breakthrough,” “extraordinary life,” “the life you want is still waiting for you”); testimonial-heavy; science claims (Stanford Snyder Lab); phone-first CTAs. Shop photography is product-studio. Arena/Mighty Networks looks like a community product, not the cinematic marketing site. Europe/Greator is a distinct visual system.

---

### 1.2 Events (live catalog as of 24 Aug 2026)

Official calendar filters: Unleash the Power Within, Life & Wealth Mastery Fiji, Love & Passion Weekend Workshop, Advanced Business Mastery, Rapid Planning Method, Date With Destiny, Business Mastery, Life Mastery, Wealth Mastery.

| Event | Job it does | Format / next public date | URL | Status |
|---|---|---|---|---|
| Unleash the Power Within (UPW) | Flagship 4-day identity/state event; firewalk in-person; board-break virtual | In-person Miami 5–8 Nov 2026 (Kaseya Center area: 601 Biscayne Blvd); virtual option; Europe Cologne 3–6 Sep 2026 via Greator. Marketing copy says Tony does UPW in person once a year in North America. | https://www.tonyrobbins.com/events/unleash-the-power-within · https://go.tonyrobbins.com/upw | Live |
| Date With Destiny | 6-day identity/values/purpose redesign; Tony + Sage on relationships | In-person Palm Beach Convention Center + virtual, 4–9 Dec 2026 | https://www.tonyrobbins.com/events/date-with-destiny · https://go.tonyrobbins.com/dwd | Live |
| Date With Destiny Leadership | Leadership overlay around DWD | Virtual Eastern, 2–9 Dec 2026 — calendar says **Coming soon** | Calendar: https://www.tonyrobbins.com/events-calendar | Unclear (listed, not sold on a full event page found) |
| Business Mastery | 5-day business operating system (map, marketing, sales, finance, implementation) | Virtual 13–17 Jan 2027; later in-person West Palm Beach listed Jul 28–1 (2027) | https://www.tonyrobbins.com/events/business-mastery | Live |
| Advanced Business Mastery | Highest-level business event; application-only; includes 6 coaching sessions + Mastering Influence audio + 2 team seats + private Facebook group | Virtual 15–18 Oct 2026 | https://www.tonyrobbins.com/events/advanced-business-mastery | Live |
| Leadership Academy | 4-day leadership / NLP / influence immersion | Virtual (July 2026 FAQ exists on support); homepage treats it as “Become a great leader” | https://www.tonyrobbins.com/events/leadership-academy | Live |
| Rapid Planning Method (RPM) | 2.5-day life-design / productivity event; includes 30 days of RPM software then $39/mo | Virtual 23–25 Oct 2026; $995 with promo code RPMSAVE300 | https://www.tonyrobbins.com/events/rapid-planning-method · https://go.tonyrobbins.com/rpm | Live |
| Life Mastery | Health, energy, emotional mastery | Virtual 22–25 Apr 2027 | https://www.tonyrobbins.com/events/life-mastery | Live |
| Wealth Mastery | Money mindset + investing with Tony’s financial partners | Virtual 20–22 Aug 2027 | https://www.tonyrobbins.com/events/wealth-mastery | Live |
| Life & Wealth Mastery Fiji | Luxury health + wealth + relationships retreat at Namale | In-person Fiji 9–15 Sep 2026, 21–27 Oct 2026, then multiple 2027 dates | https://www.tonyrobbins.com/events/life-and-wealth-mastery-fiji | Live |
| Love & Passion Weekend Workshop | Relationship/intimacy workshop with Tony & Sage (positioned as DWD applied to intimate relationships) | Virtual 25–27 Sep 2026 | https://go.tonyrobbins.com/love-passion-weekend-workshop | Live |
| Time to Rise Summit | Free 3-day virtual acquisition event (7th annual in 2026) | Jan 29–31 2026 already ran; next cycle announced late December | https://timetorisesummit.com/join-now | Live (off-cycle in Aug) |
| Mastery University | Bundle: Date With Destiny + Life Mastery + Wealth Mastery + 1:1 Results Coaching + strengths profile; 24 months to complete | Sold by phone [phone redacted]; blog/program page rather than a full e-commerce SKU | https://www.tonyrobbins.com/blog/mastery-university | Live |
| UPW high-school credit add-on | Elective credit via Foundation Academies / Puder.AI — **separate** from RRI ticket | After ticket purchase, enroll on Puder.AI | https://go.tonyrobbins.com/personal-leadership-peak-performance-course | Live, adjacent |

**Ticket tiers evidenced for UPW (Miami Nov 2026, go.tonyrobbins.com/upw):**

| Tier | Public price (promo) | Digital / onsite extras evidenced |
|---|---|---|
| General Admission in-person | $845 (retail $1,195) | 4-day in-person, Firewalk, post-event implementation workshop, private UPW community, 25 meals donated |
| Virtual | $495 (retail $695) | 4-day virtual, board-break (not firewalk), workshop, community, 25 meals |
| VIP | retail $1,995 (sale price not fully extracted) | Premium VIP seating + Ultimate Edge program + 100 meals |
| Diamond | retail $3,995 | Front-row, exclusive/private registration & entrance, Ultimate Edge, 250 meals |
| Executive | Referenced as a free upgrade on some GA offers and on a referral LP | Seating closer to stage; not fully specified on the primary event page |

Group sales: call, not self-serve. Day-2 afternoon satisfaction guarantee (refund or credit). Transfer $75 up to 30 days out; or convert to 1-year non-refundable UPW voucher.

**Ticketing / registration stack (what is visible):**
- **Not** Eventbrite or Cvent on public RRI pages.
- Discover on tonyrobbins.com → buy on go.tonyrobbins.com or “apply/schedule a call” for higher-ticket events.
- After purchase: confirmation email + Members Portal event dashboard (tickets, certificates, check-in link).
- Virtual: **Zoom**, one unique login per ticket, one device. ChromeOS called out as unsupported in Leadership Academy FAQ.
- Event comms: **Telegram channel** + **private Facebook group**.
- Onsite Europe (Greator FAQ): QR from confirmation email + ID → wristband + printed name-badge lanyard + physical workbook. Wristband + lanyard are the 4-day credentials.
- High-school credit enrolls on **Puder.AI**, separate from RRI.
- Salesforce is a *testimonial/client* (Marc Benioff quote), not evidenced as the public ticketing platform.

---

### 1.3 Mobile apps (App Store / Play Store)

All four current RRI-seller apps below. No official dedicated “UPW attendee / badge / networking” app was found.

| App | Job it does | Stores / IDs | Ratings (public) | Last update evidenced | Status |
|---|---|---|---|---|---|
| **Tony Robbins** (Tony Robbins AI) | 24/7 voice+text AI coach in Tony’s voice; 23 languages; memory; $39/mo unlimited. Web twin at CoachingAI.com. Built by Steno. Seller: RRI. | iOS: https://apps.apple.com/us/app/tony-robbins/id6740523783 · Android: `com.steno.ai.coachingai` https://play.google.com/store/apps/details?id=com.steno.ai.coachingai | **4.8 / 5** from **2.4K** iOS ratings. Play: 10K+ downloads, ~1.06K reviews (star average not extracted). | iOS 2.0.3 “4d ago” (≈20 Aug 2026). Play updated **21 Aug 2026**. | **Live, actively shipped** |
| **Tony Robbins Arena** | Mighty Networks community home for Inner Circle (and Arena also hosts Business Accelerator + Mastery Community). Feed, lives, peer group. IAP $97.99/mo or $999.99/yr. | iOS: https://apps.apple.com/us/app/tony-robbins-arena/id1639175511 · Android: `com.mightybell.tonyrobbinsarena` | **4.8 / 5** from **321** iOS ratings. Play: 10K+ downloads, ~130 reviews. | iOS 8.279.80 **12 Aug 2026**. Play **18 Aug 2026**. | **Live** (white-label Mighty Networks; audio-player complaints in reviews) |
| **Breakthrough by Tony Robbins** | Catalog of classic audio/video programs (Ultimate Edge, Personal Power II, Time of Your Life, etc.), ~$249.99 each IAP. Workbooks live in the Members Portal, not the app. | iOS: https://apps.apple.com/us/app/breakthrough-by-tony-robbins/id1485353661 · Android: `com.tonyrobbins.breakthrough` | **4.9 / 5** from **7.1K** iOS ratings (legacy volume). Play: **100K+** downloads, ~311 reviews. Recent Play reviews (incl. Mar 2026 purchases) report lockouts and dead support. | iOS version **1.1.7 dated 6 Dec 2021**. Play updated **14 Aug 2024**. Copyright string still “© 2016”. | **Stale client, still sold.** Highest download count, weakest maintenance. |
| **RPM Go** | Companion to RPM Planner web: capture actions, day/week/month, AI assistant for capture, recurring actions. Advanced “Tony RPM AI” is **web-only**. | iOS only: https://apps.apple.com/us/app/rpm-go/id6748654423 · Support: Android **currently unavailable** | **4.5 / 5** from **18** iOS ratings | Version 2.0.0, **5 May** (year not printed; listing is current) | **Live, iOS-only, small user base** |
| **RPM-Lite** | Legacy RPM iOS planner tied to older Inner Circle onboarding | Historical App Store listing; last version 1.0.8 **11 Sep 2022** | Not re-verified 2026 | 2022 | **Stale / likely superseded by RPM Go** |

Official Breakthrough download page still live: https://www.tonyrobbins.com/breakthrough-app

**Not found as current RRI store apps:** dedicated event/badge app, priming-only app, Platinum app, coaching-session app, Foundation app.

---

### 1.4 Memberships and commercial products

| Product | Job it does | Price (public) | Where it lives digitally | Status |
|---|---|---|---|---|
| Inner Circle | Ongoing training + community. Marketing: 2×/year live with Tony, weekly coach calls, Arena community, Breakthrough catalog, weekly SMS. Store listing still says **3×/year** Tony lives — copy conflict. | $97/mo or $990/yr (site). IAP $97.99 / $999.99. | Arena app + arena.tonyrobbins.com; Breakthrough for the audio library; portal for workbooks | Live |
| Platinum Partnership | Application-only elite peer group: travel, Tony/Sage access, Platinum seating/lounge, 1:1 Platinum coaching, full Breakthrough collection, Foundation donation | **Not listed on the 2026 marketing page.** Older terms page cites 2nd-year $75k / 3rd+ $65k with $15k activation; 2016 member guide is stale. Do not treat those as current first-year price. | Apply on site; community historically Facebook + private web. Terms still mention “Platinum Partner membership portal or Facebook group.” | Live (sales), digital layer **partially opaque** |
| Tony Robbins AI | On-demand AI twin | $1 / 30-day trial then **$39/mo**, or $39 IAP. 2025 launch PR said $99/mo — **superseded**. | App + CoachingAI.com + go.tonyrobbins.com/tony-ai + portal cancel under Recurring Billing | Live |
| Results Coaching | Human 1:1 coaches trained in Robbins methods; free 30-min strategy session as funnel | Price not on public page (industry chatter $4.5k–$18k+ is **not** primary-source) | tonyrobbins.com/results-coaching · go.tonyrobbins.com/results-coaching-gift · portal shows coach contact, DISC, Personal Outcomes Form, upcoming sessions | Live |
| Business Coaching | Business-flavored 1:1 | Not listed | https://www.tonyrobbins.com/business-coaching | Live |
| Breakthrough Collection (8 programs) | Daily-tools layer of The System: Creating Lasting Change, Ultimate Relationship, Ultimate Edge, Money Masters, Time of Your Life, Body You Deserve, Personal Power, Mastering Influence | ~$249.99 each in-app; also sold on site | Shop + Breakthrough app + portal workbooks. Inner Circle / Platinum include the library. | Live |
| Shop (books, digital, journals, supplements) | Direct retail | Various | https://www.tonyrobbins.com/collections/all — Shopify-backed. SKUs include Personal Power, Ultimate Edge, Unshakeable playbook, Breakthrough Complete Collection, **PEAK HEALTHSPAN™**, **PEAK REST™** | Live |
| RPM software | Ongoing planner after the RPM event | 30 days included with ticket, then **$39/mo** unless cancelled | RPMplanner.com + RPM Go iOS | Live |
| Mastery University | Multi-event + coaching bundle, 24-month window | Phone-sold | Events + coaching + “Online Strengths Profile” | Live |
| Arena: Business Accelerator | Post-Business Mastery (or similar) entrepreneur community | Not independently priced on Arena marketing page | https://arena.tonyrobbins.com/ | Live |
| Arena: Mastery Community | Peer space for Mastery students | Not independently priced | https://arena.tonyrobbins.com/ | Live |

---

### 1.5 Content platforms (owned vs. third-party)

| Channel | Job | URL / home | Status |
|---|---|---|---|
| The Tony Robbins Podcast / Channel | Interviews + event excerpts. Homepage embeds recent 2026 episodes (Apr 15 2026 Donna Eden; Mar 2026 Anastasia Soare, Joe Lonsdale, etc.). | Site: tonyrobbins.com (podcast module) · Apple: https://podcasts.apple.com/us/podcast/the-tony-robbins-channel/id1098413063 (4.3 / 6.3K; biweekly) · RSS via Libsyn: tonyrobbins.libsyn.com · Audible podcast: https://www.audible.com/podcast/The-Tony-Robbins-Podcast/B0DTLBLLKM | Live |
| YouTube @TonyRobbinsLive | Free video of podcasts, RPM/event promos, Time to Rise free stream | Referenced across podcasts and support (“watch on YouTube @TonyRobbinsLive”) | Live (not independently stats-audited here) |
| Audible (books) | *Awaken the Giant Within* 35th anniversary edition and the backlist (*Money: Master the Game*, *Unshakeable*, *Life Force*, *Holy Grail of Investing*, etc.) | https://www.audible.com/author/Tony-Robbins/B001LHUY84 | Live, third-party |
| Breakthrough app / shop | Paid owned courses (the actual curriculum library) | See apps + collections/all | Live |
| Inner Circle / Arena | Ongoing video training + community | Arena | Live |
| Facebook groups | Per-event private groups (UPW, Advanced Business Mastery, Inner Circle historically, Platinum) | Invite-only; not a first-party product | Live, off-platform |
| Telegram | Virtual-event ops channel | Off-platform | Live during events |
| Books page | Canonical book list | https://www.tonyrobbins.com/tony-robbins-books | Live |
| Unshakeable.com | Book funnel | https://www.unshakeable.com/ | Live |
| Foundation gift shop | Apparel/jewelry | thetonyrobbinsfoundation.org/gift-shop | Live |

Paid courses are **owned** (Breakthrough + shop + event manuals). YouTube/podcasts/Audible are **distribution**, not the course portal.

---

### 1.6 AI / chatbot / concierge (what is actually live)

There **is** a live Tony AI product. It is not a rumor.

| Surface | What it is | Evidence |
|---|---|---|
| Tony Robbins AI mobile app | Voice-to-voice + text, memory, 23 languages, $39/mo | App Store, Play Store, tonyrobbins.com/programs/tony-ai, PR Newswire 23 Apr 2025 launch |
| CoachingAI.com | Web text/chat | Official support article “How to Install and Use the Tony Robbins AI App” |
| Members Portal | Billing/cancel; SSO claim includes “Tony AI” | support.tonyrobbins.com SSO article |
| Tony RPM AI | Separate AI inside RPM Planner **web**; voice conversations web-only; RPM Go only does simple AI capture | RPM Planner support article |
| Event “concierge” | Human CS booth inside the Event Dashboard during virtual events; phone specialists for sales | Leadership Academy / UPW support FAQs |
| Onsite NFC/AI swag | Tap2Interact case study of **NFC LED wristbands for Tony’s 60th birthday fundraising** (~$1M). **Not** evidenced as standard 2026 UPW credentialing. | https://tap2interact.com/tony-robbins/ |

No public “Platinum AI concierge” or in-arena networking bot was found.

Launch pricing in the 23 Apr 2025 PR ($1 for 14 days, then $99/mo) does **not** match the August 2026 store/site ($1/30 days then $39/mo, or $39 IAP). Use the 2026 store figures.

---

## 2. Identity and account situation

**Official claim (RRI support, “Troubleshooting Login Issues for Tony Robbins Members Portal”):**

> Single Sign On is used across platforms. One set of credentials works for enrolled programs including **Breakthrough, Arena, and Tony AI**. Username = email in **lowercase**.

Portal capabilities listed publicly:
- Event tickets and participation certificates
- Breakthrough digital/printable workbooks + summary cards
- Membership billing / recurring payment method
- Coaching: coach contact, DISC results, Personal Outcomes Form, session schedule

**What public evidence actually shows — not a single wallet:**

| Identity island | Login | Notes |
|---|---|---|
| Members Portal | portal.tonyrobbins.com email/password | Canonical RRI account |
| Breakthrough app | Same membership email/password (SSO claimed) | Purchases from web, phone, events, or IAP all supposed to appear under “Your Courses” |
| Arena / Mighty Networks | SSO claimed *and* Inner Circle historically required a **separate** Mighty Networks signup via a one-time trial link (“URGENT: Action Required for your Inner Circle membership”). That migration copy is still on the old Inner Circle Hub. | Fragmentation risk: Mighty Networks native account vs RRI SSO |
| Tony Robbins AI | Support: “log in using your Tony Robbins AI credentials from your purchase or signup email.” App Store trial vs $1 web trial are **different**. Account generation “may take up to 24 hours.” | SSO claimed, but onboarding copy still talks about AI-specific credentials |
| RPM Planner / RPM Go | RPMplanner.com — separate product login in support docs | Not listed in the Breakthrough/Arena/Tony AI SSO sentence |
| Time to Rise | Free registrants vs Gold Card VIP (Zoom + portal). Free stream historically YouTube. | Mixed |
| RMT Center | Completely separate school login | Out of RRI SSO |
| Europe / Greator | Separate organizer, separate tickets, QR/ID onsite | Out of RRI SSO |
| Foundation, Namale, Unshakeable.com, Sage, Life Force, Creative Planning | Separate | Out of RRI SSO |
| Facebook / Telegram | Social logins, event-specific | No RRI identity |
| Puder.AI | Academic credit, independent | Out of RRI SSO |

**Net:** RRI is *trying* to consolidate around `portal.tonyrobbins.com` + SSO for Breakthrough / Arena / Tony AI. In the wild, a customer still holds multiple credentials, waiting periods, and third-party communities. That is the identity story a superapp would have to absorb or replace.

---

## 3. Event journey as it exists today

### Discover
- tonyrobbins.com home + /events + /events-calendar
- Paid social / YouTube / podcast → go.tonyrobbins.com landers
- Time to Rise (January) as the mass-acquisition top of funnel → UPW upsell
- Phone specialists [phone redacted], [phone redacted]) are first-class, not a fallback. Higher-ticket events (Business Mastery, Advanced BM, Leadership Academy, Platinum, Mastery University, Fiji) are **apply / schedule a call**, not open cart.

### Buy
- Self-serve cart on go.tonyrobbins.com for UPW, RPM, some DWD/AI/coaching funnels.
- Seat maps are **not** public; tiers are named (GA / Virtual / VIP / Diamond / Executive) not interactive.
- Confirmation email. Portal account created or attached (password-help flow if new).
- Europe: buy on tony-robbins-europe.com (Greator), not RRI cart.

### Prepare
From public support (UPW virtual Mar 2026, Business Mastery virtual, Leadership Academy Jul 2026, Time to Rise):
1. Install Zoom; test unique join link (one device).
2. Join **Telegram** event channel.
3. Join **private Facebook** group.
4. Complete pre-event questionnaire (Business Mastery).
5. Download workbook from portal (digital + print). Breakthrough owners also grab workbooks from portal, not the app.
6. Check Event Dashboard for schedule (“Tony Standard Time” — days often 10am–10pm+ ET).
7. In-person: travel/hotel is DIY (Miami page lists MIA/FLL and “where you’ll stay” but no official housing block tool was found). Fiji is a resort package at Namale — more bundled, details behind “learn more.”

### Onsite (in-person)
Evidence is strongest for **Europe UPW (Greator FAQ)** and general UPW marketing:
- Show QR from confirmation email + photo ID.
- Receive **admission wristband**, **lanyard with printed name badge**, **physical workbook**.
- Those physical items are the 4-day ticket. Loss = admission not guaranteed.
- Diamond: private/expedited entrance and front row.
- Platinum: marketing promises priority entrance, seating, lounge, guest UPW access.
- Firewalk (in-person UPW only). Virtual gets a board-break.
- No public evidence of a first-party attendee networking app, NFC badge for lead-scan, or official digital lanyard in 2026. NFC wristbands were a one-off birthday fundraiser, not the current credential.
- Customer Service desk onsite (refund window is Day 2 afternoon meal break).

### During (virtual)
- Zoom room + Event Dashboard CS booth.
- Telegram for ops.
- Facebook for peer community.
- Implementation workshop post-event (UPW).

### After
- Private Facebook group persists as the “Private UPW Community.”
- Optional Inner Circle / coaching / Breakthrough / Tony AI upsells.
- Participation certificate in portal.
- UPW credit voucher if converted.
- No evidenced first-party alumni graph, CRM-of-relationships, or attendee directory.

---

## 4. Platinum vs general audience (only what is evidenced)

**Marketing page (current):** https://www.tonyrobbins.com/programs/platinum-partnership

Publicly promised:
- Immersive international trips with Tony & Sage (the core differentiator — in-person, not an app)
- Platinum-level tickets: priority entrance, seating, lounge, plus guest access to UPW
- One-on-one Platinum coaching
- Next-level networking / peer group
- Tony’s complete Breakthrough Collection (100+ hours)
- Charitable contribution to the Tony Robbins Foundation baked into dues

**Terms page (legal, more specific, may lag marketing):** https://www.tonyrobbins.com/terms/platinum-partnership-program-at-event
- First-year: complimentary copy of all current retail multi-media programs (“Platinum Product Package”)
- Subsequent years: **three complimentary Diamond Premiere UPW tickets** (live or virtual) for guests, redeemable when the Partner attends; if Partner does not attend, tickets revert to GA
- 2nd year participation fee **$75,000** ($15k activate + $5k × 12); 3rd+ **$65,000** ($15k + $5k × 10) — **treat as last-published legal text, not a 2026 price card**
- Mentions a Platinum membership portal and Facebook group, and forbids soliciting other Partners there

**2016 Member Success Guide (stale, S3):** private Facebook, private site TonyRobbins.com/Platinum, 36 × 30-min coaching sessions, unlimited personal-development event access, 25% off products. Useful as historical shape, **not** 2026 gospel.

**What Platinum gets digitally vs in person, from public 2026 evidence:**

| | Digital (evidenced) | In person (evidenced) |
|---|---|---|
| Content | Full Breakthrough Collection | Same library + trip faculty |
| Community | Facebook group + a membership portal (existence confirmed in terms; UX not public) | Trips, lounges, seating, peer group |
| Coaching | Platinum 1:1 (channel — phone/Zoom — not specified publicly) | Access to Tony in “exclusive and intimate settings” |
| Events | Virtual UPW at Platinum/Diamond class if they choose virtual | Priority entrance, lounge, guest tickets |
| Commerce | Product discount in old guide; not restated on 2026 marketing page | n/a |

**General audience digital stack** is Inner Circle ($97) + Tony AI ($39) + Breakthrough a-la-carte + event Facebook groups + portal. Platinum is sold as a **life/travel peer group**, with digital as a bundle, not as a distinct product experience. There is no public Platinum superapp.

---

## 5. Fragmentation map — where a user bounces today

A single motivated customer who does UPW, buys Personal Power, joins Inner Circle, tries Tony AI, and later does RPM already touches:

1. tonyrobbins.com (discover)
2. go.tonyrobbins.com (buy)
3. Email (confirm)
4. portal.tonyrobbins.com (account, workbook, ticket, billing)
5. Zoom (attend virtual)
6. Telegram (ops)
7. Facebook (peers)
8. Breakthrough app (listen) — **stale**
9. Arena / Mighty Networks app (Inner Circle)
10. Tony Robbins AI app or CoachingAI.com (coach-in-pocket)
11. RPMplanner.com + RPM Go (if they did RPM)
12. support.tonyrobbins.com / phone
13. Possibly rmtcenter.com, tony-robbins-europe.com, timetorisesummit.com, Namale, Foundation, Sage, Unshakeable, Life Force — none of which share the portal

**Specific seams a superapp would be solving (grounded):**

| Seam | Evidence |
|---|---|
| Three first-party apps that do not contain each other | AI (Steno), Arena (Mighty Networks), Breakthrough (old native), plus RPM Go |
| Workbooks ≠ audio | Audio in Breakthrough; workbooks in portal |
| Community ≠ training library | Arena vs Breakthrough vs Facebook |
| Event ops ≠ product | Zoom + Telegram + Facebook + dashboard, no attendee app |
| AI is a fourth identity/product | Separate $39 sub; separate trial rules; Steno package ID |
| RPM is a fifth product | Event-gated software, iOS companion only, its own AI |
| Inner Circle copy conflict | Site: 2×/year Tony live; Arena store: 3×/year |
| Europe is another company | Greator tickets and onsite credentials |
| Coach scheduling is human/phone | Portal stores DISC + outcomes; public booking is “schedule a session,” not an in-app calendar the customer owns |
| Breakthrough looks abandoned while still generating 2026 complaints | Last iOS update 2021; Play 2024; reviews in 2026 about locked content |
| Higher tiers are still analog-luxury | Platinum trips, Diamond rope line, Fiji — digital is an accessory |

**What does *not* exist (searched, not found as live RRI products):**
- A unified superapp
- An official event networking / badge / NFC attendee app for 2026 UPW
- A Platinum-only mobile app
- Public Salesforce/Cvent/Eventbrite attendee portals
- A single content graph that knows “you did Day 2 of UPW, here’s the matching Breakthrough lesson + coach prompt + AI session”
- Cross-event alumni directory

---

## 6. Visual / brand (high level only)

- **Marketing site:** cinematic, video-led, dark immersive, slogan-dense, Stanford-stat callouts, celebrity testimonials (Serena Williams, Marc Benioff, etc.).
- **Commerce landers (go.tonyrobbins.com):** long-scroll offer pages, stacked bonuses, meal-donation line items, countdown/urgency.
- **Arena:** Mighty Networks default community chrome (not the cinematic brand).
- **AI app:** positioned as “Tony in your pocket,” voice-call metaphor.
- **Breakthrough:** older utility-player UI (from age of the binary).
- **Europe:** Greator brand system, not RRI.

No reliable public hex palette was captured without a visual audit; do not invent one.

---

## 7. Superapp opportunity (grounded, not a pitch deck)

The live ecosystem already *describes* a four-part system — Immersion, Coaching, Daily Tools, Community — then implements it as **four+ vendors**. A superapp would not be inventing the jobs; it would be collapsing jobs that already exist:

| System part | Today | Superapp-shaped hole |
|---|---|---|
| Immersion | Events on web + Zoom + wristband | Ticket, credential, schedule, workbook, onsite wayfinding, post-event recap in one place |
| Coaching | Human coaches in portal + Tony AI + RPM AI, unconnected | One coach surface: AI daily, human weekly, event interventions, shared notes |
| Daily Tools | Stale Breakthrough + portal PDFs + PEAK shop | One library with progress, workbooks, and shop entitlements |
| Community | Arena + Facebook + Telegram + Platinum FB | One identity-aware network (event cohort → Inner Circle → Platinum) |

Highest-confidence gaps from public evidence:
1. **Replace Breakthrough** (clearly neglected, still the library).
2. **Event companion** (nothing first-party onsite; Zoom/Telegram/Facebook are rented).
3. **Unify the two AIs** (Tony AI vs Tony RPM AI) and the human coach record.
4. **One login that actually includes RPM, events, and Europe** — SSO copy today is narrower than the product graph.
5. **Do not fake Platinum.** Their scarce goods are travel, proximity, and peer quality. Digital should serve those, not replace them.

---

## 8. Open questions (cannot answer from public info)

1. **True 2026 Platinum price, digital portal UX, and whether Platinum sits in Arena, a private web app, or still Facebook + CSVs.**
2. **Whether portal SSO is actually implemented** for Arena and Tony AI, or only claimed. Inner Circle’s Mighty Networks migration emails and AI-specific credentials suggest partial SSO.
3. **CRM / commerce backend.** Salesforce is a client/testimonial, not a confirmed RRI stack. Checkout engine on go.tonyrobbins.com (custom vs. a funnel builder) is not identified. Shop is Shopify-backed; CMS images are Sanity.
4. **Coach operating system:** what tool coaches use, whether sessions are Zoom/phone, how DISC is generated, whether AI transcripts are (or are not) shared with Results Coaches.
5. **Onsite US credentialing** — Europe QR/wristband/lanyard is documented; Miami/Palm Beach/Fiji flows are not equally documented. NFC/RFID beyond the birthday fundraiser: unknown.
6. **Date With Destiny Leadership** — on the calendar as “coming soon”; no sold page found.
7. **Business Accelerator and Mastery Community** — live on Arena; pricing, eligibility, and relationship to Inner Circle/Platinum not public.
8. **Life Force / PEAK / Creative Planning** — how much is RRI vs. partner P&L, and whether those accounts will ever share identity.
9. **RPM Android** — officially “currently unavailable”; no public roadmap.
10. **Data model:** can RRI see a single customer graph across event ticket, Breakthrough IAP, Arena, AI, RPM, and coaching, or are those four vendors’ databases? Package IDs (Steno, Mighty Networks, native Breakthrough) imply **no**.
11. **Ratings quality vs. marketing:** AI app’s “4.8 stars” is in the store; Play volume is modest (10K+ installs). Breakthrough’s 7.1K iOS ratings are mostly historical.
12. **Content rights / AI training corpus** — what of UPW/DWD is in Tony AI vs. remaining event-only. Marketing says trained on events and books; no inventory of which programs are in-model.
13. **Greator / Europe identity** — can a Cologne attendee use portal.tonyrobbins.com, or is that a separate customer record forever?
14. **Abandoned properties:** old Inner Circle Hub on tr.tonyrobbins.com still publicly describes the Arena migration; unclear if it is still serving members or is a zombie.

---

## 9. Primary source index

- Home: https://www.tonyrobbins.com/
- System: https://www.tonyrobbins.com/the-system
- Programs: https://www.tonyrobbins.com/programs
- Inner Circle: https://www.tonyrobbins.com/programs/inner-circle
- Platinum: https://www.tonyrobbins.com/programs/platinum-partnership
- Platinum terms: https://www.tonyrobbins.com/terms/platinum-partnership-program-at-event
- Tony AI: https://www.tonyrobbins.com/programs/tony-ai · https://go.tonyrobbins.com/tony-ai
- Results Coaching: https://www.tonyrobbins.com/results-coaching
- Business Coaching: https://www.tonyrobbins.com/business-coaching
- Shop: https://www.tonyrobbins.com/collections/all
- Breakthrough app promo: https://www.tonyrobbins.com/breakthrough-app
- Calendar: https://www.tonyrobbins.com/events-calendar
- UPW: https://www.tonyrobbins.com/events/unleash-the-power-within · https://go.tonyrobbins.com/upw
- DWD: https://www.tonyrobbins.com/events/date-with-destiny
- Business Mastery: https://www.tonyrobbins.com/events/business-mastery
- Advanced Business Mastery: https://www.tonyrobbins.com/events/advanced-business-mastery
- Leadership Academy: https://www.tonyrobbins.com/events/leadership-academy
- RPM event: https://www.tonyrobbins.com/events/rapid-planning-method
- Life Mastery: https://www.tonyrobbins.com/events/life-mastery
- Wealth Mastery: https://www.tonyrobbins.com/events/wealth-mastery
- Fiji: https://www.tonyrobbins.com/events/life-and-wealth-mastery-fiji
- Mastery University: https://www.tonyrobbins.com/blog/mastery-university
- Time to Rise: https://timetorisesummit.com/join-now
- Europe: https://www.tony-robbins-europe.com/
- Arena: https://arena.tonyrobbins.com/
- Portal: https://portal.tonyrobbins.com
- Support (SSO): https://support.tonyrobbins.com/hc/en-us/articles/47252709984147-Troubleshooting-Login-Issues-for-Tony-Robbins-Members-Portal
- Support (AI app): https://support.tonyrobbins.com/hc/en-us/articles/43361484539539-How-to-Install-and-Use-the-Tony-Robbins-AI-App
- Support (RPM): https://support.tonyrobbins.com/hc/en-us/articles/46252285061395-RPM-Planner-and-RPM-Go-Installation-and-Subscription-Guide
- Foundation: https://www.thetonyrobbinsfoundation.org/
- RMT: https://rmtcenter.com/
- Namale: https://www.namalefiji.com/
- Sage: https://www.sagerobbins.com/
- Unshakeable: https://www.unshakeable.com/
- Steno: https://steno.ai/
- AI launch PR (Apr 23 2025): https://www.prnewswire.com/news-releases/world-renowned-life-and-business-strategist-tony-robbins-launches-revolutionary-ai-coaching-app-302432048.html
- iOS Tony Robbins AI: https://apps.apple.com/us/app/tony-robbins/id6740523783
- iOS Arena: https://apps.apple.com/us/app/tony-robbins-arena/id1639175511
- iOS Breakthrough: https://apps.apple.com/us/app/breakthrough-by-tony-robbins/id1485353661
- iOS RPM Go: https://apps.apple.com/us/app/rpm-go/id6748654423

---

*Compiled 24 August 2026 from public web pages and store listings. Anything behind a login, sales call, or member PDF after 2016 is marked unclear rather than inferred.*
