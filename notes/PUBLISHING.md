# Publishing: captions, settings, timing, bios and brand

The user posts each episode on YouTube Shorts, TikTok, Instagram Reels and Facebook Reels. The audience is worldwide. The goal is monetisation; the Facebook content monetisation challenge ran 30 Nov - 30 Dec 2026.

## When to post
- **17:00 UTC**, Wednesday to Friday preferred. That is 12:00 New York, 09:00 Los Angeles, 17:00 London, 19:00 Cairo, 20:00 Riyadh.
- Post on all platforms within a few minutes of each other, and keep the same time every day.
- After 5-10 videos, switch to the time the analytics show:
  - YouTube Studio → Analytics → Audience → "When your viewers are on YouTube";
  - Facebook Professional dashboard.
- Reply to comments in the first hour.

## Captions
Pattern: the rule in one line, the stakes, a teaser that doesn't reveal the twist, a question to the viewer, then 3-5 hashtags.
- Never use #roblox: the videos aren't Roblox.
- Don't stack hashtags.

Episode 2 "Sorry Shrinks" (the delivered captions):

**YouTube Shorts**
- **Title** (the title matters more than the description): `Every Sorry Shrinks You One Inch… My Brother Never Said It`
- **Description:**
  ```
  In this town, every time you say sorry, you shrink one inch. My big brother Milo is seven feet tall and has never said sorry. Not once. Then he got locked in the bank vault…

  Would you say sorry if it cost you an inch? 👇

  #shorts #animation #storytime #plottwist #brothers
  ```

**TikTok**
```
In this town, every sorry costs you one inch 😳 My brother never said it. Not once. Until the vault… 🏦

Would you? 👇

#storytime #animation #plottwist #brothers #fyp
```

**Instagram Reels**
```
Every sorry shrinks you one inch. My big brother never said it… and that was the whole point. 🥹

Would you say sorry if it cost you an inch? 👇

#reels #animation #storytime #plottwist #brothers
```

**Facebook Reels**
```
In this town, every time you say sorry, you shrink one inch. My big brother Milo has never said it. Not once. Then he got locked in the bank vault… 🏦

Would you say sorry if it cost you an inch? 👇

#animation #storytime #plottwist #reels
```

## Settings per platform

**YouTube**
- **Audience:** answer honestly. For teens and adults (as in the reference reels): "No, it's not made for kids". "Made for kids" turns comments off and lowers income, and a wrong label is penalised.
- **Altered or synthetic content:** No. It's a clear cartoon, and the flag is for realistic footage.
- **Category:** Film & Animation. **Language:** English.
- **Comments:** on. **Remixing:** allowed.
- **Visibility:** scheduled.
- **Playlist:** add every episode to a "Town Rules" playlist.
- **First comment:** pin your own comment with the question.

**TikTok**
- **AI-generated content:** on. The voice is AI, and unlabelled AI content may be hidden.
- **Cover:** the rule-sign frame.
- **Duet and Stitch:** on. **Upload HD:** on.
- **Scheduling:** TikTok Studio on desktop schedules up to 10 days ahead.

**Instagram**
- **AI info label:** on. Meta requires it for realistic-sounding AI audio.
- **Share to Facebook:** off. Post to Facebook natively instead.
- **Upload at highest quality:** on.
- **Cover:** the rule-sign frame.

**Facebook**
- Post as a Reel from the Page, not the personal profile.
- **AI info label:** on. **Audience:** Public. **HD:** on.
- Check that professional mode and monetisation are on for the Page.

**Every platform:** post each video once.

**Optional:** an `.srt` subtitle file built from `timeline.json` word times, for YouTube and Facebook.

## Bios (no channel name, so a rename doesn't break them)

**YouTube** (up to 1,000 characters):
```
Every town has a rule. Break it, and something strange happens.

Here, your shadow grows when you lie. Saying sorry makes you shrink. Every story starts with one rule and ends with a twist you won't see coming.

New town. New rule. New story every day.
Watch to the end. The ending is never what you think.
```

**Facebook** (Intro, 101 characters max):
```
Every town has one strange rule. Break it, and you'll see why. New story every day. 🏘️
```

**TikTok** (80 characters max):
```
Every town has one strange rule. Break it, and you'll see why. 🏘️
```

Change "every day" to "every week" if not posting daily.

## Brand files (`brand/`)
- `moose_source.jpg`: the user's logo, exactly as given. **Never restyle it.** The user rejected a reworked sunset version as "very bad".
- `moose_logo.svg`: a vector trace of the logo (`trace_logo.py`; flat polygons, ellipse eyes and nostrils, the eye highlights). It renders sharp at any size:

  ```bash
  node brand/render_svg.cjs <svg> <png> <w> [h]
  ```

- `youtube_profile_2048.png` / `youtube_profile.svg`: the profile picture, also for TikTok, Instagram and Facebook. White background, the logo centred, the farthest antler tip at 94% of the circle radius, so the circle crop cuts nothing.
- `youtube_banner_2560x1440.png` (`banner.cjs`):
  - white, the moose on the left;
  - "Every town has / one strange rule." in Poppins 800 at 92 px, `#14282b` (the eye colour);
  - "New story every day" in Poppins 500 at 44 px, `#ab7d4c` (the nose colour);
  - all inside YouTube's safe area: the centre 1546x423, x 507-2053, y 508-931.
- The user's direction for brand assets: minimal, the exact logo, white, dark text. TikTok has no banner, only the profile photo.

## Episode 5 "The Clock" (captions, final build 2026-12-06)
The teasers stop at the ten seconds: never mention the aftermath (nobody dies, the full hospital, Grandpa at 101, "I just can't").

**YouTube Shorts**
- **Title:** `A Clock Counts Down to the Next Death… I Stopped It at One`
- **Description:**
  ```
  In this town, a giant clock counts down to the next death. When it said six hours, my grandpa was the only one sick. I had his key. I had ten seconds…

  Would you stop the clock? 👇

  #shorts #animation #storytime #plottwist #grandpa
  ```
- **Pinned comment:** `Be honest: would you have stopped it, or let it hit zero? 🕰️`

**TikTok**
```
The town clock said the next death was in 6 hours… and Grandpa was the only one sick ⏳ I had his key. I had 10 seconds.

Would you stop it? 👇

#storytime #animation #plottwist #grandpa #fyp
```

**Instagram Reels**
```
Grandpa told me one thing: never stop that clock. Not for anyone. ⏳ Then it started counting down to him.

Would you stop the clock? Tag the Uncle Ray who'd still be under the bed 👇

#reels #animation #storytime #plottwist #grandpa
```

**Facebook Reels**
```
In this town, a giant clock counts down to the next death. Grandpa looked after it for fifty years and taught me one rule: never stop that clock. Not for anyone.

Then it said six hours… and Grandpa was the only one sick. ⏳

Would you stop the clock? 👇

#animation #storytime #plottwist #reels
```

## Episode 6 "The Silent Call" (captions, 2026-12-07)
The first mystery-puzzle video. Captions ask for the answer in the comments and never give it.
- Don't mention the whisper, the brother's absence, or "one day late".
- Hashtags: mystery and riddle tags, not the town tags.
- Cover: the lineup frame (the three suspects under the numbers 1 2 3).
- YouTube playlist: a new "Who Did It?" playlist, not "Town Rules".

**YouTube Shorts**
- **Title:** `A Man Who Couldn't Speak Called the Police… Who Killed Him?`
- **Description:**
  ```
  Mr. Doyle lost his voice ten years ago. Not one word. Not even a whisper. Then, one night, the police got a call from his phone. Three suspects. Only one of them is lying.

  Solve it before the answer. Comment your suspect 👇

  #shorts #mystery #riddle #whodunit #animation
  ```
- **Pinned comment:** `Who did it? Nephew, nurse or brother? Tell us how you knew 🔍`

**TikTok**
```
He couldn't say one word. So who called the police from his phone? 📞 Three suspects. One liar.

Pause and comment your answer before the reveal 👇

#mystery #riddle #whodunit #animation #fyp
```

**Instagram Reels**
```
Solve this one, and you're either a genius… or the killer. 🔍 A man with no voice. A whisper on the phone. Three suspects.

Comment your suspect before the answer. Tag a friend who thinks they're a detective 👇

#reels #mystery #riddle #whodunit #animation
```

**Facebook Reels**
```
Rich old Mr. Doyle lost his voice ten years ago. He couldn't say one word, so he wrote insults in a little notebook. Then one night the police got a whispered call from his phone… and minutes later, he was dead. 📞

Three suspects: his nephew, his nurse, his brother. Only one of them is lying.

Who did it? Comment before the answer 👇

#mystery #riddle #whodunit #reels
```

## Episode 7 "The Locked Door" (captions, 2026-12-08)
A locked-room murder told by the killer (Agatha Christie's narrator trick). Captions ask for the answer and never hint at it.
- Don't mention the butler, the narrator, the shout, or "she slept through the burglar".
- Hashtags: mystery and riddle tags, as in episode 6.
- Cover: the bedroom door from inside with the key in the lock, or the lineup frame.
- YouTube playlist: "Who Did It?".

**YouTube Shorts**
- **Title:** `Her Door Was Locked From the Inside… Who Killed Her?`
- **Description:**
  ```
  Her door was locked from the inside, and she was still murdered. Three suspects: the nephew who gets all her money, the maid with the only other key, the doctor who carries needles.

  Only 1 in 100 people solve this. Comment before the clock runs out 👇

  #shorts #mystery #riddle #whodunit #animation
  ```
- **Pinned comment:** `Nephew, maid or doctor? Tell us the clue that gave it away 🔍`

**TikTok**
```
A locked door. A needle mark. Three suspects. Only 1 in 100 people get this one 🔒

Comment your answer before the clock runs out 👇

#mystery #riddle #whodunit #animation #fyp
```

**Instagram Reels**
```
Her door was locked from the inside… and she was still murdered. 🔒 Three suspects, one needle mark, three seconds to decide.

Comment your suspect. Tag the friend who always thinks they solved it 👇

#reels #mystery #riddle #whodunit #animation
```

**Facebook Reels**
```
Old Mrs. Hale took two sleeping pills every night and locked her bedroom door. At midnight the whole house woke to a shout. The door was kicked in… and she was dead, with a tiny needle mark on her arm. 🔒

Her nephew gets all her money. Her maid has the only other key. Her doctor carries needles.

Who killed her? Comment before the answer 👇

#mystery #riddle #whodunit #reels
```
