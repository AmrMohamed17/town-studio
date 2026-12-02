# Rendering on AWS with Remotion Lambda (one-time setup)

Why: rendering in the cloud container is slow (one 4-core machine, software 3D drawing): about 3 h for a 540p preview
and 10+ h for the 1080p final. Remotion Lambda splits the video into many small pieces and renders them all at once on AWS.
Official guide: https://www.remotion.dev/docs/lambda/setup

The two policy files here are Remotion's own, generated with `npx remotion lambda policies role|user` (v4.0.544).
They give access only to what Remotion needs (its Lambda functions, its S3 bucket, its logs), not your whole account.

## In the AWS console (about 10 minutes)
1. **Role policy:** IAM → Policies → Create policy → JSON tab → paste all of `role-policy.json` → Next → name it exactly `remotion-lambda-policy` → Create.
2. **Role:** IAM → Roles → Create role → Trusted entity "AWS service", use case **Lambda** → Next → tick `remotion-lambda-policy` → Next → name it exactly `remotion-lambda-role` → Create.
3. **User:** IAM → Users → Create user → name `remotion-user` (no console access) → Next → Next → Create.
4. **User policy:** open `remotion-user` → Permissions → Add permissions → Create inline policy → JSON tab → paste all of `user-policy.json` → Next → name `remotion-user-policy` → Create.
5. **Access key:** `remotion-user` → Security credentials → Create access key → "Application running outside AWS" → Create. Keep the page open.

## In Claude Code (the keys never go in the chat)
6. Open this cloud environment's settings: the environment menu in the session's title bar → **Default** → Edit → Environment variables. Add these two lines, using your own values:
   ```
   REMOTION_AWS_ACCESS_KEY_ID=AKIA...
   REMOTION_AWS_SECRET_ACCESS_KEY=...
   ```
   Save, then tell Claude. The variables reach a session when it starts or resumes.
   Note: variables in an environment are readable by sessions that use it. That is why the user above has only Remotion's permissions.
   You can delete or rotate the key any time in IAM.

## New AWS accounts: two limits worth raising (optional)
New accounts often allow only 10 Lambda functions at once and 3008 MB of memory per function, so rendering is slower.
Raise them in Service Quotas → AWS Lambda → "Concurrent executions" (ask for 1000). Claude can check yours with `npx remotion lambda quotas`.

## What Claude runs after that (region us-east-1)
```
npx remotion lambda functions deploy --region=us-east-1 --memory=3008 --timeout=900 --disk=4096
npx remotion lambda sites create src/index.ts --site-name=town-studio --region=us-east-1
npx remotion lambda render town-studio Film --region=us-east-1 --props='{"audio":"ep03_mix.wav"}' --frames-per-lambda=20
```
Costs: Lambda is billed per second of compute; Claude reports the measured cost of the first render, and later renders cost about the same.
To remove everything later: `npx remotion lambda functions rmall` and `npx remotion lambda sites rm town-studio` (plus the remotionlambda-* S3 bucket).
