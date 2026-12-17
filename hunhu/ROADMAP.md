# Hunhu delivery plan

Work on hunhu-dev-foundation under hunhu/. Keep existing DataProtection stacks and main intact. Use us-east-1, stack hunhu-dev, Amplify d3kunbps9mmt85 / dev. GitHub does not auto-deploy. Publish the static bundle via the private hunhu-dev-builds-d3kunbps9mmt85 bucket builds/site/ prefix and Amplify StartDeployment BUCKET_PREFIX. Restage all files each time because artifacts expire. Check actual AWS usage first. Project ceiling $300 credits and $50 total additional contingency over three months. Budgets only alert.

Guest mode is browser-only. Signed-in workspaces use Cognito and DynamoDB. Eight general questions and synthetic retention examples. No verified legal scoring. Use fictional data.

For each milestone implement, add automated regression tests, deploy to dev, check live behaviour, record commit and results here, disclose blockers. Never store credentials or real customer files here.

1. Identity and persistence. Add isolated Cognito authentication, tenant membership checks, API persistence, explicit local import, edit/delete and audit history. Verify reload on second browser and negative tests across two organisations.
2. Evidence and framework. Version Zimbabwe controls against authoritative sources with reviewer status. Secure uploads, retention, deletion, human-checked AI extracts with citations, contradictions and separate coverage metrics. Test missing, conflicting and unsupported claims.
3. Digital twin and simulation. Derive editable flows from confirmed evidence. Compare before/after scenarios including AI recruitment, transfers and biometrics. Preserve baseline and export draft impact assessment.
4. Operations. Role-based assignment, due dates, reminders, closure evidence, supplier, incident, rights and retention workflows. Add practitioner workspace and exportable reports.
5. Release readiness. Test billing in sandbox, admin, privacy controls, backup restore, accessibility, security, open licensing review and cost controls. Document deployment, support, rollback and remaining launch decisions. No live charges or production release without owner approval.

## Phase 1 development checkpoint

Amplify job 4, frontend c902e54, CloudFormation hunhu-accounts-dev (accounts.json, Records parameter from hunhu-dev). One owner per account. Separate local and cloud modes, opt-in import, rename/delete, saved review and action history metadata. Token in session storage, sign in again on expiry. No shared team roles yet.

Passed temporary Cognito password sign-in with email delivery suppressed, Lambda synthetic save/read, second subject isolation, stale write and missing subject denial. Both HTTP routes configured JWT. Run node hunhu/cloud-smoke.cjs hunhu/web/index.html for mocked client regression. Still verify email signup, recovery and cross-browser round trip with a real inbox. Add team membership, audit viewer and session renewal before customer pilots. Development data only.

## Development checkpoint · Amplify job 6

CloudFormation hunhu-accounts-dev updated. JWT POST /workspace adds owner-managed verified email viewers for all review summaries (no files), revocation, version history, and isolated evidence operations. Browser renewal via Cognito refresh token. No editable team roles, organisation-specific ACLs or complete audit trail yet. Retest email signup, recovery, refresh and access with multiple real browser sessions before rollout.

ZW1 is a draft with 34 baseline questions and 7 conditional additions. Quick check remains available. Sources archived privately in the development evidence bucket under sources/v1/ (36 PDFs, byte sizes and MD5/ETag checked). Eight Zimbabwe source links in UI. Review the scanned licensing guide manually and verify currency and legal coverage before publishing. No regulator-equivalent scoring.

Evidence accepts TXT or one-page PDF up to 1 MB. In-region Textract and Bedrock Nova Micro on explicit analysis of first 10,000 characters. Development cap of 20 analysis attempts per UTC day across the app. Exact substring excerpt check. User decides whether to reference the file. No automatic compliance verdict. Add document lifecycle controls, scanning, multi-page processing, AI review provenance and contradiction handling before pilot.

Verified public deployment byte match after trimming whitespace and node hunhu/zw-smoke.cjs hunhu/web/index.html. Authenticated API test used temporary synthetic Cognito account, GET/PUT, version history, PDF upload, analysis, removal. Lambda direct tests covered TXT excerpt, grant, read and revoke. Do not use actual customer records.
