# Tony Robbins app ("Tony AI"): screen map

Captured Dec 15, 2026 (about 1:00 AM AST) from the macOS build of the iOS app (/Applications/Tony Robbins.app, version v2.0.15, "powered by steno.ai").
Viewport: the window is 515 x 800 pt. The app content is 515 x 768 below a 32 pt macOS title bar. The PNGs are Retina captures of the whole window, title bar included.
Scope: main pages, their scrolled states, menus, sheets and one representative detail per section, per Esteban's request.

## App structure
- **Bottom tab bar** (floating, frosted, 3 tabs): Home · Tony AI · Programs.
- **Top bar** on Home, Tony AI and Programs: hamburger "Menu" (left), "TONY ROBBINS" wordmark (center), avatar "E" = "Settings" (right).
- **Menu (left drawer, ~65% width, purple-to-teal gradient):** close X, wordmark, avatar; My Events; Priming; "New Chat" pill; Conversations list (past chat titles); "End of conversations".
- **Settings/profile:** a full-height card-style modal sheet with close X (left) and a bell (right) that opens Notifications.
- **Detail views** (programs, priming, events) open as full-screen or card modals with a close X / "TR" logo at the top left. Most have no tab bar.
- **Chat:** full-screen dark-blue chat. Top bar: Conversations (back), TR avatar (center), New Conversation (right). Composer: "+" Files, "Ask Tony" field, Speak (mic), green Call button.
- Visual language: blue gradient backgrounds, rounded 20–24 pt cards, frosted glass tab bar, lime/yellow-green accent (#D4F34A-ish) for CTAs and toggles.

## Files
| File | Screen | How to get there | Main elements / copy | Taps lead to |
|---|---|---|---|---|
| 01-home.png | Home (top) | Launch / Home tab | Top bar; "Good morning, Esteban"; Tony AI resume card "RPM Methodology for Software Design" with › (waveform art); hero video card "Meet Tony Robbins / Discover what's possible for you" with "▶ Watch"; "FREE FOR YOU / Start here" | Resume card → chat (20); Watch → video; cards → content |
| 02-home-scroll1.png | Home scrolled 1 | Scroll | Staggered 2-column grid of 270 pt cards: Priming (Daily Practice, "Transform your state in minutes."), Tony Robbins: The Diary of a CEO (Podcast), Break Free From Self-Doubt (Live Intervention), Discover Your DISC Style (Assessment) | Each opens its content |
| 03-home-scroll2.png | Home scrolled 2 | Scroll | Tony Robbins AI promo: image card plus "Your personal coach, 24/7" with 4 feature rows (Ask anything, get answers instantly / Real answers in Tony's voice / Guidance personalized to you / Available 24/7 in 23 languages) and a lime "Explore Tony Robbins AI" button | → Tony AI |
| 04-home-scroll3.png | Home bottom | Scroll to end | Stacked-card carousel (5 dots): "Audio · The Power of Questions / Change your focus. Change your life." | Card → audio player (06) |
| 06-home-audio-player.png | Audio player | Tap carousel card | Full-screen blue; X; cover art; "POWERTALK AUDIO", title, subtitle, "Tony Robbins"; scrubber 00:00 / -58:44; rewind / play / forward. Not played. | X → Home |
| 07-menu-open.png | Left menu drawer | Tap hamburger (any tab) | My Events, Priming, New Chat, Conversations: RPM Methodology for Software Design, Decision-Making with the O.O.C./E.M..., Achieving Financial Freedom, Overcoming Imposter Syndrome, Money and Personal Finances, New Conversation ×2; "End of conversations" | Items → 08, 09, 10, chat (20) |
| 08-my-events.png | My Events (empty state) | Menu → My Events | Card modal: back arrow, avatar; "UPCOMING EVENTS" + "Your event tickets will appear here." | Back → previous |
| 09-priming.png | Priming onboarding | Menu → Priming (also Programs → Priming) | Purple card modal: "PRIMING WITH TONY / What can I call you? / Your first name is perfect. Tony uses it every morning."; "Your first name" field; "Let's prime" (disabled); "You can change it any time by tapping your name on the home screen." | Not submitted |
| 10-tony-ai-tab.png | Tony AI tab (new chat) | Tony AI tab / Menu → New Chat | "Hi Esteban / What do you want to dive into today?"; staggered chips: Finances ▸, A Relationship ▸, Business ▸, Myself ▸, I'm not sure ▸; composer "+ Ask Tony", mic, green call | Chips likely start a chat (not tapped); + → 11 |
| 11-tony-ai-attach-menu.png | Add Attachment alert | Tap + in composer | iOS alert "Add Attachment / Choose how you want to add files": Take Photo, Photo Gallery, Browse Files, Cancel | Cancel → back |
| 20-chat-conversation-bottom.png | Chat thread (end) | Home resume card / Menu → a conversation | Dark-blue thread; assistant messages as plain text with copy/like/dislike row; composer pinned at the bottom | Top-left → Tony AI tab |
| 21-chat-conversation-scrolled-up.png | Chat thread (scrolled) | Scroll up in chat | Shows the user bubble (right, light blue, timestamp "December 11 8:03 PM") and assistant text. Note: a macOS mic permission alert partly shows at the left edge (see Issues). | |
| 30-programs.png | Programs tab (top) | Programs tab | Vertical list of full-width poster cards (~423x592): "Unleash The Power Within – Tel Aviv", tag "▶ Workbook", "Where the Impossible Becomes Possible" | Card → program |
| 31–36-programs-card-*.png | Programs list scrolled | Scroll, one card per shot | Date With Destiny (Interactive Program, purple), UPW Workbook, Priming, Business Mastery (green, Workbook), Personal Power Plus (orange), Tony Robbins' Personal Playbook (slate). Each card has its own tint. | Each → program detail |
| 37-program-detail-playbook.png | Program detail: Playbook Collection | Programs → Personal Playbook | Dark modal: header "TONY ROBBINS' PERSONAL / PLAYBOOK COLLECTION" + description; "12 VOLUMES · NEWEST FIRST"; 2-column grid of volume covers (NEW badge) | Volume → 39 |
| 38-program-detail-playbook-scroll1.png | Playbook grid scrolled | Scroll | Volumes 10–7: Fear, Limiting Beliefs, The Hero's Journey, The 3 Questions | |
| 38a-program-detail-playbook-continue-reading.png | Playbook with "Continue reading" | After opening a volume | Adds a "CONTINUE READING / Fear" card with a progress bar | |
| 39-playbook-volume-detail.png | Reader (Volume 10 Fear) | Tap a volume | "‹ Back", progress "10%", horizontal chapter chips, hero image, "VOLUME 10 / FEAR / From fear into power.", "Start reading · 12 min · 5 Tony AI prompts", "IN THIS PLAYBOOK" chapter list | Representative content-detail layout |
| 62-program-date-with-destiny-detail.png | Program sign-in gate | Programs → Date With Destiny | "Sign in with the same email and password your Date With Destiny ticket is under…" email + password, "Continue", reset link | Gate (not signed in) |
| 63-program-upw-workbook-detail.png | Program intro video | Programs → UPW Workbook | Full-screen intro video with play button, "Skip ×", "Tap for sound". Skip → a UPW sign-in gate similar to 62. | |
| 40-settings.png | Settings / profile sheet (top) | Tap avatar "E" | Avatar, "Esteban Barrera", email; General Settings: Manage your account, Get support, Update My Assessment ⌄, Start calls on speaker (toggle), Notifications ⌄, App language ⌄; Tips & how-to | Bell → 52; rows → 42–47 |
| 41-settings-scrolled.png | Settings bottom | Scroll | Tips & how-to: Send message feedback, Pin/rename/delete a conversation; Legal: Privacy policy, Terms of service, Delete account (red icon); Sign out; "powered by steno.ai v2.0.15" | |
| 42-settings-notifications-expanded.png | Notifications accordion | Expand Notifications | Banner "Notifications are turned off for this app in your device settings. Open system settings"; toggles: Push notifications, Billing and access, Programs, Check-ins, Events, Announcements | Viewed only |
| 43-settings-language-expanded.png | App language accordion | Expand | English ✓, German, Spanish, Italian, French | Viewed only |
| 44-settings-feedback-tip.png | Tip: message feedback | Expand | Mock bubble "Helpful answer from Tony" + copy/like/dislike, explanation | |
| 45-settings-pin-rename-tip.png | Tip: pin/rename | Expand | "Try long-pressing me" demo row + explanation | |
| 46-settings-assessment-expanded.png | Update My Assessment | Expand | Lime "Take questionnaire"; "No answers yet / Complete the questionnaire so Tony can tailor your coaching." | → 47 |
| 47-assessment-questionnaire-start.png | Onboarding slide 1 | Take questionnaire | X, wordmark, Skip; TR app icon; "Welcome to Tony Robbins / Where transformation takes place."; 4-dot pager; round → button | → 48 |
| 48-onboarding-slide2.png | Onboarding slide 2 | → | "COACHING, MADE PERSONAL / 49 YEARS OF MASTERY"; chips: 49 years of live events, 195 countries, One coach: yours | |
| 49-onboarding-slide3.png | Onboarding slide 3 | → | "YOU'RE HERE / To build an extraordinary life."; 2x2 tiles: Clear outcomes, Guided plans, Daily momentum, Proven strategies | |
| 50-onboarding-slide4.png | Onboarding slide 4 | → | "WHAT'S INSIDE / One coach. Every part of your life." Radial diagram with You at the center: Personal growth, Finances, Career/Business, Relationships, Health | |
| 51-assessment-choose-path.png | Choose a path | → | "Let's begin." Options: Build My Personal Coaching Profile (RECOMMENDED, ~10 min), Quick Start (~2 min), Just Start Coaching; "Your answers stay private…" | Not chosen (skipped) |
| 52-settings-bell-notifications.png | Notifications inbox | Settings → bell | "Notifications" list with dismiss ×: Ending soon!, Holiday Special Offer!, New Playbook from Tony!, Had your 1:1 with Tony yet? | Not dismissed |
| 53-external-link-handoff-privacy.png | External link handoff | Settings → Privacy policy | macOS sheet "Link opened in Google Chrome … tonyrobbins.com/privacy-policy", Done | Legal, account and support links open in the browser |

## Skipped / not captured
- Content detail pages beyond one example per section, individual events, and deep lists (per Esteban's scope change).
- Sending any chat message; tapping the Tony AI topic chips (likely starts a conversation); voice (Speak) and Call.
- Priming beyond the name step; the assessment past the path choice (answers would be saved).
- Program sign-in gates (UPW Tel Aviv, UPW Workbook, Date With Destiny): not signed in.
- Manage your account, Get support, Terms of service: open in an external browser. Delete account and Sign out: not tapped.
- Horizontal swipe through the Home stacked-card carousel: horizontal scroll events didn't move it, and a mouse drag moves the whole window. Only the first card was captured.
- The video player for "Meet Tony Robbins" and the Home content cards (Diary of a CEO and others).
