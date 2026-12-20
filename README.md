# ATS Resume Checker

A browser-based resume review tool that helps users see how clearly a PDF or DOCX resume may be read by applicant tracking systems (ATS).

The application extracts text, checks common formatting and resume-writing patterns, optionally compares the resume with a pasted job description, and presents an actionable report.

> This tool is an estimate, not a hiring decision or a guarantee of ATS compatibility.

## What the system does

The checker currently performs four types of review:

1. **Format and structure**
   - Text extraction and resume length
   - Wide-gap layouts that may represent columns
   - DOCX tables
   - Email, phone number, and profile links

2. **Section organization**
   - Summary, experience, education, skills, projects, and certifications
   - Recognition of common section headings
   - Presence of work or project history

3. **Content quality**
   - Achievement bullet quantity
   - Action verbs
   - Measurable results
   - Bullet length
   - Weak and generic wording
   - Specific technical skills

4. **Technical elements**
   - Mixed date formats
   - Inconsistent words for a current role
   - Impossible date ranges
   - Repeated bullet symbols
   - Repeated words
   - Unusual phone-number lengths

With a job description, the system also calculates keyword overlap between the resume and job description. A keyword is considered matched when it appears in both texts.

## How it works

```text
PDF or DOCX
     |
     v
Browser text extraction
PDF.js for PDF | Mammoth.js for DOCX
     |
     v
Section parsing and resume analysis
     |
     +--> Review data saved to sessionStorage
     |
     +--> Original file saved to IndexedDB
     |
     v
Results page                  ATS preview page
Score, categories,             Extracted fields and
findings, and fixes            original document preview
```

### 1. Upload

The landing page, [index.html](index.html), lets the user select a PDF or DOCX and optionally paste a job description.

### 2. Extract

[resume-reader.js](assets/js/resume-reader.js) reads the selected file:

- **PDF:** PDF.js reconstructs text lines and estimates whether wide gaps indicate a multi-column layout.
- **DOCX:** Mammoth extracts plain text and checks the converted HTML for tables.

No resume is uploaded to an application server. PDF.js and Mammoth are loaded from CDNs by the browser.

### 3. Analyze

[resume-analysis.js](assets/js/resume-analysis.js) parses the extracted lines into sections, detects contact details and resume patterns, and creates findings.

The report has category weights:

| Category | Weight |
| --- | ---: |
| Format and structure | 20% |
| Section organization | 20% |
| Content quality | 30% |
| Technical elements | 15% |
| Job match, when supplied | 15% |

Each category starts at 100. The analysis subtracts a point penalty for each finding. The overall score is the weighted average of the available category scores.

The job-match score is calculated as:

```text
matched role keywords / relevant job-description keywords * 100
```

The user is warned to add missing keywords only when they accurately represent their experience.

### 4. Report

[results.html](results.html) uses [report-renderer.js](assets/js/report-renderer.js) to render:

- Overall score
- Category scores
- Radar chart
- Findings by severity
- Recommended fixes
- Longer explanations
- Matched and missing job keywords

Severity labels are:

- **Critical:** important missing or unreadable information
- **Important:** high-value improvements
- **Minor:** consistency and polish improvements

### 5. ATS view

[ats-view.html](ats-view.html) provides a side-by-side comparison of:

- Parsed fields and extracted text
- A PDF or DOCX preview of the original resume

[ats-view.js](assets/js/ats-view.js) reads the saved review and original file from browser storage.

## Project structure

```text
index.html                  Landing page and resume upload flow
results.html                Review and recommendation report
ats-view.html               Extracted text and original resume preview

assets/
  css/
    base.css                Shared styles and design variables
    landing.css             Landing and upload dialog styles
    results.css             Report styles
    ats-view.css            ATS comparison styles
  js/
    resume-config.js        Shared selectors, dictionaries, and labels
    resume-reader.js        PDF and DOCX text extraction
    resume-analysis.js      Parsing, checks, scoring, and job matching
    report-renderer.js      Results page rendering
    upload-flow.js          Upload control and browser storage flow
    ats-view.js             ATS field and document preview rendering
```

## Running locally

This project has no build step and does not require a package manager.

Because browsers restrict some local file behavior, serve the folder through a local HTTP server instead of opening the HTML files directly.

### Windows PowerShell

From the project folder:

```powershell
python -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

The report requires a successful file scan from [index.html](index.html); opening [results.html](results.html) directly will show a prompt to scan a resume.

## Browser and network requirements

- A modern browser with `File`, `ArrayBuffer`, `sessionStorage`, and `indexedDB` support
- Internet access for PDF.js and Mammoth.js CDN assets
- JavaScript enabled
- A text-based PDF or DOCX for useful results

Scanned PDF pages containing only images generally cannot be extracted. Many PDF design tools and two-column layouts may also produce text in an unexpected reading order.

## Privacy and storage

The current implementation does not send the resume or job description to a backend.

It uses:

- **`sessionStorage`** to keep the current review data in the tab.
- **IndexedDB** database `atsResumeChecker`, object store `resumeFiles`, record key `current` to keep the original file for the ATS preview.

The stored data is local to the browser profile and origin. It is removed by clearing site data or using private browsing appropriately. Closing or changing the tab/session does not guarantee a permanent copy is available.

The project also loads third-party PDF.js and Mammoth.js libraries from CDNs. Review those providers' privacy terms if browser network requests are part of your privacy requirements.

## Common limitations

- PDF text extraction is based on text position and gaps, not a full layout engine.
- DOCX conversion does not preserve every document layout exactly.
- Section recognition depends on familiar heading names.
- The name, role, company, and education parser is a best-effort heuristic.
- Job matching is term-based; it does not perform semantic analysis.
- The score reflects the rules in this project and does not predict an employer's real ATS or hiring decision.
- The report can only analyze text that it successfully extracts.

## Maintaining the rules

- Update recognized skills and job keywords in [resume-config.js](assets/js/resume-config.js).
- Change section parsing or extraction in [resume-reader.js](assets/js/resume-reader.js).
- Change findings, penalties, category weights, or job-match behavior in [resume-analysis.js](assets/js/resume-analysis.js).
- Change report layout or labels in [report-renderer.js](assets/js/report-renderer.js).
- Change ATS-side extracted fields in [ats-view.js](assets/js/ats-view.js).
