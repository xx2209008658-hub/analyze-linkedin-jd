# XLSX Report Schema

Use this schema when creating batch records for `scripts/generate_xlsx_report.mjs`.

## Required Fields

Every job row should include:

- `job_id`
- `status`: `analyzed` or `skipped`
- `job_title`
- `company`
- `location`
- `salary`
- `salary_source`
- `salary_confidence`
- `salary_notes`
- `deadline`
- `deadline_source`
- `deadline_confidence`
- `posting_status`
- `status_source`
- `status_confidence`
- `last_verified_at`
- `availability_notes`
- `source_url`

Skipped jobs should include `skip_reason`. Analyzed jobs should include the analysis fields below.

## XLSX Columns

The generator writes these columns in order:

| Field | Column label | Notes |
| --- | --- | --- |
| `job_id` | Job ID | Stable source order or external ID |
| `status` | Status | `analyzed` or `skipped` |
| `skip_reason` | Skip Reason | Empty for analyzed jobs |
| `job_title` | Job Title | Role title |
| `company` | Company | Company name |
| `location` | Location | Location text |
| `salary` | Salary | Exact public salary/range/hourly text, or `Not disclosed` |
| `salary_source` | Salary Source | LinkedIn, Company careers page, Official ATS, Public job board, or Not disclosed |
| `salary_confidence` | Salary Confidence | high, medium, low, or none |
| `salary_notes` | Salary Notes | Source URL, matching evidence, or why salary could not be confirmed |
| `work_mode` | Work Mode | remote, hybrid, onsite, unknown |
| `seniority` | Seniority | intern, junior, mid, senior, lead, manager, unknown |
| `employment_type` | Employment Type | full-time, contract, internship, etc. |
| `deadline` | Deadline | Displayed deadline text/date, or `Not disclosed` |
| `deadline_source` | Deadline Source | LinkedIn, Company careers page, Official ATS, Public job board, or Not disclosed |
| `deadline_confidence` | Deadline Confidence | high, medium, low, or none |
| `posting_status` | Posting Status | open, closed, expired, or unknown |
| `status_source` | Status Source | LinkedIn, Company careers page, Official ATS, Public job board, or Unknown |
| `status_confidence` | Status Confidence | high, medium, low, or none |
| `last_verified_at` | Last Verified At | Date status/deadline was checked |
| `availability_notes` | Availability Notes | Evidence for open/closed/deadline status |
| `fit_score` | Fit Score | 0-100 when evidence supports scoring |
| `recommendation` | Recommendation | Score-band label from the fit score scale |
| `role_type` | Role Type | Product/data/software/etc. |
| `must_have` | Must Have | Join arrays with semicolons |
| `nice_to_have` | Nice To Have | Join arrays with semicolons |
| `inferred_signals` | Inferred Signals | Clearly inferred from JD |
| `match_points` | Match Points | Evidence-backed only |
| `gaps` | Gaps | Gap plus mitigation |
| `application_advice` | Application Advice | 3-5 concrete recommendations |
| `resume_bullet_directions` | Resume Bullet Directions | English bullet directions |
| `networking_angles` | Networking Angles | Target contact + angle |
| `notes` | Notes | Caveats or missing evidence |
| `source_url` | Source URL | Written as a clickable hyperlink when possible |

## Data Rules

- Keep arrays short and high-signal before writing them to XLSX.
- Use blank strings for unknown optional values rather than invented values.
- Use `unknown` only when a normalized category is needed.
- Use `fit_score` only when enough user-background evidence exists; otherwise leave blank or use `0` with a note.
- Use exact visible salary text only; write `Not disclosed` when salary is absent, blocked, collapsed, not publicly shown, or not reliably matched.
- Prefer salary sources in this order: LinkedIn visible text, company career page or official ATS, then a clearly matched public job board posting.
- Do not use salary estimates, market averages, inferred ranges, or compensation data that is not tied to the matched posting.
- Always fill `salary_source`, `salary_confidence`, and `salary_notes`; use `Not disclosed`, `none`, and a concise reason when no salary is available.
- Missing deadline does not mean closed. Use `deadline: "Not disclosed"` when no deadline is visible.
- Always fill availability fields. Use `posting_status: "unknown"` only when no reliable open/closed signal is visible.
- Skip jobs only when a visible source explicitly says closed, expired, unavailable, no longer accepting applications, or has a parseable past deadline.
- Derive `recommendation` from `fit_score` exactly: `85-100: Strong fit, apply and prioritize networking`; `70-84: Good fit, apply after tailoring resume`; `55-69: Partial fit, apply only if company/location is strong`; `40-54: Weak fit, save for later unless there is a referral`; `Below 40: Not recommended now`.
- Put employer, location, contract, sponsorship, or posting-quality caveats in `application_advice` or `notes`; do not override the score-band recommendation label for those caveats.
- Preserve skipped jobs so the user can audit filtering.
