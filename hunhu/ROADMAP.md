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

## 18 December 2026 · Phase 2 and early Phase 3

The current release supersedes earlier size limits. Compile build_index.py with 36 private originals under refs/, Python 3.12, pypdf 6.21.4, Poppler and Tesseract. Do not commit reference content. The private Lambda layer uses builds/knowledge-v2.zip in the development evidence bucket. Use a new key for future updates. Index contains 2,454 pages, with OCR for the scanned licensing guideline. Search ranks literal word matches and returns five excerpts. Bedrock summaries are optional. Results need human review.

New signed-in uploads keep the supplied name in base64 S3 metadata. Storage keys are opaque. Earlier sanitisation cannot be reversed without originals. Evidence up to 3 MB, text PDFs through 60 pages, single-page OCR fallback, DOCX body text and TXT. Maximum 15,000 characters per PDF page and 210,000 for other formats. Matching suggests up to 12 checks. Comparison uses selected passages, not exhaustive validation. AI cap unchanged. Avoid real data until malware screening, independent security review and privacy validation.

A viewer grant covers a single alias per recipient within an owner account. Legacy grants without a scope require regrant. Alias changes affect access. This is not immutable organisation membership or full RBAC. Activity log shows last 100 selected actions. Existing review order preserved. New ZW1 revision 2 reviews contain 40–47 checks. Framework is draft. Obtain legal review. Linked-file scores measure historical user links, not evidence sufficiency. Revalidate on deletion before pilots. Reports print through browser. Twin stores one manually entered flow per review with temporary rule-based comparisons.

Tested on AWS Lambda using synthetic events for multi-page PDF, DOCX, filename metadata, search, comparison, viewer scope and revocation. Run node hunhu/zw-smoke.cjs hunhu/web/index.html for simulated client tests. Still needed: authenticated browser regression, recovery and refresh tests, editable organisation roles, full audit trail, granular automatic provenance, multiple linked flows, ongoing regulatory updates and production readiness review.

## 18 December 2026 · Amplify jobs 9 and 10

Deploy BOTH web/index.html and web/workflows.js to builds/site/ on each release. Run node hunhu/zw-smoke.cjs hunhu/web/index.html. Keep credentials and actual customer records out of tests.

Organisation IDs are distinct from aliases. Older records are grouped by normalised alias within each account on read until saved. Legacy alias grants must be reissued. Each verified recipient can be a viewer or a reviewer who leaves notes for one organisation per owner. No shared editing. Save metadata now lists changed fields. Removed files invalidate attached answers on reload and invalid file keys block saves. Basic PDF/DOCX content filters are not malware scanning.

Data map aggregates confirmed flows by organisation. Exact matching labels share a node. Evidence can populate a draft from the first 8,700 characters via Bedrock, with page/block excerpts and human confirmation. Baselines, case records and saved what-if comparisons persist in the workspace. In-app overdue indicators, no outbound reminders or automatic regulatory submissions. Six case types include requests, incidents, suppliers, retention, change and policy reviews. Closure requires a note, not independent sign-off.

Verified deployed client scripts using simulated DOM tests, live Lambda with synthetic claims for scope and reviewer notes, labelled retention extraction and revoked access. Real temporary Cognito API calls verified saved flows and cases, GET, history, stale write conflict and invalid attachment rejection. Outstanding: full authenticated visual tests and recovery, anti-malware and resource isolation, independent legal validation, full audit and field history, larger workspaces beyond 300KB, configurable external reminders and escalation, multi-user editing and advanced scenario validation. Keep synthetic-only.


## 21 December 2026 | Stabilisation, dev deployment 11

No phase expansion. Deployed accounts stack and both static files. Strict exception for recognised C2PA PDF metadata, targeted upload errors, stronger stored record validation. Evidence drafting prioritises passages using the review activity within the 8,700 character limit. Clear prior evidence when switching to excluded, warn on duplicate local imports, invalidate edited comparisons, preserve case filters and align target date handling.

Both MavunoVale PDFs passed live Lambda calls with synthetic claims for upload, original title, mapping, draft, analysis and removal. The deployed files passed zw-smoke.cjs with a simulated workspace. Guest browser verified exclusion reset and printable report controls. Remaining gates above still apply, especially authenticated browser coverage, malware scanning, independent legal and access review, and recovery testing. Use fictional data only.


## 21 December 2026 | Dev release 12, release assurance

GuardDuty stack hunhu-dev-file-scanning uses file-scanning.json for the private evidence prefix only. Keep its event delivery and status tagging enabled. Five pre-existing objects were scanned on demand and returned NO_THREATS_FOUND. The accounts stack now gates parsing, subsequent reads and file links on that verdict. Clean synthetic upload, matching, simulated unsupported verdict and absent tag returned 200, 200, 422 and 422. Test copies removed. This tested enforcement only. Still verify safe scanner detection testing, failure alerts and cleanup after interrupted requests.

DynamoDB PITR was enabled directly for seven days on the workspace table. Reconcile this setting with the owning infrastructure template on the next infrastructure change. An isolated on-demand backup restored to a new table matched the original synthetic item exactly. Drill resources removed. Dated restore, full application cutover, S3 recovery versus erasure, and RPO/RTO remain untested.

Chromium on AWS CodeBuild, two temporary verified Cognito identities and separate contexts passed authenticated-smoke.cjs against the updated backend, then evidence-smoke.cjs on release 12. First run covered scope denial, viewer isolation, reviewer note, revocation, reload, simulated flow, operations, report generation, library, upload, removal, history and logout. Second covered 47 prompts, mobile viewport, PDF, comparison output, evidence-linked score, stale edit warning, drafting and removal. AI content accuracy was not asserted. Temporary identities, QA parameter and test workspace rows were removed. For a rerun use clean dev-only test identities matching the script guards. Supply TEST_USERS as a secure injected JSON array of two email and pw objects. Use Node 22 with playwright-core 1.50.1 and @sparticuz/chromium 133.0.0 on an isolated Linux runner. Run each file once in the order above, require the final PASS marker in out, then remove test identities, records and any leftover synthetic files.

Revision 3 preserves question order and revises 12 prompts. Older assessments remain on their original wording. Draft internal scoring only. External counsel must check current law, sector rules, timelines, exceptions and coverage. Independent security review, MFA decision, privacy retention rules, browser recovery and device coverage remain open. No live customer data.


## 23 December 2026 | Dev release 13, phases 3 and 4

See PRIVACY_WORKFLOWS.md. Interactive route search, monthly intake projections, impact and AI decision records, scenario follow-ups and printable summaries are available. Client desk, scoped new uploads, incident and rights records, supplier checks, retention hold controls and calendar reminder export are live. Older evidence remains account-wide. The portfolio covers owner-managed clients only.

Amplify job 13 and accounts stack updated. Hosted assets matched the tested files. Offline validation_test.py and zw-smoke.cjs passed. Authenticated Chromium phase-smoke.cjs passed on fresh synthetic records after fixing test alert truncation. Includes baseline preservation, escalation, reload, hold control, supplier prefill, incident date, individual request, private calendar export, client evidence filtering and report generation. Use the same temporary dev test environment as release 12 and clean identities after each run.

Open work includes independent release checks from release 12, validation against actual volumes, configurable risk criteria, historic impact versions, shared editing under client-specific grants, external delivery with consent and reliable escalation. Forecasts assume steady intake with no initial stock. Calendar export is manual. No automatic filing, disposal or external communication.


## 23 December 2026 | Dev release 14, data map usability

Deployed to Amplify dev. Each route has its own named destination, details, editing and proposed-change controls. The empty page offers an unsaved fictional example. Route creation supports evidence selection and direct scan-gated upload, an editable summary and manual entry. Optional parentId links onward destinations within one activity. The interface blocks deleting a source while dependent routes exist. Existing routes stay unlinked unless a new onward route is recorded. The map represents user-confirmed records only.

Hosted HTML and JS matched the build. The simulated suite passed. Authenticated map-smoke.cjs passed against the deployment in Chromium with fresh synthetic accounts, including a 390px viewport, example cancellation, manual save, reload, onward transfer, filtering, editing, saved what-if comparison, source removal guard, printable section, removal and document draft cancellation. The prior three browser suites received selector updates and syntax checks only this release. Use fresh synthetic QA identities per suite. Keep fictional-only and prior independent review gates.


## 23 December 2026 | Dev release 15, project privacy impact assessments

Amplify dev and hunhu-accounts-dev updated. Deploy accounts.json first. Include web/index.html, web/workflows.js and web/pia.js together in the existing frontend package. Keep prior assets. No Excel dependency or workbook upload. Scope is private to the signed-in account. Starting from a data route or proposal copies a snapshot. Changes are independent thereafter.

The 12 screening prompts support a reasoned screen-only decision for all No answers. Any Yes, including overseas transfers, creates a treatment entry and requires a full assessment. Includes need, information flows, consultation, 10 individual risks, 31 compliance questions, six organisational risks, alternatives, safeguards, owners, due dates and four manual decision references. Locked records support new revisions and print to PDF. No electronic signature verification, automated approval delivery, shared editing or legal certification. Use fictional details only pending independent validation.

Run node pia-unit.cjs from hunhu. For pia-smoke.cjs use two fresh synthetic QA identities in TEST_USERS as for map-smoke.cjs, playwright-core 1.50.1 and @sparticuz/chromium 133.0.0. Check the out file ends in PASS. Remove synthetic records and users afterwards.

Unit checks passed for each trigger. Signed-in Chromium passed screening, revision to full PIA, draft resume, compliance treatment, PDF generation, decision locking, account list separation, mobile width and reopening. Hosted assets matched the release.


## 23 December 2026 | Dev release 16, Assessments

Amplify dev job 16 succeeded. Update hunhu-accounts-dev from accounts.json then stage all four files in builds/site/ (index.html, risk.js, pia.js and workflows.js). Keep the existing table and JWT authorizer. No new permanent service. Development use only, synthetic inputs.

Assessments offers ten starting points with distinct prompts and AI focus on a common 5 x 5 risk workflow. Privacy impact assessments retain the separate screening and privacy workflow. Accept, edit or dismiss individual BRD suggestions. The first 12,000 normalised extracted characters go through the existing shared AI allowance after a clean scan. Exact excerpts are checked against the source, but the risk and action remain unverified hypotheses. The source is stored in My evidence under the selected client or account. Report excerpts persist independently of the file. No internal company thresholds or example files are bundled.

Save a PNG or JPEG banner under Company letterhead. Default applies account-wide on the first page of printed reports. Confirm the client first. Risk sign-off freezes a snapshot including the selected header. Initiator manually shares owner/id code with 1 to 6 verified accounts named by email. Review with a code requires a matching verified email. No automatic email, certificate or independent signature verification. Reviewers see the register and extracts, not the underlying file. All must approve. A return locks the record. Start a new revision for fresh signatures. Separate legal and security review still required.

From hunhu run python risk-unit.py, node pia-unit.cjs and node zw-smoke.cjs web/index.html. For risk-smoke.cjs use the isolated two-user procedure from release 15 with a fresh pair. Check out ends in PASS and includes AI. Clean up users and evidence afterwards. All passed, including mobile sign-off and PDF generation in authenticated Chromium. Direct synthetic Lambda checks confirmed an unassigned user was refused, the record locked, and a clean BRD yielded five matching suggestions. No live company documents used for QA.

## 23 December 2026 | Dev release 17, DPO practice and assessment library

Amplify job 17 and hunhu-accounts-dev updated in us-east-1. Deploy the stack first then stage web/index.html, web/pia.js, web/risk.js, web/practice.js and web/workflows.js together. No new persistent services. See COMMERCIAL-PILOT.md for competitor comparison, proposed pricing experiments and readiness criteria. Billing remains disabled.

Signed-in navigation is grouped by Workspaces, DPO services, Assessments and Resources. Choose My company for the quick or guided path. Use My DPO clients to see owner-managed client activity, assessment decisions, high residual ratings, outstanding dates and requests for changes. Create a client with its first review. Open Activities and assessment status for underlying details. Invited privacy reviews remain in Workspace access. Portfolio figures include versions and are not live task closures.

The library contains 35 choices in nine categories, including fraud risk. Select one or combine scenarios for recommendations. The PIA and Zimbabwe review use dedicated existing workflows. The other 33 are structured starting templates with 99 review checks, supporting evidence prompts, issue conversion, recommendation and rationale, and a common risk register and signature workflow. A supported review may document no material risks. Each gap or uncertainty requires attention, with at least one risk required if unresolved checks exist. No automatic regulatory determination. The BRD limit and signature scope from release 16 still apply.

New PIAs, risk records and report headers are scoped to the active client ID. Use DPO services > Client portfolio > Independent records for earlier unlinked assessments and default header. No automatic matching by company name. Private account ownership remains the access boundary. A practice owner can see metadata across their own clients. Explicit sign-off reviewers use the existing verified email and code flow. No automatic sync of external client workspaces.

Offline regression tests passed using python risk-unit.py, node library-unit.cjs, node pia-unit.cjs and node zw-smoke.cjs web/index.html. Run risk-smoke.cjs with a fresh pair of synthetic users as in release 16, then remove both users, data and temporary QA infrastructure. Use fictional information only.

Authenticated development Chromium passed company self-assessment, library and scenario filters, saved branding, live BRD suggestions, draft and submission, mobile reviewer, approved PDF, second client separation and opening records from the filtered portfolio. Earlier run attempted to inspect collapsed details. The rerun expanded them and verified both records.
