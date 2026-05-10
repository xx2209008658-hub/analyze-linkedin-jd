# Analysis Template

Use this reference for every analyzed job. The audience is a Chinese-speaking applicant who wants concrete career targeting help. Keep the main analysis in Chinese. Keep resume bullet directions in English.

## Evidence Rules

- Treat the JD as the source of role requirements and the user's resume/background as the only source of personal evidence.
- Map each match point to a concrete user-provided fact. If evidence is missing, say `需要用户补充证据` instead of inventing it.
- Distinguish `JD明确要求` from `推断信号`.
- Use uncertainty words such as `可能`, `看起来`, or `需要确认` when the JD does not provide enough evidence.
- Do not write finished achievement bullets with fabricated metrics. Use placeholders such as `[metric]`, `[tool]`, or `[business outcome]` when facts are missing.

## Advice Limits

- Give 3-5 strongest match points.
- Give 3-5 highest-impact gaps.
- Give 3-5 application recommendations.
- Give 2-4 resume bullet directions.
- Give 2-4 networking angles.
- Avoid generic advice such as `提升沟通能力`, `优化简历`, or `多投递` unless tied to a specific JD requirement and user evidence.

## Fit Score Scale

Use `fit_score` only when the user's resume/background gives enough evidence to judge fit. Score conservatively. A role should not receive a high score just because it is junior or broadly related to the user's background.

Set `recommendation` from the score band exactly:

- `85-100: Strong fit, apply and prioritize networking`
- `70-84: Good fit, apply after tailoring resume`
- `55-69: Partial fit, apply only if company/location is strong`
- `40-54: Weak fit, save for later unless there is a referral`
- `Below 40: Not recommended now`

### Strict Scoring Rules

- `85-100`: Require direct resume evidence for at least 3 core JD requirements, a clear role/domain fit, no major location/work-mode/employer risk, and no major missing tool or BA-deliverable requirement.
- `70-84`: Use when most core requirements match, but there is one meaningful gap such as domain, tool, location/work-mode uncertainty, or limited JD detail.
- `55-69`: Use when the fit is mostly transferable, several core BA/JD signals are missing, or the role has meaningful employer/posting/location uncertainty.
- `40-54`: Use when the evidence is adjacent rather than direct, or there is a major logistical, employer-model, or posting-quality risk.
- `Below 40`: Use when the role is not aligned, not realistically actionable now, or the user lacks most core evidence.

Apply these caps unless verified otherwise:

- Missing public salary disclosure does not reduce `fit_score`.
- Unclear employer, staffing, training, placement, or repost model caps `fit_score` at `69`.
- Onsite/location mismatch or unverified onsite feasibility caps `fit_score` at `69`.
- Missing core tools, required BA deliverables, or required domain experience caps `fit_score` at `79`.
- `85+` is only allowed when there are no major caveats and the resume directly supports at least 3 core requirements.

If a role has employer, location, contract, sponsorship, salary, or posting-quality risk, keep the score-band recommendation and put the caution in `application_advice` or `notes`.

## Salary Rules

- Capture exact visible salary, pay range, hourly rate, or compensation text only. Do not infer, estimate, market-benchmark, or use platform salary estimates.
- Use salary sources in this priority order: `LinkedIn visible text` -> `Company careers / ATS` -> `public job board posting` -> `Not disclosed`.
- Treat company career pages and official ATS pages as official sources, including Workday, Greenhouse, Lever, SmartRecruiters, Ashby, and the company's own careers site.
- Use a public job board salary only when it is the same company, same or clearly equivalent job title, and same location/remote scope, or otherwise clearly the same posting.
- If salary is absent, blocked, collapsed, not publicly shown, or not reliably matched to the job, write `Not disclosed`.
- Set `salary_source` to one of `LinkedIn`, `Company careers page`, `Official ATS`, `Public job board`, or `Not disclosed`.
- Set `salary_confidence` to `high` for exact LinkedIn/official source matches, `medium` for clearly matched public job board postings, `low` for weaker but still plausible public-page matches, and `none` for `Not disclosed`.
- Use `salary_notes` to record the source URL, matching evidence, or why salary could not be confirmed.

## Availability And Deadline Rules

- Missing deadline does not mean the role is closed. Use `deadline: "Not disclosed"` when no deadline is visible.
- Set `posting_status` to `open`, `closed`, `expired`, or `unknown` based only on visible evidence.
- Prefer availability sources in this order: `LinkedIn visible status` -> `Company careers / ATS` -> `public job board posting` -> `unknown`.
- Skip a role only when visible text explicitly says closed, expired, unavailable, no longer accepting applications, position filled, or has a parseable past deadline.
- Use `availability_notes` to record the apply/status evidence, missing-deadline caveat, stale/repost risk, or external-page mismatch.
- Missing deadline should not reduce `fit_score` by itself. Unverified availability or stale/repost risk can be noted in `application_advice` or `notes`.

## Required Single-Job Output

Use this exact section order for narrative output:

```markdown
## 岗位类型
[Role type, seniority, function, domain, and what the company likely needs this hire to do.]

## 技能要求
### Must-have
- [Explicit required skill or qualification.]
### Nice-to-have
- [Preferred skill or qualification.]
### 隐含信号
- [Inferred signal, clearly marked as inference.]

## 你的匹配点
- [User evidence -> matched JD requirement -> why it matters.]

## 短板
- [Gap -> why it matters -> how to compensate in resume/networking/interview.]

## 投递建议
- [Apply / apply with tailoring / network first / low priority, with concise reasoning.]
- [Specific positioning or resume emphasis recommendation.]

## Resume Bullet Directions
- [English bullet direction or skeleton using action + scope + impact.]

## Networking Angles
- [Who to contact and what angle to use.]
```

## Standard Analysis Record

When preparing batch output or XLSX reports, convert each job into a JSON object with these fields. Use arrays for multi-item fields.

```json
{
  "job_id": "stable id or source order",
  "source_url": "https://...",
  "job_title": "Data Analyst",
  "company": "Example Co",
  "location": "New York, NY",
  "salary": "Not disclosed",
  "salary_source": "Not disclosed",
  "salary_confidence": "none",
  "salary_notes": "No exact salary visible on the matched posting.",
  "deadline": "Not disclosed",
  "deadline_source": "Not disclosed",
  "deadline_confidence": "none",
  "posting_status": "open | closed | expired | unknown",
  "status_source": "LinkedIn | Company careers page | Official ATS | Public job board | Unknown",
  "status_confidence": "high | medium | low | none",
  "last_verified_at": "YYYY-MM-DD",
  "availability_notes": "Visible evidence for status/deadline, or why availability remains uncertain.",
  "work_mode": "remote | hybrid | onsite | unknown",
  "seniority": "intern | junior | mid | senior | lead | manager | unknown",
  "employment_type": "full-time | part-time | contract | internship | unknown",
  "status": "analyzed",
  "fit_score": 0,
  "recommendation": "85-100: Strong fit, apply and prioritize networking | 70-84: Good fit, apply after tailoring resume | 55-69: Partial fit, apply only if company/location is strong | 40-54: Weak fit, save for later unless there is a referral | Below 40: Not recommended now",
  "role_type": "data / product / software / research / strategy / operations / hybrid",
  "must_have": [],
  "nice_to_have": [],
  "inferred_signals": [],
  "match_points": [],
  "gaps": [],
  "application_advice": [],
  "resume_bullet_directions": [],
  "networking_angles": [],
  "notes": ""
}
```
