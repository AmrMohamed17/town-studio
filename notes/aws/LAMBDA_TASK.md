# Task: render episode 3 at 1080p on AWS (Remotion Lambda)

For a fresh session that has the AWS keys. Start a new session on this repo and say:
"Do the task in notes/aws/LAMBDA_TASK.md".

Render episode 3 ("One Undo") at full 1080x1920 on AWS with Remotion Lambda, then deliver the file to the user.
The user asked for this and has finished the AWS setup in `notes/aws/SETUP.md` (IAM role `remotion-lambda-role`,
user `remotion-user` with the inline policy). Its access keys are in the environment as `REMOTION_AWS_ACCESS_KEY_ID`
and `REMOTION_AWS_SECRET_ACCESS_KEY`. Never print, log or commit their values. Region: eu-north-1 (the AWS project can only create resources there; us-east-1 is blocked). The account allows 10 Lambdas at once.
`policies validate` reports failures in eu-north-1 even though real calls work: treat the step-4 test render as the real check.

Context: read CLAUDE.md first. Rendering locally is far too slow (look 2 is about 3x slower than episode 1;
a 540p preview takes about 2.5 h in a cloud container), which is why we use Lambda. The composition is `Film`
(1080x1920, 30 fps, 2828 frames, about 94.27 s) in `src/Root.tsx`; it needs the input props `{"audio":"ep03_mix.wav"}`
(`public/ep03_mix.wav` is committed). The scene is Three.js through @remotion/three and needs WebGL: use gl `swangle`
(the same as `remotion.config.ts` locally). `@remotion/lambda` 4.0.544 is in package.json; run `npm ci`
(Playwright and the Python tools are not needed for this task).

## Steps
1. `npx remotion lambda policies validate --region=eu-north-1` and `npx remotion lambda quotas --region=eu-north-1`.
   Report the concurrency limit. If validation reports an explicit deny in a service control policy, see SETUP.md ("explicit deny"). If validation fails, stop and tell the user exactly which IAM step in SETUP.md to fix.
2. Deploy: `npx remotion lambda functions deploy --region=eu-north-1 --memory=<the highest the account allows, up to 10240> --timeout=900 --disk=4096`.
   A new account is often capped at 3008 MB.
3. Upload the site: `npx remotion lambda sites create src/index.ts --site-name=town-studio --region=eu-north-1`.
4. Quick test: render frames 0-59 of `Film` with the props above and gl swangle, download it, and grab a frame with ffmpeg
   to check it looks right (not black, characters and set visible, caption visible). Note the seconds per frame.
5. Full render:
   `npx remotion lambda render <serve-url> Film out/one_undo_ep03_1080x1920.mp4 --region=eu-north-1 --props='{"audio":"ep03_mix.wav"}' --gl=swangle --crf=18 --frames-per-lambda=<N>`
   With 10 concurrent Lambdas, one run of the whole film would need about 283 frames per Lambda, likely over the 15-minute limit
   at 1080p. So render sequential ranges of about 10 x N frames each (for example N = 100: frames 0-999, 1000-1999, 2000-2827).
   Choose N so each Lambda finishes well under 15 minutes (2x margin on the per-frame time from step 4) and the number of
   Lambdas fits the account's concurrency limit. If the limit is too low for one run (a new account may allow only 10),
   render sequential frame ranges (`--frames=a-b`) that each fit, join them with ffmpeg concat (`-c copy`), and mux
   `public/ep03_mix.wav` as AAC 192k with `-shortest`.
6. Check the file: ffprobe about 94.27 s, 1080x1920, 30 fps; `ffmpeg -i ... -af ebur128 -f null -` integrated loudness
   about -14 LUFS; blackdetect (d=0.5) finds nothing outside intentional fades.
7. Send the video to the user (SendUserFile, display render). Tell them the total render time, the cost Remotion reports,
   the frames per Lambda and concurrency used, and anything that went wrong.
8. Add a short "Rendering on AWS Lambda" section to `notes/RECIPE.md` with the exact commands and settings that worked
   (memory, frames per Lambda, timing, cost), and a short note in `notes/aws/SETUP.md`. Commit with
   `git -c user.name="shadow-town" -c user.email="noreply@anthropic.com" commit`, `git pull --rebase`, and push to main. If this session may push only to its own branch, push there and say so; the main session merges it.
   Never commit videos (`out/`) or keys.

This is a render-only task: do not change the film, the sound or the timeline. If the picture looks broken in the
test frames, stop and report instead of fixing it.
