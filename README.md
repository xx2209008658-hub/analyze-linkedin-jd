# analyze-linkedin-jd-skill

Codex skill for batch LinkedIn JD analysis, strict fit scoring, salary tracking, availability checks, and XLSX reporting.

`analyze-linkedin-jd` helps a user compare one or many job descriptions against their resume/background. It is designed for import-first workflows: pasted JDs, URL lists, CSV/table input, and visible browser content are preferred over fragile page scraping.

## 中文简介

这是一个用于分析 LinkedIn / JD 岗位描述的 Codex skill。它可以批量处理岗位，先过滤关闭、过期、重复或不符合用户条件的岗位，再根据用户简历/背景进行严格匹配打分，最后生成适合排序、筛选和投递追踪的 XLSX 报告。

核心目标不是“多给建议”，而是输出少量、具体、有证据支撑的申请策略。

## Features / 功能

- Batch JD analysis from pasted text, URLs, CSV/table input, or visible LinkedIn pages.
- User-filtered role screening for seniority, location, work mode, keywords, and role family.
- Strict evidence-gated fit scoring with clear recommendation bands.
- Salary capture from exact visible text only, with source, confidence, and notes.
- Deadline and posting availability tracking, so missing deadlines are not treated as closed roles.
- Chinese application advice with English resume bullet directions.
- Dependency-free XLSX generation from standard JSON.

## Structure / 文件结构

```text
analyze-linkedin-jd/
  SKILL.md
  agents/
    openai.yaml
  references/
    analysis-template.md
    batch-workflow.md
    report-schema.md
  samples/
    linkedin_business_analyst_us_junior_sample.anonymized.json
    linkedin_business_analyst_us_junior_sample.anonymized.xlsx
  scripts/
    generate_xlsx_report.mjs
```

## Usage / 使用方式

Use the skill when a user wants to analyze one JD or batch-analyze multiple roles:

```text
Use $analyze-linkedin-jd to analyze these job descriptions against my resume/background, filter closed or mismatched roles, and generate an XLSX summary.
```

For batch work, produce a standard JSON object with a `jobs` array, then generate the XLSX:

```powershell
node analyze-linkedin-jd\scripts\generate_xlsx_report.mjs input.json output.xlsx
```

## Sample Report / 示例报告

The repository includes an anonymized public sample:

- `analyze-linkedin-jd/samples/linkedin_business_analyst_us_junior_sample.anonymized.json`
- `analyze-linkedin-jd/samples/linkedin_business_analyst_us_junior_sample.anonymized.xlsx`

The sample preserves the report shape and edge cases while replacing real companies, source links, local paths, and applicant-identifying details with example values.

## Smoke Test / 基础验证

```powershell
node --check analyze-linkedin-jd\scripts\generate_xlsx_report.mjs
node analyze-linkedin-jd\scripts\generate_xlsx_report.mjs analyze-linkedin-jd\samples\linkedin_business_analyst_us_junior_sample.anonymized.json analyze-linkedin-jd\samples\linkedin_business_analyst_us_junior_sample.anonymized.xlsx
tar -tf analyze-linkedin-jd\samples\linkedin_business_analyst_us_junior_sample.anonymized.xlsx
```

Expected result:

- 14 rows are written from the sample JSON.
- The XLSX package contains `xl/workbook.xml` and `xl/worksheets/sheet1.xml`.
- The report columns include `Salary Source`, `Posting Status`, and `Availability Notes`.

## Boundaries & Privacy / 边界与隐私

- Use only user-provided content or visible public/browser content.
- Do not bypass LinkedIn login, CAPTCHA, hidden fields, rate limits, or anti-scraping controls.
- Do not infer salary, deadline, application status, credentials, employers, or resume achievements.
- Do not upload personalized reports, resumes, browser caches, or local `reports/` output to a public repository.

## What Not To Commit / 不要上传

The root `.gitignore` excludes common local and private artifacts:

- `reports/`
- `~$*.xlsx`
- `*.docx`
- `*.pdf`
- `*.tmp`
- `*.log`
- `node_modules/`

Only the anonymized sample in `analyze-linkedin-jd/samples/` is intended for public sharing.
