# arcadiovega.com

Personal portfolio of Arcadio Vega: 15 years in professional kitchens, now a full stack developer building web and iOS apps.

Live at [arcadiovega.com](https://arcadiovega.com).

- Plain static HTML, CSS and JavaScript in one file (`index.html`). No build step. Images and short videos for the page live in `w/`.
- Hosted on Vercel. Every push to `main` deploys to production.
- Fonts (Geist, Geist Mono, Fraunces and an Inter Tight subset for the wordmark) are self-hosted in `w/fonts/`.
- Vercel Web Analytics and Speed Insights load from `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`.
- The site is "Worlds". The page is a stack of full-screen sections that snap one at a time. The first is one sentence that names each project. Each project after it is its own colored world with a small animation of the app doing its job: Ace Cashout, Burp, La Cochina, The Miracle Ghost, the client sites, then a Messages-style "Say hi".
- Burp and La Cochina show working copies of their SwiftUI controls, each labeled with the real code it comes from.
- `short.html` is a plain one-page version for skimmers and text tools, linked from the intro as "Short on time?".
- On phones a Liquid Glass tab bar jumps between worlds. Scrolling forward hands an object from one world to the next (Cashout pill → jar lid → pig snout → ghost → browser window → chat avatar). In La Cochina the visitor can play one domino: only the 5|3 fits, at either end (capicúa).
- Ace Cashout, Burp and La Cochina each open a bottom sheet with build notes. The Say hi chat is an iMessage thread seen from the visitor's phone: Arcadio's messages are gray on the left, the visitor's are blue on the right. It takes "orders for the chef". Each one becomes a Vercel Analytics `Order` event and an email to Arcadio, and none is shown publicly. The chat says so and points to email, because it can't reply. Other custom events: World, Read the story, Copy email, Email me, Open site preview, Show the code, Burp it, Mesa, Paint the wall, Flip the coin, Domino, Outbound link.
- The Burp shelf ages: each jar's day counts up from 24 Nov 2026 and restarts after its target.
- Copy rule: every claim on the page must come from a project README, a case study or Arcadio. Do not add invented numbers or anecdotes.
- Earlier sites stay online but are hidden from search (`noindex`): Look Closer at `/lens.html`, The Rail at `/rail.html`, the receipt at `/receipt.html` and the iPhone at `/iphone.html`.
- `robots.txt` and `sitemap.xml` list the homepage and `short.html`. The share image is `w/og.jpg`.
- Keyboard: arrows, Page Up/Down and Space move one world at a time. Space on a focused button presses the button instead.
- On desktop each project world splits in two: words on one side, the demo on the other, alternating sides. La Cochina stays centered. Ace Cashout adds an "Under the hood" row taken from its case study. Each world lands in its finished state and then animates one detail.
- On desktop a Dynamic Island at the top replaces the side dots. It shows the current world and one live detail, and opens into the menu (worlds, Email me, Copy email, Copy link, About this site). The header also has an "Email me" button.
- Per-world links: `/cashout`, `/burp`, `/la-cochina`, `/miracle-ghost`, `/client-sites` and `/say-hi` open the page on that world (rewrites in `vercel.json`).
- About this site opens from the wordmark, the menu, or the link under Say hi. Its version, ship date and release notes come from the build and refresh from the GitHub API when the panel opens. The 12-week commit calendar is counted at build time across all of Arcadio's repositories (daily totals only, no repository names).
- On touch phones, taps on controls give a light haptic tick (`navigator.vibrate` on Android; a hidden native switch on iOS 18 and later).
- Where the browser supports View Transitions, "Read the story" grows into its sheet and the sheet shrinks back into the button.
- Client sites link to their live demos (The Ace, Huellas, Dr. Lester Vega). Walter Mehrer shows a still of its GlassVault page.
- Ace Bartender and Cashout Calculator are web apps today. Do not label them iOS until the native versions ship.
- Project screenshots live in `shots/` as 600px-wide WebP files.

## Say hi emails

`api/say-hi.js` is a Vercel Function. The chat posts each message to `/api/say-hi`, and the function emails it through [Resend](https://resend.com).

- Set `RESEND_API_KEY` and `SAY_HI_TO` in the Vercel project's environment variables. `SAY_HI_FROM` is optional.
- Without a verified domain, Resend's test sender `onboarding@resend.dev` can only mail the address that owns the Resend account.
- The function accepts posts only from arcadiovega.com and its Vercel URLs. It caps each message at 120 characters and limits each IP to 5 messages in 10 minutes. The page itself also stops at 3 messages per visit.
