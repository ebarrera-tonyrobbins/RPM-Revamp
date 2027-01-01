# Esteban's feedback on Alex's RPM prototype — DM with Alex Hoisington, Dec 14–16, 2026

**Source:** Slack DM between Alex_H and Esteban Barrera (D0BPJV3SS15)  
**Channel link:** https://rriteam.slack.com/archives/D0BPJV3SS15  
**Key message:** Esteban's Dec 16 feedback, posted as a thread reply: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797451249183969?thread_ts=1797355023.013089&cid=D0BPJV3SS15  
**Export:** Slack connector, read-only, January 1, 2027. Text is verbatim as returned by the connector (Slack markup kept). Times are as Slack reported them (EST/EDT).

Scope: the messages from Dec 14–16, 2026 around the prototype review are included, plus the thread that holds the feedback. The rest of this DM covers other projects and is not exported.

---

### 2026-12-14 13:58:39 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797274719650689  
Message TS: 1797274719.650689

> hey i just added you to a meeting we’re about ot have discussing tonyai and rpm with the steno team (who runs the tonyai model)

---

### 2026-12-14 13:59:00 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797274740260079  
Message TS: 1797274740.260079

> its mostly a technical meeting, but i thought about it and it may be helpful for you as well as context

---

### 2026-12-14 13:59:59 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797274799226609  
Message TS: 1797274799.226609

> Hey <@U08P0A324JV|Alex_H>, thanks! I’ll definitely be a fly on the wall.
> Reactions: +1 (1)

---

### 2026-12-14 14:52:33 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797277953075929  
Message TS: 1797277953.075929

> Do you want to sync tomorrow morning to discuss next steps for the RPM<>Tony AI designs? That’ll give me time to finish TOYL today to have all the context I can have and so that you can get all the context from Jay…

---

### 2026-12-14 14:53:14 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797277994277999  
Message TS: 1797277994.277999

> yeah that sounds good
> Reactions: white_check_mark (1)

---

### 2026-12-14 14:53:39 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797278019811429  
Message TS: 1797278019.811429

> this is obviously going a different route than I had originally foreseen, so it’s going ot be a bit more proscribed than just letting you have at it for a bit

---

### 2026-12-14 14:54:10 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797278050172349  
Message TS: 1797278050.172349

> Yeah no worries I know :ok_hand::skin-tone-3:
> Reactions: white_check_mark (1)

---

### 2026-12-15 11:33:02 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797352382435969  
Message TS: 1797352382.435969

> Hey <@U08P0A324JV|Alex_H>, were you able to sync with Jay to learn more of the requirements for the RPM<>Tony AI integration?

---

### 2026-12-15 11:37:48 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797352668110659  
Message TS: 1797352668.110659

> ok finally some feedback for ya
>
> • *Profile* — :white_check_mark: 
> • *Certificates* — :white_check_mark: 
> • *Coaching*
>     ◦ I’d just remove the “book call” button that’s on the ’four coaching steps” area. It feels like it sits too close to the main CTA in the hero image, and seems duplicative to me.
>     ◦ Responsive design. Should handle the video the same way the main site does. Right now it shifts it into a second row but sizes it small. Check out the main site to see how they do it.
> • *Billing*
>     ◦ overview page looks fine to me. I feel like the cards work a lot better now and are visibly discernable. Couple things:
>         ▪︎ The transaction table is missing a title. On the detail page, there is a “transaction history” title on it. On the overview page, that title is in a different place. These will work better if they are consistent, and i think having the title in module, like the detail page, works better.
>         ▪︎ “download CSV” also feels very strongly highlighted here? I usually see that kind of thing more muted and set back. Is this an action we are encouraging people to take or feel like they need to see easily?
>     ◦ *Detail pages*
>         ▪︎ *Payment plans*
>             • I feel like the page is missing a title. We have the lockup, but it feels too small to me and when i look at it i’m not immediately sure what product i’m looking at 
>             • the white button CTAs feel like they are competing on this page. I like it for “pay now”, but I feel like using that bright white for the “default” and “update” card buttons draws more attention than those actions warrant, since they are not primary CTAs in my opinion. “Default” isn’t even a CTA at all, it’s just a piece of information, but it’s styled almost identically to the main CTAs on the page.
>             • The payment schedule and transaction tables look great now, much more readable.
>                 ◦ I don’t think it makes sense to have a status other than “upcoming” on the payment schedule list — if it’s a schedule, it’s all future. Anything that was paid/failed would be in the transaction table. Debateable whether we even need that status at all if it will always be the same.
>         ▪︎ *Subscriptions*
>             • same thing here, I feel like we are missing a “title” on this page - the only place we see “tonyAI” on this page is in the breadcrumb. Doesn’t that feel off?
>             • I think the save 17% and current plan having that same green color is a little bit confusing. 
>             • on the “keep monthly” its not a button until you hover over it — is this intentional? Right below it is a “change plan” button that feels like the treatment we should be using here?
>             • I understand downplaying “cancel subscription” but having it as a line of text that’s just kind of floating on its own doesn’t quite feel like the right treatment to me.
>         ▪︎ *Coaching*
>             • can we bring the orange back into the progress bar on sessions remaining?
>             • what do you think about a progress bar for payment status as well, like we have on the payment plan section?
>             • Payment schedule — I am not sure “x of y paid” is valuable here. What this displays is UPCOMING payments, so a number that is a sum of already paid amounts is incongruent. If anything, it should be the amount remaining that they need to pay. But again, debateable if its necessary ?
> Thread: 1 replies (latest: 2026-12-16 11:26:35 EST)
> Reactions: eyes (1)

*Thread not exported.*

---

### 2026-12-15 12:02:28 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354148929669  
Message TS: 1797354148.929669

> For TonyAI, I think the only thing I need from Jay right now is where this will go in the navigation, which we don’t really need to get started.

---

### 2026-12-15 12:03:46 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354226851899  
Message TS: 1797354226.851899

> I think i want to refine the content in the prototype that I have so I can get someting over to alex hall to get started, then i think we can dig in

---

### 2026-12-15 12:03:55 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354235926409  
Message TS: 1797354235.926409

> i want to get him at least started on categories

---

### 2026-12-15 12:04:49 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354289653559  
Message TS: 1797354289.653559

> Can you actually share your prototype with me whenever you get a chance? I want to see what you have so that I can start seeing what it is we want to have in the app

---

### 2026-12-15 12:05:07 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354307722859  
Message TS: 1797354307.722859

> oh yeah for sure, here you go

---

### 2026-12-15 12:05:08 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354308468679  
Message TS: 1797354308.468679

> <https://tony-rpm-tab-poc.netlify.app/|tony-rpm-tab-poc.netlify.app>
> Reactions: raised_hands::skin-tone-3 (1)

---

### 2026-12-15 12:08:24 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354504108299  
Message TS: 1797354504.108299

> So everything you have in this prototype; is this everything we’d like to have or do you think there’s still stuff missing or stuff we’d like to add?

---

### 2026-12-15 12:10:56 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354656423609  
Message TS: 1797354656.423609

> the big chunks are there, but there are still smaller details missing
> Reactions: ok_hand::skin-tone-3 (1)

---

### 2026-12-15 12:15:27 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354927108059  
Message TS: 1797354927.108059

> i’m curious on your opinion though now that you’ve listed through it, will you send me some of your thoughts / ideas?

---

### 2026-12-15 12:16:23 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797354983106739  
Message TS: 1797354983.106739

> Yeah once this meeting is over I will review your prototype in detail and let you know what I think
> Reactions: ok_hand (1)

---

### 2026-12-15 12:17:03 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797355023013089  
Message TS: 1797355023.013089

> also just interested to hear holistically what your big takeaways are
> Thread: 1 replies (latest: 2026-12-16 15:00:49 EST)
> Reactions: pray::skin-tone-3 (1)

#### Thread replies (1)

##### 2026-12-16 15:00:49 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797451249183969?thread_ts=1797355023.013089&cid=D0BPJV3SS15  
Message TS: 1797451249.183969

> Hey <@U08P0A324JV|Alex_H> I went through your prototype in detail.
>
> TLDR: the structure is right, so my thoughts are mostly about what would make RPM feel like RPM rather than a to-do app.
>
> 1. *Lead with Results, not tasks.* Each screen should open on what I want this week and why, with the actions sitting inside each Result. Right now it reads like a categorized task list.
> 2. *Close the loop.* We have planning but not the back half: checking things off, carrying unfinished items to next week, and a weekly review where magic moments get celebrated.
> 3. *Show how Tony and the user work together.* Tony drafts (chunks, Results, time blocks), the user reviews and confirms, and there’s always a “do it myself” path. Tony probably needs one clear entry point instead of showing up in several places.
> 4. *Calm the first fold.* Lead with Five to Thrive and the week, one primary action, fewer but bigger categories, and make Must-only more prominent since musts drive the feeling of progress.
> 5. *Define Day / Week / Month.* Day is today’s commitments, Week is the plan, Month is the bigger picture.
> Happy to go through smaller details whenever, but those are the big ones. What I am curious about is that Jay mentioned that he was working on UI enhancements so I’d like to know if you want me to dive in or how I can help with the RPM<>Tony AI integration?

---

### 2026-12-16 15:59:09 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797454749435979  
Message TS: 1797454749.435979

> hey do you have some time to meet to chat about everything? I know its been chaotic

---

### 2026-12-16 16:02:24 EST — Esteban Barrera <[email redacted]> (U0BNGU5HBJN)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797454944646289  
Message TS: 1797454944.646289

> Yes I can meet right now

---

### 2026-12-16 16:03:28 EST — Alex_H <[email redacted]> (U08P0A324JV)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797455008103579  
Message TS: 1797455008.103579

> ok gimme 2 mins then i’m ready
> Reactions: ok_hand::skin-tone-3 (1)

---

### 2026-12-16 16:06:03 EST — Slackbot (USLACKBOT)

Permalink: https://rriteam.slack.com/archives/D0BPJV3SS15/p1797455163975939  
Message TS: 1797455163.975939

> A huddle started

---
