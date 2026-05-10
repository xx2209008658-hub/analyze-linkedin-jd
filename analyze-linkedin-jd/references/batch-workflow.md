# Batch Workflow

Use this reference when the user asks to analyze multiple jobs, compare roles, filter jobs, or create an XLSX summary.

## Input Priority

1. User-provided CSV/XLSX/table exports.
2. Pasted multiple JDs with separators or headings.
3. Lists of URLs with pasted or visible page content.
4. Visible LinkedIn pages through browser access.

Prefer import-first processing because LinkedIn pages may be blocked, collapsed, personalized, or unstable.

## Normalize Jobs

For each job, extract or preserve:

- title, company, location, work mode, seniority, employment type
- exact visible salary, pay range, hourly rate, or compensation text; use `Not disclosed` when not publicly shown or not reliably matched
- salary source, salary confidence, and salary notes when checking LinkedIn, company pages, ATS pages, or public job boards
- source URL or source label
- deadline, deadline source/confidence, posting status, status source/confidence, last verification date, and availability notes
- responsibilities, qualifications, required skills, preferred skills
- raw JD text when available

Assign a stable `job_id` from the source order if no external ID exists.

## Salary Source Workflow

Use only public, visible salary text. Do not use salary estimates, market averages, inferred ranges, or hidden fields.

Check sources in this order:

1. `LinkedIn visible text`: salary/pay range shown on the LinkedIn job page or card.
2. `Company careers / ATS`: the company's own careers page or official ATS such as Workday, Greenhouse, Lever, SmartRecruiters, or Ashby.
3. `Public job board posting`: a public job board page that clearly matches the same company, same or equivalent title, and same location/remote scope.
4. `Not disclosed`: use when no exact salary is visible or the external page cannot be matched reliably.

Write `salary_source` as `LinkedIn`, `Company careers page`, `Official ATS`, `Public job board`, or `Not disclosed`. Write `salary_confidence` as `high`, `medium`, `low`, or `none`. Use `salary_notes` for the source URL, matching evidence, or why the value remains `Not disclosed`.

## Availability And Deadline Workflow

LinkedIn and job boards often omit application deadlines. Do not treat a missing deadline as closed or expired.

Check availability in this order:

1. `LinkedIn visible status`: visible LinkedIn status, apply button, closed/expired text, no-longer-accepting text, or displayed deadline.
2. `Company careers / ATS`: company careers page or official ATS page with active apply button, closed page, expired page, or displayed deadline.
3. `Public job board posting`: public job board page that clearly matches the same company, title, and location/remote scope.
4. `Unknown`: use when no reliable availability signal is visible.

Normalize the fields this way:

- `deadline`: exact displayed deadline date/text, or `Not disclosed` when no deadline is visible.
- `deadline_source`: `LinkedIn`, `Company careers page`, `Official ATS`, `Public job board`, or `Not disclosed`.
- `deadline_confidence`: `high`, `medium`, `low`, or `none`.
- `posting_status`: `open`, `closed`, `expired`, or `unknown`.
- `status_source`: `LinkedIn`, `Company careers page`, `Official ATS`, `Public job board`, or `Unknown`.
- `status_confidence`: `high`, `medium`, `low`, or `none`.
- `last_verified_at`: the date the status/deadline was checked.
- `availability_notes`: concise evidence, such as `LinkedIn page shows Apply button but no deadline`, `Official ATS page still active`, or `LinkedIn says no longer accepting applications`.

Skip a job only when a visible source explicitly says it is closed, expired, unavailable, no longer accepting applications, position filled, or has a parseable deadline earlier than the current date.

## Deduplicate

Treat jobs as duplicates when they share the same source URL, or when title + company + location are effectively the same. Keep the richer record and mark the duplicate as skipped with `duplicate`.

## Filter Before Deep Analysis

Analyze only jobs that pass both status filters and user preference filters.

### Status Filter

Skip jobs with any explicit status that means the posting is unavailable:

- `closed`
- `expired`
- `no longer accepting applications`
- `applications closed`
- `position filled`
- `job unavailable`

Skip jobs with a deadline earlier than the current date when the deadline is explicit and parseable. Treat jobs with no displayed deadline as open enough to analyze, but write `deadline: "Not disclosed"` and record status confidence.

### User Preference Filter

Apply the user's requested filters before analysis. Common filters include:

- seniority: junior, entry-level, intern, mid, senior, lead, manager
- location or country/region
- work mode: remote, hybrid, onsite
- job family: product, data, software, research, strategy, operations, marketing, finance, hybrid
- keywords to require or exclude
- industry or company type

When a job does not match, do not analyze it deeply. Record a concise skip reason such as `seniority_mismatch`, `location_mismatch`, `work_mode_mismatch`, `keyword_missing`, `excluded_keyword`, or `closed_or_expired`.

## Batch Output Rules

- Keep skipped jobs in the final structured result with `status: "skipped"` and a `skip_reason`.
- Do not silently drop jobs unless they are exact duplicates and the retained row is obvious.
- When more than 10 jobs are provided, summarize only the top findings in chat and use XLSX as the full deliverable.
- Rank analyzed jobs by recommendation, fit score, match strength, and urgency when enough evidence exists.
- If the user background is missing, still classify and filter jobs, but set match-dependent fields to provisional notes.

## Batch JSON Shape

The XLSX script expects either an array of records or an object with a `jobs` array:

```json
{
  "generated_at": "2026-05-09",
  "filters": {
    "seniority": "junior",
    "location": "United States",
    "work_mode": "remote"
  },
  "jobs": [
    {
      "job_id": "1",
      "status": "analyzed",
      "job_title": "Data Analyst",
      "company": "Example Co",
      "salary": "Not disclosed",
      "salary_source": "Not disclosed",
      "salary_confidence": "none",
      "salary_notes": "No exact public salary visible on matched sources.",
      "deadline": "Not disclosed",
      "deadline_source": "Not disclosed",
      "deadline_confidence": "none",
      "posting_status": "open",
      "status_source": "LinkedIn",
      "status_confidence": "medium",
      "last_verified_at": "2026-05-10",
      "availability_notes": "LinkedIn-visible posting did not show a deadline; no closed/expired text was visible."
    },
    {
      "job_id": "2",
      "status": "skipped",
      "skip_reason": "closed_or_expired",
      "job_title": "Senior Data Scientist",
      "company": "Closed Co"
    }
  ]
}
```
