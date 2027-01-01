# Tony AI and RPM: what the connected sources say

**Research date:** 2026-12-09 (Esteban's time, UTC-4). **Method:** read-only searches of Esteban's Granola notes and Slack. Nothing was posted, sent, reacted to or edited.
**Pitch:** `source/outcome-executive-pitch.txt` is now the product definition (see `pitch-analysis.md`). This file records what the connectors add about Tony AI, the team, the history and the timeline.

## Coverage and limits (read first)
- **Granola:** the connector returns only the **last 30 days** (free plan) and **transcript search is not available**. So I saw note summaries from Nov 10 to Dec 8, not transcripts and nothing older. Granola notes are Esteban's own, and AI-generated summaries can drop detail.
- **Slack:** search worked for public channels, private channels and DMs. Slack shows times in US Eastern. Eastern is 1 hour behind Esteban's zone, so I give dates, not clock times.
- **Not found anywhere:** Tony AI tech stack, any API or SDK doc, any design system doc for Tony AI, any engineering roadmap, any note from the Dec 8/9 kickoff call, and anything stating what "the January event" is. Those are listed as open questions in `stakeholder-questions.md`.
- I did **not** read #ai-app-testing (the channel named in a Jan 2025 post) or other engineering channels in depth. They are leads, not findings.

---

## 1. What Tony AI is

| Fact | Source |
|---|---|
| A voice-first AI coach built on Tony's content. The 2025 launch post tells users to "start a call with Tony and talk naturally." Distributed by TestFlight (iOS) and Play internal test (Android) before public release. | Slack #allcompany, Justin Kahn, 2025-01-27: https://rriteam.slack.com/archives/C06PQ6CDA/p1738006570194179?thread_ts=1738006570.194179&cid=C06PQ6CDA |
| **Platforms: iOS, Android and web.** Alex calls a coachingai.com login page "the web experience for tonyai". The URL slug is `tony-upw`. That domain suggests a **white-label coaching-AI platform** hosting Tony AI. This is my inference and is unconfirmed. | Slack DM Alex↔Esteban, 2026-10-28: https://rriteam.slack.com/archives/D0BPJV3SS15/p1793204746698659 |
| Public price about **$39–40/month**. Alex: "i think its like 39/mo". Alex on Dec 1: "$40/month, easy entry point". | DM 2026-10-28 (permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1793212587959419); Granola "Portal design review… with Alex", 2026-12-01 |
| **Oct 13, 2026 upgrade** (Justin): new model with reasoning; **persistent member profile** (goals, what they're working through, what has helped), updated after every conversation, remembers conversations from months ago; **retrieval** over Tony's library (UPW, events, books, audio, coaching sessions); web search; "when they ask for something concrete, like a plan or a draft message, it delivers it"; better voice-call noise handling; safety handling for crisis moments. | Slack #allcompany: https://rriteam.slack.com/archives/C06PQ6CDA/p1791919694081879 |
| **"Tony AI 2.0"** exists as a roadmap item. Justin "took us inside Tony AI + Tony AI 2.0 and where we're headed next." The fireside recap says the business is moving from three pillars to four "with **Tony AI as the front door**" and "One app, one assessment, every right next step" to "attack retention". It also cites "+69% on Tony AI & subscriptions". | Slack #fireside, Katie Hackett, 2026-07-17: https://rriteam.slack.com/archives/C01NJAZ0NMC/p1784324210631469 |
| The in-app **call screen** is the main surface. A marketing idea on Dec 7 is a notification "Talk to Tony!" that opens "the Tony Ai call screen", with a "green button". Jay Lane says users who find Tony AI "absolutely LOVE it" but "people still don't know the value and how to use it". | Slack #marketing-tonyrobbins-ai, Jay Lane, 2026-12-07: https://rriteam.slack.com/archives/C089NSNQXR6/p1796656949096199?thread_ts=1796656949.096199&cid=C089NSNQXR6 |
| **Auth/access:** Tony AI credentials are separate from Salesforce credentials. TR work emails need no "program tags" in staging, other emails do. Staging users are created in "Full SB" (Salesforce sandbox) with Tony AI program tags. A build from "paolo" was tested in staging in April 2026. | Slack #it-homeworld, 2026-04-16: https://rriteam.slack.com/archives/C0AG62S2RBK/p1776357707924419?thread_ts=1776357707.924419&cid=C0AG62S2RBK |
| **Known pain:** support tickets on Tony AI login: active subscribers hit "You don't have access", password reset loops, "Tony AI credential system isn't always syncing cleanly with the main TR account system". | Slack #it-homeworld, Jay Lane, 2026-07-15: https://rriteam.slack.com/archives/C0AG62S2RBK/p1784141931983679 |
| An outage on May 6, 2026 affected auth "(RPM, Tony AI, etc.)" through `auth.tonyrobbins.com`. So **RPM and Tony AI already share an auth layer**. | Slack #allcompany, 2026-05-06: https://rriteam.slack.com/archives/C06PQ6CDA/p1778102205102049 |

### Design system / Figma
- **No Tony AI product design system or in-app Figma was found.** The only Tony AI Figma found is **"Tony Robbins App"**, shared by Ginny Kim as "Figma for Tony Robbins AI **marketing**" (not necessarily product UI): https://www.figma.com/design/eFLMFN53Fjmyc7M2Ypytcm/Tony-Robbins-App?node-id=587-962 (Slack DM Ginny↔Esteban, 2026-11-03: https://rriteam.slack.com/archives/D0BRMPGMV16/p1793725732967119).
- The separate **Tony Robbins Portal** Figma (https://www.figma.com/design/8c3u19b2ZHdgIFW8DPjs9y/Tony-Robbins-Portal) and Esteban's live prototype (tr-portal-revamp-alpha.vercel.app) are the portal, not the app. A Granola note on portal work mentions Storybook, a flow diagram and design-system work for the portal (2026-11-20 and 2026-11-24 notes).
- Esteban already has the app: added to **App Store Connect and TestFlight** with his personal email and "will receive new builds automatically", and planned to ask Justin "at Date with Destiny" for deeper access and program tags (Granola, "Portal design review… with Alex", 2026-12-01: https://notes.granola.ai/d/not_1mdp1tsgcp4na5).
- Tony dislikes a black UI: "Tony hates the black UI: build light-first" (Granola, "RPM product rebuild…", 2026-11-25). Whether Tony AI itself is dark is unknown. **This is a risk if OUTCOME has to match the app's look.**

## 2. Team (who is who, as far as the sources show)

| Person | What the sources show |
|---|---|
| **Justin Kahn** | Appears to lead tech and AI (inferred from his posts; Esteban's brief calls him Head of Innovation). Wrote the Tony AI launch and upgrade posts and ran the Thanksgiving thank-you to the IT team, which names "Tony AI" among things built. Granola: "Justin is the go-to for AI architecture decisions; Alex is the go-to for product alignment" (2026-11-25). Esteban's brief calls him Head of Innovation. |
| **Alex Hoisington** | PM. "started off by helping get the RPM Planner software off the ground", now on the Portal (Slack #employee-celebrations, 2026-09-01: https://rriteam.slack.com/archives/C889GFP70/p1788275370811109). Esteban's day-to-day lead. Owes Esteban "more RPM briefing". |
| **Jay Lane** | Role not stated. Shows up in Tony AI marketing and customer-support threads. Created the **"Rpm (TR App Team)"** group DM on Dec 8: "connecting everyone here for our new RPM integration initiative into the Tony Robbins app. We will have a kick-off call later today to explain more and discuss priorities and timelines" (https://rriteam.slack.com/archives/C0CQLEYNLUS/p1796747473819839). |
| **Alexander (Alex) Hall** | Member of the RPM (TR App Team) DM. Role is not stated. Out sick Dec 8. Probably engineering (unconfirmed). |
| **Paolo, Timothy Hooker, John Yarlott** | Appear in Tony AI staging and access threads (Apr 2026). Paolo sent the Tony AI build. Exact roles unconfirmed. |
| **Ginny Kim** | Designer. Owns Tony AI marketing Figma and portal visuals. |
| **Emily Perry's team** | Copy and brand review for the portal; likely needed for OUTCOME copy. |

Group DM members: Justin Kahn, Alex Hoisington, Jay Lane, Alexander Hall, Esteban.

## 3. RPM history and current software
- **2019:** current RPM app built by an agency; launched at the end of that year. Tony scrapped the first rebuild ("too much of a calendar app"); the second was worse, launched at two RPM events "two summers ago", then went into maintenance. The team was dismissed. "Tony leaves voicemails constantly asking why nothing is moving." (Granola, "RPM product rebuild with AI-driven planning and vision board design", 2026-11-25: https://notes.granola.ai/d/not_ptua34c2pc47kh). "Tony has been pushing Justin for RPM progress for over a year via weekly voicemails" (Granola 2026-12-01).
- **Existing products:** RPM Planner web (`rpmplanner.com`, login at `auth.rpmplanner.com`) and **RPM Go**, an iOS companion launched 2025-07-31 that "syncs directly with your RPM account" (Slack #allcompany, Justin: https://rriteam.slack.com/archives/C06PQ6CDA/p1753990127289869).
- **Account plumbing:** a bot channel **#rpm-notifications** reports "account_merge" failures such as "RPM api_ext_id mismatch" and "merged email still active in RPM", for example Dec 1 and Dec 5 (https://rriteam.slack.com/archives/C0AM72VQLRM/p1796459368311579). RPM accounts link to the core API via an `api_ext_id`. This matters for any data migration.
- **Events:** RPM live/virtual events happen regularly (RPM Virtual May 15–17 and Oct 23–25, 2026). The 2027 company calendar includes "2 relationship burst events + 2 RPM burst events" (Slack #calendar-allcompany, 2026-09-30: https://rriteam.slack.com/archives/C04TE6AMNE7/p1790794977844649). Dates are not in the message.

## 4. RPM / Tony AI / deadline discussions (chronological)

| Date | Source | What it says |
|---|---|---|
| 2026-11-25 | Granola "RPM product rebuild…" (https://notes.granola.ai/d/not_ptua34c2pc47kh); Slack group DM Justin/Alex/Esteban (https://rriteam.slack.com/archives/C0CM15MRCCU/p1795618249964139) | Justin and Alex briefed Esteban on "changes to the RPM application". Vision then: **"AI agent-driven interface"** and "a planning and visual layer on top of Tony AI," "life by design." Keep: **categories** ("the one standout feature") and the **four-step flow** (capture; plan and prioritize; schedule and commit with block time; celebrate). Build from scratch, vibe-coded, agile, "one piece of value at a time". Timeline then: **April RPM event** target; **January prototypes**, February user testing, March three or four core features; fallback "announce a beta signup at the event". |
| 2026-12-01 | Granola "Portal design review… with Alex" (https://notes.granola.ai/d/not_1mdp1tsgcp4na5) | "Target: MVP ready to demo at the April event." Start with **Categories**, then planning and scheduling. "Tony may push back on incremental release ('needs the whole system'); Alex will handle that conversation." **Aesthetic is the biggest risk**: Tony likes "vibrant, colorful, fantastical" (Master Key site, neon yellow). Alex to ask Justin for Tony's references. |
| 2026-12-02 | Slack DM Alex→Esteban (https://rriteam.slack.com/archives/D0BPJV3SS15/p1796244899343429) | "for our first iteration, it's the content presented in the **first 4 days** of the program… focus, time, and state, then… building your categories and your vision for your life. I think we aim to nail that first." "Justin didn't have any design references." "I also owe you more RPM briefing." |
| 2026-12-04 | Granola "Billing page design, coaching updates, and dashboard strategy" (https://notes.granola.ai/d/not_el27gjrdm25o8c) | Product philosophy: **progressive disclosure**, "like a game introducing mechanics layer by layer." "First release: just categories." Planning and scheduling mechanics come later. Also: portal dashboard should place Tony AI near the top, and "ideal (TBD feasibility): surface last Tony AI conversation on the dashboard." |
| 2026-12-08 | Slack "Rpm (TR App Team)" (https://rriteam.slack.com/archives/C0CQLEYNLUS/p1796747473819839) | Jay Lane opens the **"new RPM integration initiative into the Tony Robbins app"**, kickoff call promised the same day. |
| 2026-12-08 | Slack DM Esteban↔Alex (https://rriteam.slack.com/archives/D0BPJV3SS15/p1796768318489329) | Esteban: "Did Justin ever get back to you on what we'd specifically want for RPM for the **January event**?" Alex: that is what "our all today is supposed to be about" but Justin hasn't set a time; "we are just rolling with the punches a bit"; later "justin said it'll be tomorrow not today". Date with Destiny (DWD) was running, which is why calls slipped. |
| 2026-12-09 | Slack "Rpm (TR App Team)" (https://rriteam.slack.com/archives/C0CQLEYNLUS/p1796837937198279 and later messages) | Alex: "tentatively planning to have this call… when there is a break in the DwD event." By late afternoon Esteban asked "When are we planning to meet?" and Alex replied "not yet, jay is participating so it has to be a full break". **As of the last message I could read, the kickoff call had not happened.** Anything it decided is not in these sources. |

### What changed vs the Nov 25 – Dec 4 direction
The pitch (Dec 9) replaces the April / categories-first / visual-layer plan with a **January, conversation-led, calendar-integrated** product. Earlier directions that the pitch contradicts are logged in `roadmap-v2.md` §3 and `pitch-analysis.md`.

## 5. Open facts to confirm on the kickoff call
Platform and stack; which engineers; the January date and what "event" means; Tony's sign-off; whether RPM users and data move over; AI structured-output and memory-write capability; analytics; design system. All are in `stakeholder-questions.md`.
