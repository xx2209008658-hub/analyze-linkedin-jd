---
name: analyze-linkedin-jd
description: Analyze LinkedIn job descriptions and job posts for career targeting. Use when the user wants to analyze one JD or batch-analyze many roles from pasted text, URLs, CSV/table input, or visible LinkedIn job pages; filter out closed/expired or user-mismatched jobs; compare roles against resume/background evidence; produce Chinese application advice, English resume bullet directions, networking angles, and XLSX-ready structured results.
---

# LinkedIn JD Analyzer

Analyze one or many job descriptions against the user's resume/background and produce practical, evidence-backed application strategy. Default to import-first workflows: pasted JDs, URL lists, CSV/table input, and user-provided exports are more reliable than page scraping.

## Resource Map

- For the required single-job output template, evidence rules, and advice limits, read `references/analysis-template.md`.
- For batch input handling, filtering, deduplication, and skip-reason rules, read `references/batch-workflow.md`.
- For XLSX-ready JSON fields and column definitions, read `references/report-schema.md`.
- To generate the XLSX summary from standard JSON, run `node scripts/generate_xlsx_report.mjs <input.json> <output.xlsx>`.
- For a public anonymized example, inspect `samples/linkedin_business_analyst_us_junior_sample.anonymized.json` or `.xlsx`.

## Default Workflow

1. Determine whether the user wants single-role analysis or batch analysis.
2. Collect JD data from pasted text, links, CSV/table input, uploaded files, or visible browser content.
3. Collect the user's resume/background if available. If missing, still analyze role requirements, but mark match/gap sections as provisional.
4. For batch work, apply `references/batch-workflow.md` before deep analysis. Analyze only roles that are not closed/expired and that match the user's requested filters.
5. For each analyzed role, follow `references/analysis-template.md`. Keep the main response in Chinese and keep resume bullet directions in English.
6. When the user wants a final table or batch deliverable, build records using `references/report-schema.md` and generate XLSX with the bundled script.

## LinkedIn And Browser Boundaries

Use only visible, job-relevant content from the current page when browser access is available:

- job title, company, location, work mode, seniority, employment type
- responsibilities, qualifications, required skills, preferred skills
- recruiter/hiring manager, team, product, business domain, and application context if visible
- status text such as closed, expired, no longer accepting applications, open/apply indicators, missing deadline, or application deadline

Do not bypass login, CAPTCHA, rate limits, hidden metadata, or anti-scraping controls. If LinkedIn blocks access, content is collapsed, or the page is ambiguous, ask the user to paste the JD or provide an export/table.

## Quality Bar

- Make every match point traceable to explicit user background evidence.
- Separate explicit JD requirements from inferred signals.
- Prefer 3-5 high-value recommendations over broad generic advice.
- Record skipped jobs and reasons instead of silently dropping them.
- Never invent experience, employers, credentials, projects, metrics, deadlines, or application status.
