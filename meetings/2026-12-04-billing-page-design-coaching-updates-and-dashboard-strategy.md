# Billing page design, coaching updates, and dashboard strategy — 2026-12-04

**Source:** Granola note https://notes.granola.ai/d/not_el27gjrdm25o8c  
**Meeting time (calendar start, as recorded):** 2026-12-04T15:06:40-04:00  
**Known participants:** Esteban Barrera (note creator) ([email redacted])  
**Transcript:** not available — Granola transcripts require a paid Granola plan, so only the AI summary (and private notes, if any) could be exported.  
**Export:** Granola connector, read-only, January 1, 2027. Summary text is verbatim as returned.

> This meeting is mostly about portal billing, coaching and dashboard design. It is included because it also records an early RPM product-direction discussion (section "RPM Product Direction and Typography").

## Private notes

*(none — status: empty)*

## AI summary

### Marketing Sidebar: Stacy’s Form Routing Issue

- Marketing asked Stacy to handle a task normally owned by Jane (out on leave)
- AI changed form income range options when asked to update routing, because the submitted spec listed wrong options
- Root issue: overlapping ranges (e.g. $50k–$100k and $100k–$500k share the $100k boundary), making ranges non-discrete
- Stacy flagged it for PM oversight; not critical but needs resolution

### Coaching Page

- New component reuse approved: matches existing design, intentionally looks unchanged
- Remaining concern: the three-step progress indicator feels clickable/sequential
  - User never sees it again after step one, which feels incongruent
  - May revisit; rest of the page is essentially ready
- Scheduling text: agreed to remove it, reduces awkward white space on the right
- Typography: font sizes for title vs. content still too similar, needs more differentiation

### Billing: Overview and Card Design

- Tabs (bundles, bonuses) and sort/filter bar: remove both
  - Bundles and bonuses can’t display contents, so showing them is meaningless
  - Most users won’t have enough items to warrant sorting
- Plat members: open question on whether rooming/trip purchases appear in billing
  - Need to ask Nick
- Billing cards: bright colored banner at top makes each card hard to read as a unit
  - Eye jumps to banner and “Pay Now” button, loses the card as a whole
  - Suggestion: try a subtle gradient background instead of the solid color bar
  - Logo placement: consider moving logo next to product name, drop the banner

### Billing: Transaction History Table

- Align layout with the cleaner reference design: date, item, card, status, amount
- Remove “installment X of Y” label (can’t reliably calculate this)
- Remove transaction count summary text above the table
- “Item” and “Description” columns likely redundant: propose collapsing to one column
  - Confirm with Nick whether back end returns distinct values for both
- Invoice number: keep for now, revisit with Nick (relevant if receipt download is supported)
- Download CSV: move button to top right regardless of scroll type
- Scroll/pagination: ask Deb what’s currently implemented
  - Preference for auto-load-more only if CSV button is at the top
  - Infinite scroll risks burying the download button
- Empty state needed for new users with no transactions

### Billing: Payment Plan Detail Pages

- Remove “X of Y payments” calculation throughout (unreliable with partial payments)
- Status color: red on the status badge is sufficient; remove secondary red text elsewhere
- Amount/status position: pick one consistent layout across all billing pages (amount on the right)
- Payment schedule table: use same column structure as transaction history
- “Pay Now” vs. “Pay Off Early” cards:
  - If on time: only show “Pay Off Balance” (no “Pay Now” needed)
  - If past due: replace “Pay Off Early” with “Pay Past Due” card, or show both
  - Confirm logic with Nick; also explore partial payment option on the card
- Managed plan card: “Make a Payment” button doesn’t make sense for auto-installments; remove
- Download icon for failed/pending rows: use disabled/greyed-out state rather than hiding it
- Side sheet summary: currently duplicates card info; only useful if receipt PDF download is supported
  - Ask Nick about PDF receipt availability; if not, consider bypassing side sheet with a direct download icon

### Profile and Schedule Credits

- Profile: small updates already merged (removed street address, certificate counter, add-details prompt)
- Schedule credits: complete, ready to hand off to Stacy
- Coaching page: minor UI tweak remaining, then ready

### Dashboard: First Impressions and Priority Hierarchy

- Tony AI placement: too far down on most variants; should be near the top
- Hero headers: too large, dominate the full screen
  - Dashboard should feel like an overview, not a repeat of inner pages
  - Consider condensed hero + grid layout to surface multiple items at once
- Suggested priority order for dashboard modules:
  1. Most recently purchased item (easy to find, near top)
  2. Tony AI (present for both owners and non-owners, contextually framed)
  3. Events (carousel or calendar, emotionally engaging)
  4. Payment alerts, expiring coaching, address confirmations
- Audio program widget: reduce visual weight; keep near top but not full-width hero
- Store/supplements/book highlights: likely to be dropped; don’t invest design time

### Tony AI Module and Dashboard States

- Current design reads as a sales state even for existing users
  - “Continue” + download CTAs feel like acquisition copy, not engagement
- Proposed contextual states:
  - Event coming up: prompt user to prep with Tony AI for that event
  - Program in progress: encourage continuing or going deeper
  - Post-coaching: “Expand on what you discussed with your coach”
- Ideal (TBD feasibility): surface last Tony AI conversation on the dashboard
- Crew section: only surface after user has attended the relevant event; confirm framing with Julie
- Needs-your-attention section: may not need its own block if event cards already surface the next action inline

### RPM Product Direction and Typography

- RPM approach: greenfield, design-engineer role means AI can unblock dev walls
- Product philosophy: progressive disclosure, like a game introducing mechanics layer by layer
  - First release: just categories (vision, result, purpose, massive action)
  - Planning and scheduling mechanics introduced once categories are mastered
  - Pull in Time of Your Life content interactively as users go deeper
- Esteban to start listening to Time of Your Life next week
- Typography: recurring feedback across all pages
  - Title and body font sizes too similar, making hierarchy hard to parse
  - Reference: good examples use color, size, and capitalization together to differentiate
  - Recommendation: spend dedicated time studying typography fundamentals

### Next Steps

- **Apply billing feedback: gradients, remove tabs/sort bar, fix card layout** (Esteban)

  Covers gradient on cards, removing bundle/bonus tabs, aligning transaction table, fixing status color and amount position.
- **Ask Nick about billing back-end data**

  Confirm: plat member trip/rooming purchases in billing, item vs. description column distinction, receipt PDF support, and payment plan logic for overlapping due dates.
- **Ask Deb about transaction table scroll behavior**

  Determine if current implementation is infinite scroll, load-more, or pagination before finalizing layout.
- **Revisit typography across all pages** (Esteban)

  Title and content font sizes are too close throughout; study typography fundamentals and apply clearer size/color/weight hierarchy.
- **Collect and document dashboard feedback for Esteban**

  Articulate concrete layout direction: Tony AI placement, hero size, module priority order, and contextual Tony AI states.
- **Start listening to Time of Your Life (Esteban)**

  Begin next week; foundational for RPM product direction without relying on AI summaries.
