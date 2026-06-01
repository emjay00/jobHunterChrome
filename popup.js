// ============================================================
//  OFFGRIDAPPLY  —  popup.js
//  Orchestrates autofill, resume generation, and cover letters.
//  Heavy lifting (docx building, downloads) is delegated to the
//  background service worker so the popup stays responsive.
// ============================================================

// ------------------------------------------------------------
//  CANDIDATE DATA  (single source of truth)
// ------------------------------------------------------------
const CANDIDATE = {
  name: "Manu Joseph John",
  email: "manusofficial@gmail.com",
  phone: "+1 (226) 988-8642",
  location: "Burlington, Ontario, Canada",
  city: "Burlington",
  province: "Ontario",
  country: "Canada",
  linkedin: "https://www.linkedin.com/in/manujosephjohn/",
  currentEmployer: "PLATO",
  currentTitle: "QA / Technical Business Analyst / Automation Engineer",
  expectedSalary: "$100,000 CAD",
  authorized: "Yes",
  sponsorship: "No",
  noticePeriod: "2 weeks",
  yearsExperience: "4"
};

// Profile string handed to the LLM for field matching
const CANDIDATE_PROFILE = `
Name: ${CANDIDATE.name}
Email: ${CANDIDATE.email}
Phone: ${CANDIDATE.phone}
Current Company / Employer: ${CANDIDATE.currentEmployer}
Current Job Title: ${CANDIDATE.currentTitle}
Location / City / Country: ${CANDIDATE.location}
City: ${CANDIDATE.city}
Province / State: ${CANDIDATE.province}
Country: ${CANDIDATE.country}
Years of Experience: ${CANDIDATE.yearsExperience}
Expected Salary / Pay: ${CANDIDATE.expectedSalary}
Authorized to work / Legal Status: ${CANDIDATE.authorized}
Require Sponsorship (now or future): ${CANDIDATE.sponsorship}
Notice Period / Start Date: ${CANDIDATE.noticePeriod}
LinkedIn / Portfolio: ${CANDIDATE.linkedin}
`;

// ------------------------------------------------------------
//  STRUCTURED RESUME  (single source of truth)
//  The LLM rewrites bullet/summary *text* only. Structure,
//  headings, and formatting are owned by background.js so the
//  output always matches the master template.
// ------------------------------------------------------------
const RESUME = {
  header: {
    name: "MANU JOSEPH JOHN",
    contact: "Ontario, Canada  |  manusofficial@gmail.com  |  +1 (226) 988-8642  |  linkedin.com/in/manujosephjohn"
  },
  summary: "Experienced QA Analyst with 4 years of expertise in automation engineering, comprehensive API validation, business analysis, and digital accessibility. Proven success directing test strategies, lean test planning, and cross-functional agile execution across public sector (Federal/Provincial Gov) and commercial domains (Energy, E-Commerce, Logistics). Expertise spans building resilient automation architectures (Selenium WebDriver, Katalon Studio), scripting automated data flows (n8n, SQL data verification), and championing strict digital equity standards (WCAG 2.1 AA, AODA). Recognized for maximizing software stability, accelerating regression lifecycles via Jenkins CI/CD integration, and translating intricate system requirements into flawless execution plans.",
  skills: [
    { label: "Automation & Framework Design", items: "Selenium WebDriver (Java/TestNG), Katalon Studio, TestComplete, Page Object Model (POM), Data-Driven & Hybrid Frameworks, Playwright, Appium (Exposure)" },
    { label: "API Testing & Workflow Automation", items: "Postman, REST API Validation, Microservices Testing, Webhooks, API-driven workflows, n8n Automation Engine" },
    { label: "Data Analysis & Databases", items: "SQL (Advanced Querying & Backend Data Integrity Verification), Cross-System Sync Audit, Power BI, Tableau" },
    { label: "Accessibility Compliance (Value-Add)", items: "WCAG 2.1 / 2.0 (Level A/AA), AODA Compliance, Assistive Technologies (NVDA, JAWS, VoiceOver, TalkBack, Accessibility Insights, Chrome DevTools)" },
    { label: "CI/CD, Cloud & Environment Tools", items: "Jenkins Pipelines, Azure DevOps (Boards, Test Plans), GitHub Actions, Git, Jira, Confluence, Service & Component Virtualization" },
    { label: "Core Competencies & Methodologies", items: "Agile / Scrum, Shift-Left Testing, Requirement Analysis & Traceability, User Story Refinement, System Integration Testing (SIT), E2E, UAT Coordination, Defect Triage" }
  ],
  primaryRole: {
    company: "PLATO Tech",
    role: "QA / Technical Business Analyst / Automation Engineer",
    dates: "Jun 2022 - Present",
    bullets: [
      "Manage end-to-end delivery of requirements and tailored validation strategies across multiple high-profile client engagements using Azure DevOps and Jira.",
      "Analyze, develop, debug, and maintain complex automated test cases (Selenium/Java, Katalon), driving core automation goals to optimize regression loops and maximize release coverage.",
      "Author and secure cross-functional sign-offs on lean test artifacts, including comprehensive test strategies, resource schedules, plans, defect logs, and phase closure reports.",
      "Partner directly with developers to implement a proactive Shift-Left approach, aligning on unit testing concepts and refining technical requirements early in the sprint lifecycle.",
      "Integrate regression suites directly with CI/CD deployment channels using Jenkins and Azure DevOps to establish rigorous automated quality gates.",
      "Perform deep-dive REST API testing and microservices validation via Postman, asserting complex data request/response payloads and payload-driven webhooks.",
      "Orchestrate defect triage lifecycles; promptly identifying, monitoring, and escalating project blockers and financial impacts while delivering data-driven health dashboards to stakeholders."
    ]
  },
  clientAssignments: [
    {
      company: "ESDC (Employment and Social Development Canada \u2013 Government of Canada)",
      dates: "Sep 2025 - Present",
      bullets: [
        "Lead functional, integration, and high-visibility accessibility testing for critical, large-scale digital government service platforms serving millions of citizens.",
        "Analyze strict statements of requirements to ensure full system compliance with WCAG 2.1 / 2.0 Level AA standards and AODA guidelines.",
        "Collaborate tightly with product owners and technical teams to bridge user-experience gaps, refining user stories and ensuring total traceability of acceptance criteria."
      ]
    },
    {
      company: "McDougall Energy (Oil & Gas Domain)",
      dates: "Sep 2023 - Aug 2025",
      bullets: [
        "Directed system integration and end-to-end business workflow validation across integrated enterprise ERP systems (EPICOR, Acumatica, and SmartDrops), validating over 1,500 core transaction flows.",
        "Leveraged advanced SQL data validation to verify the integrity of migrated, synced, and background database tables across integrated modules.",
        "Proactively uncovered 200+ high-severity anomalies threatening financial reporting accuracy, ordering cycles, and dispatch routing logic, safeguarding core operations."
      ]
    },
    {
      company: "SaskEnergy (Utilities Domain)",
      dates: "May 2023 - Aug 2023",
      bullets: [
        "Executed functional and content migration testing for an enterprise-level Drupal 10 platform upgrade.",
        "Managed 150+ complex content assets and interface behaviors via Jira and Airtable, ensuring flawless operational stability during the migration window.",
        "Partnered directly with business stakeholders to align system validation with target business outcomes."
      ]
    },
    {
      company: "Fly Porter Airlines & Hudson's Bay Company (E-Commerce & Logistics)",
      dates: "Dec 2022 - Apr 2023",
      bullets: [
        "Conducted comprehensive cross-browser, cross-device functional and digital accessibility audits for high-traffic e-commerce storefronts.",
        "Identified and cataloged over 40 critical accessibility and interaction issues utilizing assistive tech (NVDA, JAWS, VoiceOver) and Chrome DevTools.",
        "Delivered structured remediation recommendations to engineering teams to facilitate immediate compliance patches."
      ]
    },
    {
      company: "PLATO ShowUp Platform",
      dates: "Jul 2022 - Nov 2022",
      bullets: [
        "Executed UI, exploratory, and functional testing scripts on PLATO's internal engagement tool.",
        "Authored reusable automation blocks via Selenium to accelerate routine user flow assertions within strict sprint timelines."
      ]
    }
  ],
  certifications: [
    "ISTQB Certified Tester - Foundation Level (CTFL)",
    "Accessibility Testing Certified Professional (WCAG 2.1/2.0 Expert Track)"
  ],
  education: [
    { degree: "Post Graduate Certificate in Enterprise Content Management", institution: "Conestoga College, Waterloo, Ontario", year: "2022" },
    { degree: "Bachelor of Science in Computer Science", institution: "Mary Matha College of Arts and Science, Kerala, India", year: "2019" }
  ]
};

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const OLLAMA_MODEL = 'qwen3:14b';

// Filename-friendly display name derived from the resume (first + last word).
function whoName() {
  const w = String(RESUME.header.name || '').trim().split(/\s+/).filter(Boolean);
  const tc = x => x[0].toUpperCase() + x.slice(1).toLowerCase();
  const picked = w.length >= 2 ? [w[0], w[w.length - 1]] : w;
  return picked.map(tc).join(' ') || 'Resume';
}

// ------------------------------------------------------------
//  UI HELPERS
// ------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const buttons = () => [$('fillBtn'), $('resumeBtn'), $('coverBtn')];

function setStatus(msg, type = '') {
  const el = $('status');
  el.innerText = msg;
  el.className = type;
}

function setFieldCount(text) {
  $('fieldCount').innerText = text || '';
}

function showProgress(colorClass) {
  const wrap = $('progressWrap');
  const bar = $('progressBar');
  wrap.style.display = 'block';
  bar.className = 'progress-bar ' + colorClass;
  bar.style.width = '0%';
}
function setProgress(pct) { $('progressBar').style.width = Math.min(100, pct) + '%'; }
function hideProgress() {
  setProgress(100);
  setTimeout(() => { $('progressWrap').style.display = 'none'; setProgress(0); }, 400);
}

function lockUI(lock) {
  buttons().forEach(b => { b.disabled = lock; });
}

// Wrap any handler with shared lifecycle: lock buttons, catch errors, unlock
function runTask(colorClass, fn) {
  return async () => {
    lockUI(true);
    showProgress(colorClass);
    setFieldCount('');
    try {
      await fn();
    } catch (err) {
      console.error(err);
      const msg = (err && err.message) ? err.message : 'Unexpected error.';
      // Friendlier message for the most common failure (Ollama not running)
      if (/fetch|networkerror|failed to fetch/i.test(msg)) {
        setStatus("Cannot reach Ollama at localhost:11434.\nMake sure Ollama is running:  ollama serve", 'error');
      } else {
        setStatus("Error: " + msg, 'error');
      }
    } finally {
      hideProgress();
      lockUI(false);
    }
  };
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) throw new Error("No active tab found.");
  return tab;
}

// ------------------------------------------------------------
//  OLLAMA WRAPPER  (with timeout + clear errors)
// ------------------------------------------------------------
async function callOllama(prompt, { json = false, temperature = 0.0, numCtx = 8192, timeoutMs = 120000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        think: false,            // qwen3 is a reasoning model; skip the <think> phase for speed + clean JSON
        keep_alive: '30m',       // stay resident in VRAM between calls so each click is fast
        options: { temperature, num_ctx: numCtx }
      })
    });
  } catch (e) {
    if (e.name === 'AbortError') throw new Error("Ollama timed out. The model may be loading; try again.");
    throw e;
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    if (response.status === 404) throw new Error(`Model "${OLLAMA_MODEL}" not found. Run:  ollama pull ${OLLAMA_MODEL}`);
    throw new Error(`Ollama returned HTTP ${response.status}.`);
  }

  const data = await response.json();
  if (!data.response) throw new Error("Ollama returned an empty response.");
  // Safety net: if the model still emitted a reasoning block (older Ollama that
  // ignores think:false), strip it so it never confuses JSON extraction.
  return String(data.response).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

// ------------------------------------------------------------
//  AUTOFILL  FLOW
// ------------------------------------------------------------
$('fillBtn').addEventListener('click', runTask('blue', async () => {
  setStatus("Scanning page for form fields...");
  setProgress(10);

  const tab = await getActiveTab();
  const scrapeResults = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeFormFieldsFromTab
  });

  const fieldsContext = scrapeResults[0].result;
  if (!fieldsContext || fieldsContext.length === 0) {
    setStatus("No fillable form fields found on this page.", 'error');
    return;
  }
  setFieldCount(`${fieldsContext.length} fields detected`);

  setStatus(`Matching ${fieldsContext.length} fields with your profile...`);
  setProgress(35);

  let mappings = await getFormMappings(fieldsContext, CANDIDATE_PROFILE);

  // Retry once if the first pass mapped fewer than 30% of fields
  const coverage = Object.keys(mappings).length / fieldsContext.length;
  if (coverage < 0.3) {
    setStatus("Low match rate, retrying with stricter prompt...");
    setProgress(55);
    mappings = await getFormMappings(fieldsContext, CANDIDATE_PROFILE, /* retry */ true);
  }

  if (Object.keys(mappings).length === 0) {
    setStatus("Could not confidently match any fields.\nThe form may use an unusual structure.", 'error');
    return;
  }

  setStatus("Filling fields on the page...");
  setProgress(80);

  const injectResults = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: injectAndHighlightFields,
    args: [mappings]
  });

  const filledCount = injectResults[0]?.result ?? Object.keys(mappings).length;
  setStatus(`Done. Filled ${filledCount} of ${fieldsContext.length} fields.\nReview highlighted fields before submitting.`, 'ok');
  setFieldCount(`${filledCount} / ${fieldsContext.length} filled`);
}));

// ------------------------------------------------------------
//  RESUME  FLOW  (two-phase: extract keypoints -> user selects -> generate)
// ------------------------------------------------------------

// Holds the scraped job context between phase 1 and phase 2
let pendingJob = null;

$('resumeBtn').addEventListener('click', runTask('green', async () => {
  setStatus("Reading the job posting...");
  setProgress(10);

  const tab = await getActiveTab();
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeJobPageDetails
  });

  const payload = results[0].result;
  if (!payload || !payload.text || payload.text.length < 100) {
    setStatus("Could not read enough job-posting text from this page.", 'error');
    return;
  }

  setStatus(`Pulling key requirements for ${payload.company}...`);
  setProgress(50);

  const keypoints = await extractJobKeypoints(payload.text, RESUME);
  if (!keypoints || keypoints.length === 0) {
    // If extraction fails, fall back to direct generation with no extra keypoints
    setStatus("Couldn't extract keypoints; generating from your master resume...");
    await generateResumeWithKeypoints(payload, []);
    return;
  }

  pendingJob = payload;
  renderKeypointPanel(keypoints);
  setStatus("Review the requirements below, then generate.");
  // Phase 1 ends here. Phase 2 fires from the panel's Generate button.
}));

// Build the checkbox list. Items already in the resume are pre-checked and
// tagged "have"; new ones are unchecked and tagged "new" (opt-in to add).
function renderKeypointPanel(keypoints) {
  const list = $('keypointList');
  list.innerHTML = '';
  keypoints.forEach((kp, i) => {
    const id = `kp_${i}`;
    const label = document.createElement('label');
    label.className = 'kp-item';
    label.setAttribute('for', id);
    label.innerHTML = `
      <input type="checkbox" id="${id}" ${kp.inResume ? 'checked' : ''} data-text="${escapeAttr(kp.text)}">
      <span class="kp-text">${escapeHtml(kp.text)}</span>
      <span class="kp-tag ${kp.inResume ? 'have' : 'new'}">${kp.inResume ? 'have' : 'add'}</span>
    `;
    list.appendChild(label);
  });
  $('keypointPanel').style.display = 'block';
}

function hideKeypointPanel() {
  $('keypointPanel').style.display = 'none';
  $('keypointList').innerHTML = '';
  pendingJob = null;
}

$('kpCancel').addEventListener('click', () => {
  hideKeypointPanel();
  setStatus("Cancelled.", '');
});

$('kpGenerate').addEventListener('click', runTask('green', async () => {
  if (!pendingJob) { setStatus("Nothing to generate. Click Generate ATS Resume first.", 'error'); return; }
  const selected = Array.from($('keypointList').querySelectorAll('input:checked'))
    .map(cb => cb.getAttribute('data-text'));
  const job = pendingJob;
  hideKeypointPanel();
  await generateResumeWithKeypoints(job, selected);
}));

// Phase 2: tailor with the user-approved keypoints, then build the doc.
async function generateResumeWithKeypoints(payload, approvedKeypoints) {
  setStatus(`Tailoring your resume for ${payload.company}...`);
  setProgress(45);

  const tailored = await tailorResumeContent(RESUME, payload.text, approvedKeypoints);

  setStatus("Building formatted Word document...");
  setProgress(78);

  const resp = await chrome.runtime.sendMessage({
    action: 'buildResume',
    resume: tailored,
    company: payload.company
  });

  if (!resp || !resp.ok) throw new Error(resp?.error || "Document build failed in background worker.");

  setStatus(`Resume downloaded:\n"${whoName()} - ${payload.company} resume.docx"`, 'ok');
}

// Small HTML-escape helpers for safely injecting keypoint text into the panel
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function escapeAttr(s) { return escapeHtml(s).replace(/'/g, '&#39;'); }

// ------------------------------------------------------------
//  COVER LETTER  FLOW
// ------------------------------------------------------------
$('coverBtn').addEventListener('click', runTask('purple', async () => {
  setStatus("Reading the job posting...");
  setProgress(10);

  const tab = await getActiveTab();
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeJobPageDetails
  });

  const payload = results[0].result;
  if (!payload || !payload.text || payload.text.length < 100) {
    setStatus("Could not read enough job-posting text from this page.", 'error');
    return;
  }

  setStatus(`Drafting a cover letter for ${payload.company}...`);
  setProgress(45);

  const letterBody = await generateCoverLetter(payload.text, payload.company);

  setStatus("Building Word document...");
  setProgress(80);

  const resp = await chrome.runtime.sendMessage({
    action: 'buildCoverLetter',
    header: RESUME.header,
    company: payload.company,
    body: letterBody
  });

  if (!resp || !resp.ok) throw new Error(resp?.error || "Document build failed in background worker.");

  setStatus(`Cover letter downloaded:\n"${whoName()} - ${payload.company} cover letter.docx"`, 'ok');
}));

// ============================================================
//  LLM TASK FUNCTIONS  (run in popup context)
// ============================================================

async function getFormMappings(fieldsContext, candidateProfile, retry = false) {
  const schemaForPrompt = {};
  fieldsContext.forEach(f => {
    if (f.options && f.options.length > 0) {
      schemaForPrompt[f.label] = `Choose exactly one of: ${f.options.join(' | ')}`;
    } else if (f.type === 'radio' || f.type === 'checkbox') {
      schemaForPrompt[f.label] = `Answer "true" or "false"`;
    } else if (f.type === 'number') {
      schemaForPrompt[f.label] = `Numeric answer only`;
    } else {
      schemaForPrompt[f.label] = `Text answer`;
    }
  });

  const strictness = retry
    ? "\nIMPORTANT: You previously matched too few fields. Be generous: attempt to answer EVERY field you reasonably can from the candidate data. Only skip a field if you truly have no relevant information."
    : "";

  const prompt = `You are a precise data-matching assistant for job application forms. Map the CANDIDATE DATA onto the FORM FIELDS.

CANDIDATE DATA:
${candidateProfile}

FORM FIELDS (key = the exact question text, value = the answer constraint):
${JSON.stringify(schemaForPrompt, null, 2)}

RULES:
1. Salary / expected pay questions -> "${CANDIDATE.expectedSalary}".
2. City questions -> "${CANDIDATE.city}". Province/state -> "${CANDIDATE.province}". Country -> "${CANDIDATE.country}". Generic location -> "${CANDIDATE.location}".
3. Current employer / company questions -> "${CANDIDATE.currentEmployer}".
4. Work authorization / eligibility questions -> "${CANDIDATE.authorized}". Sponsorship questions -> "${CANDIDATE.sponsorship}".
5. Years of experience questions -> "${CANDIDATE.yearsExperience}".
6. Notice period / availability / start date questions -> "${CANDIDATE.noticePeriod}".
7. For "Choose exactly one of" fields, the value MUST be copied verbatim from the provided options.
8. For radio/checkbox fields, answer only "true" or "false".
9. For a cover-letter or "why do you want to work here" free-text field, write 2-3 tailored sentences.${strictness}

OUTPUT:
Return ONE raw JSON object. Keys must be copied EXACTLY from the field questions above. No markdown, no commentary, no code fences. JSON only.

Example:
{
  "What is your expected salary?": "${CANDIDATE.expectedSalary}",
  "Country": "${CANDIDATE.country}",
  "Are you legally authorized to work in Canada?": "${CANDIDATE.authorized}"
}`;

  const raw = await callOllama(prompt, { temperature: 0.0, numCtx: 8192 });

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("No JSON object in Ollama response:", raw);
    return {};
  }

  let semantic;
  try {
    semantic = JSON.parse(jsonMatch[0]);
  } catch (e) {
    // Attempt a light repair: strip trailing commas
    try {
      semantic = JSON.parse(jsonMatch[0].replace(/,\s*([}\]])/g, '$1'));
    } catch (e2) {
      console.error("Failed to parse mapping JSON:", e2, "\nRaw:", raw);
      return {};
    }
  }

  // Correlate semantic keys back to DOM indices via normalized fuzzy matching
  const normalize = s => String(s).toLowerCase().replace(/[*:?\u2019']/g, '').replace(/\s+/g, ' ').trim();
  const semanticKeys = Object.keys(semantic);
  const indexMappings = {};

  fieldsContext.forEach(field => {
    const target = normalize(field.label);
    // 1. exact normalized match
    let key = semanticKeys.find(k => normalize(k) === target);
    // 2. fallback: containment either direction (handles trailing helper text)
    if (!key) {
      key = semanticKeys.find(k => {
        const nk = normalize(k);
        return nk.length > 4 && (nk.includes(target) || target.includes(nk));
      });
    }
    if (key !== undefined && semantic[key] !== undefined && semantic[key] !== null) {
      indexMappings[field.index] = semantic[key];
    }
  });

  return indexMappings;
}

// Phase 1 helper: ask the model to list the job's key requirements and flag
// which are already represented in the candidate's resume.
async function extractJobKeypoints(jobDescription, resume) {
  const resumeSkillsText = resume.skills.map(s => `${s.label}: ${s.items}`).join('\n') +
    '\nSummary: ' + resume.summary;

  const prompt = `Extract the important skills, tools, and requirements from this job description as a flat list. For each one, decide whether it is already clearly present in the candidate's current resume content.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE'S CURRENT RESUME SKILLS/SUMMARY:
${resumeSkillsText}

RULES:
- 8 to 16 items, each a short phrase (2 to 6 words). No duplicates.
- GROUP related sub-items under ONE parent. Do not split a single platform or tool into multiple rows. For example, "Cloud Run", "GKE", and "App Engine" must become a single item "GCP"; "Chromium, WebKit, Firefox" becomes one item "Cross-browser testing"; "Jest, Mocha" becomes one "JS test frameworks" item. Prefer the umbrella term.
- "inResume": true only if the item clearly appears in the candidate content above; otherwise false.
- Focus on concrete skills/tools/frameworks/platforms and must-have requirements, not soft phrases.

Return ONLY valid JSON, no markdown, in this exact shape:
{"keypoints":[{"text":"Playwright UI automation","inResume":true},{"text":"TypeScript","inResume":false}]}`;

  let raw;
  try {
    raw = await callOllama(prompt, { temperature: 0.0, numCtx: 8192 });
  } catch (e) {
    return [];
  }

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return [];
  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch (e) {
    try { parsed = JSON.parse(jsonMatch[0].replace(/,\s*([}\]])/g, '$1')); }
    catch (e2) { return []; }
  }
  if (!parsed || !Array.isArray(parsed.keypoints)) return [];

  // De-dupe and clamp
  const seen = new Set();
  const clean = [];
  for (const kp of parsed.keypoints) {
    if (!kp || typeof kp.text !== 'string') continue;
    const text = sanitizeText(kp.text).slice(0, 80);
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    clean.push({ text, inResume: !!kp.inResume });
    if (clean.length >= 16) break;
  }

  // Safety net: collapse over-split umbrella platforms (e.g. the model emitting
  // "GCP Cloud Run", "GCP GKE", "GCP App Engine" instead of one "GCP").
  const umbrellas = [
    { name: 'GCP', re: /\b(gcp|google cloud)\b/i },
    { name: 'AWS', re: /\baws\b/i },
    { name: 'Azure', re: /\bazure\b/i }
  ];
  for (const u of umbrellas) {
    const members = clean.filter(k => u.re.test(k.text));
    if (members.length >= 2) {
      const anyInResume = members.some(m => m.inResume);
      // Remove all members, then re-insert a single umbrella entry at the first position
      const firstIdx = clean.indexOf(members[0]);
      for (const m of members) {
        const idx = clean.indexOf(m);
        if (idx !== -1) clean.splice(idx, 1);
      }
      clean.splice(Math.min(firstIdx, clean.length), 0, { text: u.name, inResume: anyInResume });
    }
  }

  return clean;
}

async function tailorResumeContent(resume, jobDescription, approvedKeypoints = []) {
  // Ask the LLM to rewrite ONLY the text, returning structured JSON.
  // This keeps formatting fully under our control while still tailoring content.
  const editable = {
    summary: resume.summary,
    skills: resume.skills.map(s => ({ label: s.label, items: s.items })),
    primaryRole: { bullets: resume.primaryRole.bullets },
    clientAssignments: resume.clientAssignments.map(c => ({ company: c.company, bullets: c.bullets }))
  };

  const approvedBlock = (approvedKeypoints && approvedKeypoints.length)
    ? `\nUSER-APPROVED KEYPOINTS TO INCLUDE (the candidate has confirmed these and authorized adding them even if not already present):\n- ${approvedKeypoints.join('\n- ')}\nWork these into the SUMMARY and SKILLS sections naturally. You may also reflect them in the primary-role bullets where it reads sensibly. Do NOT scatter the same term across multiple client-assignment bullets.\n`
    : '';

  const prompt = `You are an expert ATS resume editor. Tailor the resume below to the target job, the way a careful professional would: reframe emphasis, surface genuinely relevant experience, and add the approved skills. You are editing for a real hiring manager who can instantly spot keyword stuffing.

TAILORING LEVEL: Moderate. Reasonable reframing is allowed, and the user-approved keypoints below may be added even if not previously in the resume. Stay coherent and readable above all.

COHERENCE RULE (most important):
Keep every sentence sensible. NEVER jam the same keyword into many bullets. Adding a cloud platform or framework to the summary and skills is fine; spraying it into every experience bullet (for example "on GCP" repeated across unrelated energy, utilities, and e-commerce bullets) is exactly the failure to avoid. When a bullet doesn't naturally fit a keyword, leave it alone.
${approvedBlock}
WHERE TO CONCENTRATE TAILORING:
1. SUMMARY: rewrite freely to lead with the job's core role and top required skills.
2. SKILLS: adjust the "items" of existing lines, and ADD UP TO 2 NEW skills lines for approved skills not yet represented (for example a "Programming Languages & Frameworks" line). New lines use the same {"label","items"} shape.
3. EXPERIENCE BULLETS: edit lightly and only where it reads naturally. Most client-assignment bullets (energy, utilities, e-commerce) should stay almost exactly as written. The primary role bullets may absorb a couple of directly-relevant keywords.

HARD CONSTRAINTS:
- Do NOT invent employers, dates, job titles, or accomplishments (numbers, clients, results stay factual).
- Keep the SAME NUMBER of bullets in each section, in the same order. Do not merge or drop bullets.
- Keep every "company" string EXACTLY as given.
- Keep existing skills "label" strings unchanged; only ADD new lines, never rename existing ones.
- Return STRICTLY valid JSON with the same shape as the input (skills may have extra entries). No markdown, no commentary, no code fences.

TARGET JOB DESCRIPTION:
${jobDescription}

RESUME CONTENT (JSON to tailor):
${JSON.stringify(editable, null, 2)}

Return the tailored JSON now:`;

  const raw = await callOllama(prompt, { temperature: 0.1, numCtx: 10240 });

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  let parsed = null;
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch (e) {
      try { parsed = JSON.parse(jsonMatch[0].replace(/,\s*([}\]])/g, '$1')); }
      catch (e2) { parsed = null; }
    }
  }

  // Merge tailored text back into a full resume object. If anything is missing
  // or malformed, fall back to the original so we never ship a broken resume.
  const merged = JSON.parse(JSON.stringify(resume)); // deep clone of master

  if (parsed) {
    if (typeof parsed.summary === 'string' && parsed.summary.length > 50) {
      merged.summary = sanitizeText(parsed.summary);
    }
    // Skills: accept the tailored list if every entry is well-formed and the
    // count is between the original and original+2 (the prompt allows adding up
    // to 2 new lines for JD-required skills). Otherwise keep the master skills.
    if (Array.isArray(parsed.skills)) {
      const wellFormed = parsed.skills.every(
        s => s && typeof s.label === 'string' && s.label.trim() &&
             typeof s.items === 'string' && s.items.trim()
      );
      const countOk = parsed.skills.length >= merged.skills.length &&
                      parsed.skills.length <= merged.skills.length + 2;
      if (wellFormed && countOk) {
        merged.skills = parsed.skills.map(s => ({
          label: sanitizeText(s.label),
          items: sanitizeText(s.items)
        }));
      }
    }
    if (parsed.primaryRole && Array.isArray(parsed.primaryRole.bullets) &&
        parsed.primaryRole.bullets.length === merged.primaryRole.bullets.length) {
      merged.primaryRole.bullets = parsed.primaryRole.bullets.map(b => sanitizeText(b));
    }
    if (Array.isArray(parsed.clientAssignments) &&
        parsed.clientAssignments.length === merged.clientAssignments.length) {
      parsed.clientAssignments.forEach((c, i) => {
        if (c && Array.isArray(c.bullets) &&
            c.bullets.length === merged.clientAssignments[i].bullets.length) {
          merged.clientAssignments[i].bullets = c.bullets.map(b => sanitizeText(b));
        }
      });
    }
  }

  return merged;
}

async function generateCoverLetter(jobDescription, company) {
  const prompt = `Write a concise, professional cover letter body for the candidate below applying to the role described.

CANDIDATE:
- Name: ${CANDIDATE.name}
- Current role: ${CANDIDATE.currentTitle} at ${CANDIDATE.currentEmployer}
- 4 years in QA / automation / business analysis across government, energy, e-commerce, and logistics.
- Key strengths: Selenium/Java & Katalon automation, REST API testing (Postman), SQL data validation, WCAG 2.1 AA accessibility, CI/CD with Jenkins & Azure DevOps, Agile delivery.

TARGET ROLE AT ${company}:
${jobDescription}

REQUIREMENTS:
- 3 to 4 short paragraphs. No greeting line and no sign-off (those are added automatically).
- Open with genuine interest in ${company} and the specific role.
- Map the candidate's real experience to the role's needs. Do NOT invent facts.
- Confident but not arrogant. Plain text only, no markdown, no bullet points.

Write the body now:`;

  const raw = await callOllama(prompt, { temperature: 0.3, numCtx: 8192 });
  return sanitizeText(raw);
}

// Strip rogue markdown the model may emit despite instructions
function sanitizeText(s) {
  return String(s)
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .trim();
}

// ============================================================
//  INJECTED FUNCTIONS  (serialized and run in the page context)
//  These must be fully self-contained — no closure references.
// ============================================================

function scrapeFormFieldsFromTab() {
  const inputs = document.querySelectorAll(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="reset"]):not([type="image"]), textarea, select'
  );

  return Array.from(inputs).map((input, index) => {
    let labelText = '';

    if (input.getAttribute('aria-label')) {
      labelText = input.getAttribute('aria-label');
    } else if (input.getAttribute('aria-labelledby')) {
      const ids = input.getAttribute('aria-labelledby').split(/\s+/);
      labelText = ids.map(id => document.getElementById(id)?.innerText || '').join(' ').trim();
    } else if (input.id) {
      const assoc = document.querySelector(`label[for="${CSS.escape(input.id)}"]`);
      if (assoc) labelText = assoc.innerText;
    }
    if (!labelText && input.labels && input.labels.length > 0) {
      labelText = input.labels[0].innerText;
    }
    if (!labelText) {
      labelText = input.closest('div, fieldset, li, section')
        ?.querySelector('label, legend, span, p')?.innerText || '';
    }
    if (!labelText && input.name) labelText = input.name;
    if (!labelText && input.placeholder) labelText = input.placeholder;

    labelText = labelText.replace(/\s+/g, ' ').trim();

    let options = [];
    let fieldType = input.tagName.toLowerCase() === 'select' ? 'select' : input.type;

    if (fieldType === 'select') {
      options = Array.from(input.options)
        .map(o => o.text.trim())
        .filter(t => t && !/^(--|select\b|please select|choose)/i.test(t));
    } else if (fieldType === 'radio' || fieldType === 'checkbox') {
      const groupEl = input.closest('fieldset, [role="group"], [role="radiogroup"], .form-group, .question');
      const groupLabel = groupEl?.querySelector('legend, label, p, span')?.innerText?.split('\n')[0] || '';
      const choiceText = (input.nextElementSibling?.innerText || '').trim() || input.value || '';
      labelText = `${groupLabel} [option: ${choiceText}]`.replace(/\s+/g, ' ').trim();
    }

    if (!labelText) labelText = `Field ${index}`;

    return {
      index,
      label: labelText.slice(0, 200),
      options: options.length > 0 ? options.slice(0, 60) : undefined,
      type: fieldType
    };
  });
}

function scrapeJobPageDetails() {
  let pageTitle = document.title || "";
  let companyName = "Company";

  if (pageTitle.includes(" at ")) {
    companyName = pageTitle.split(" at ")[1]?.split("|")[0]?.split("-")[0]?.trim() || companyName;
  } else if (pageTitle.includes(" - ")) {
    companyName = pageTitle.split(" - ")[0]?.trim() || companyName;
  } else if (pageTitle.includes(" | ")) {
    companyName = pageTitle.split(" | ")[0]?.trim() || companyName;
  } else if (pageTitle.includes(" : ")) {
    companyName = pageTitle.split(" : ")[0]?.trim() || companyName;
  } else {
    companyName = pageTitle.trim();
  }

  companyName = companyName
    .replace(/(Careers?|Job Application|Hiring|LinkedIn|Indeed|Glassdoor|Job Posting|Apply|Review)/gi, "")
    .replace(/[/\\:*?"<>|]/g, "")
    .replace(/\s+/g, ' ')
    .trim();

  if (!companyName || companyName.length > 40) companyName = "Target";

  const containers = document.querySelectorAll(
    'main, article, #job-description, .job-description, [class*="jobDescription"], [class*="job-details"], [data-automation*="jobDescription"]'
  );
  let text = containers.length > 0
    ? Array.from(containers).map(el => el.innerText).join('\n')
    : document.body.innerText;

  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return { text: text.slice(0, 8000), company: companyName };
}

function injectAndHighlightFields(mappings) {
  const inputs = document.querySelectorAll(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="reset"]):not([type="image"]), textarea, select'
  );

  let filled = 0;

  const highlight = (el) => {
    el.style.transition = 'background-color 0.4s ease, border 0.4s ease, outline 0.4s ease';
    el.style.backgroundColor = '#eff6ff';
    if (el.type === 'radio' || el.type === 'checkbox') {
      el.style.outline = '2px solid #2563eb';
      el.style.outlineOffset = '2px';
    } else {
      el.style.border = '2px solid #2563eb';
    }
  };

  const setNativeValue = (el, value) => {
    const proto = el.tagName.toLowerCase() === 'textarea'
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, value);
    else el.value = value;
  };

  Object.keys(mappings).forEach(indexStr => {
    const idx = parseInt(indexStr, 10);
    const el = inputs[idx];
    const answer = mappings[indexStr];

    if (!el) return;
    if (answer === undefined || answer === null) return;
    const answerStr = String(answer).trim();
    if (answerStr === '' || answerStr.toLowerCase() === 'null') return;

    const tag = el.tagName.toLowerCase();
    const type = el.type;

    if (type === 'radio' || type === 'checkbox') {
      const a = answerStr.toLowerCase();
      if (a === 'true' || a === 'yes' || a === 'on' || a === '1') {
        if (!el.checked) el.click(); // click triggers framework listeners reliably
        el.checked = true;
        highlight(el);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      }
    } else if (tag === 'select') {
      const opts = Array.from(el.options);
      const a = answerStr.toLowerCase();
      const match =
        opts.find(o => o.text.trim().toLowerCase() === a) ||
        opts.find(o => o.value.toLowerCase() === a) ||
        opts.find(o => o.text.toLowerCase().includes(a)) ||
        opts.find(o => a.includes(o.text.trim().toLowerCase()) && o.text.trim().length > 1);
      if (match) {
        el.value = match.value;
        highlight(el);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
        filled++;
      }
    } else {
      el.focus();
      setNativeValue(el, answerStr);
      highlight(el);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
      filled++;
    }
  });

  return filled;
}
