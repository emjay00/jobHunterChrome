# OffGridApply

**Apply for jobs without your data leaving your machine.**

OffGridApply is a Manifest V3 Chrome extension that automates the repetitive parts of job hunting using a local large language model through [Ollama](https://ollama.com). It autofills application forms, generates ATS-tailored resumes, and drafts matching cover letters, all on your own hardware. No cloud API, no accounts, no data sharing.

---

## Why

Most tools that speed up job applications ask you to upload your full work history to their servers. OffGridApply does the opposite. Everything runs locally, so your resume, your answers, and the jobs you are applying to never leave your computer.

## Features

- **Autofill applications.** Reads the form on the active tab, maps your details to the right fields, and handles text inputs, dropdowns, radio buttons, and checkboxes. Dispatches the input, change, and blur events that React and Angular forms expect, and highlights every field it touched so you can review before submitting.
- **Generate an ATS-tailored resume.** Reads the job posting, extracts the key requirements, and shows them to you as a checklist. You pick which ones to emphasize, so you stay in control of every claim. It then tailors your resume and exports a properly formatted Word document.
- **Draft a cover letter.** Produces a tailored cover letter for the same posting, exported as a clean Word document.

## How it works

```
popup.html / popup.js        UI, orchestration, and all Ollama calls
        |                    (form scraping is injected into the page)
        v
background.js (service worker)   builds the .docx files and triggers downloads
        |
        v
docx.iife.js                 bundled docx library, loaded by the worker
```

The popup talks directly to Ollama at `http://localhost:11434`. Document building is delegated to the background service worker so the popup stays responsive, and the resume and cover letter are assembled programmatically, which keeps the formatting consistent no matter what the model returns.

## Requirements

- Google Chrome (or any Chromium browser that supports Manifest V3)
- [Ollama](https://ollama.com) installed and running
- A local model. The default is `qwen3:14b`, which runs comfortably on a GPU with 16 GB or more of VRAM. A smaller model such as `qwen3:8b` works on more modest hardware with some loss of quality.

## Installation

### 1. Install Ollama and pull a model

```bash
ollama pull qwen3:14b
```

### 2. Allow the extension to reach Ollama

Chrome extensions run from a `chrome-extension://` origin, which Ollama blocks by default. Allow it once:

```bash
# Windows
setx OLLAMA_ORIGINS "chrome-extension://*"

# macOS / Linux (add to your shell profile to persist)
export OLLAMA_ORIGINS="chrome-extension://*"
```

Restart Ollama after setting this so it picks up the change. On Windows, quit it from the system tray and relaunch.

### 3. Load the extension

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the folder containing these files

Make sure all five files sit side by side in the same folder:

```
manifest.json
popup.html
popup.js
background.js
docx.iife.js
```

## Usage

Open a job posting, click the OffGridApply icon, then use one of the three buttons:

- **Autofill Application** scans the page and fills the form. Review the highlighted fields before submitting.
- **Generate ATS Resume** reads the posting and shows a checklist of its key requirements. Items already in your resume are pre-checked. Tick any others you want included, then click Generate. The Word document downloads automatically.
- **Generate Cover Letter** drafts and downloads a cover letter tailored to the posting.

## Configuration

All personal data lives in `popup.js` and is easy to edit:

- `CANDIDATE` holds the values used for form autofill (name, contact, location, salary expectation, work authorization, and so on).
- `RESUME` holds your structured resume: summary, skills, experience, certifications, and education. The model rewrites the wording during tailoring, but the structure and formatting are fixed in code.
- `OLLAMA_MODEL` sets which model to use. Change it to any model you have pulled.

## Performance tips

These are optional environment variables that make the extension faster:

```bash
# Keep the model loaded in VRAM so each click is instant
setx OLLAMA_KEEP_ALIVE "-1"

# Reduce VRAM use and speed up generation on modern GPUs
setx OLLAMA_FLASH_ATTENTION "1"
```

The extension also sends `keep_alive` and `think: false` on every request, so it stays warm and skips the model's reasoning phase for faster, cleaner output.

## Privacy

Nothing is sent to any remote server. The only network calls the extension makes are to `localhost:11434`, your own Ollama instance. The job posting text, your resume, and your form answers all stay on your machine.

## Limitations

- Tailoring quality depends on the local model. A 14B model produces strong, usable output, but a large cloud model would still edge it on subtle phrasing.
- Form autofill works across most standard job boards, but unusual or heavily custom forms may not map cleanly. Always review highlighted fields before submitting.
- Extracted job keypoints are model-generated, so an occasional off item is expected. The checklist lets you ignore those.

## Troubleshooting

- **"Cannot reach Ollama" or failed to fetch.** Ollama is not running, or `OLLAMA_ORIGINS` is not set to allow the extension. Set it and restart Ollama.
- **"Model not found."** Pull the model named in `OLLAMA_MODEL`, for example `ollama pull qwen3:14b`.
- **Service worker fails to load `docx.iife.js`.** Confirm the file is named with a dot, `docx.iife.js`, and sits in the same folder as `background.js`. Reload the extension afterward.
- **Resume comes back untailored.** The model output could not be parsed and the extension fell back to your master resume. Try again, and consider a larger model if it recurs.

## License

MIT. See `LICENSE` for details.
