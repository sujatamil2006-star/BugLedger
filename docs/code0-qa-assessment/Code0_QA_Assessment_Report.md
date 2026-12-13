# Practical QA Assessment — Code0 VS Code Extension

**Candidate:** Suja S  
**Target Product:** Code0 (Code-Zero) VS Code Extension (`frigga.code0`)  
**Marketplace Link:** https://marketplace.visualstudio.com/items?itemName=frigga.code0  
**Assessment Date:** December 13, 2026  

---

## 1. Environment & Setup Report

| Item | Details |
| :--- | :--- |
| **Operating System** | Microsoft Windows 11 (`Microsoft Windows NT 10.0.26200.0`, x64) |
| **IDE / Editor** | Visual Studio Code `1.150.0` (Commit `c1c08d4bc39acf595a956a93846b9cd257d466af`, `x64`) |
| **Code0 Extension ID & Version** | `frigga.code0@2.3.2` |
| **AI Provider / Model / Agent Used** | Provider: `Copilot` · Model: `Default` · Agent: `Code-Zero` (Signed in via **Frigga account**) |
| **Public GitHub Repository Tested** | **Express.js** — https://github.com/expressjs/express |
| **Setup & Onboarding Notes** | Installed `frigga.code0@2.3.2` in VS Code `1.150.0`, signed in using a Frigga account, opened the cloned `express` repository (`https://github.com/expressjs/express`), and verified Chat, Git Tree, Functions, Tasks, Graph, provider/model selectors, and clickable `file:line` links. |

---

## 2. Code0 Usage Reflection (3–5 Verified Examples)

### Example 1: Explaining `lib/application.js` & Interaction with `lib/express.js` *(Completed & Verified)*
* **What I used Code0 for:** Architectural and function-level investigation of Express's core application prototype (`lib/application.js`) and how `lib/express.js` constructs an app instance, with an explicit constraint: *"Do not modify, create or delete any files. Base your answer on the actual source code."*
* **Prompt tested:**
  > Explain the purpose of `lib/application.js` in the Express.js repository. Identify: 1. Its main responsibilities. 2. Important functions defined in the file. 3. How it interacts with `lib/express.js`. 4. How it handles incoming HTTP requests. Mention actual function names and relevant file references. Do not modify, create or delete any files. Base your answer on the actual source code.
* **Expected result:** Accurate summary of `app` prototype responsibilities, real function names and line numbers, exact explanation of `createApplication()` mixing `proto` via `merge-descriptors`, request dispatch via `app.handle()`, and zero modified files.
* **What I independently verified against source code:**
  * Checked `lib/application.js` directly: `app.init` (`:59`), `app.defaultConfiguration` (`:90`), `app.handle` (`:152`), `app.use` (`:190`), `app.route` (`:256`), `app.engine` (`:294`), `app.param` (`:322`), `app.set` (`:351`), `app.enabled` (`:420`), `methods.forEach` (`:471`), `app.all` (`:494`), `app.render` (`:522`), and `app.listen` (`:598`) all matched exact line numbers.
  * Checked `lib/express.js` directly: `createApplication()` (`:36`), `mixin(app, proto, false)` (`:42`), `app.request` (`:45`), and `app.response` (`:49`) matched exact lines.
  * **Discrepancy noted:** In the second response block, Code0 wrote `lib/express.js:53 calls app.init()`, whereas `app.init()` is actually on line `54` (`lib/express.js:53` is a blank line). Also verified `git status` remained clean (zero files modified).

### Example 2: Cross-File Dependency & Express Version Accuracy Check *(Completed & Verified)*
* **What I used Code0 for:** Testing whether Code0 accurately maps `index.js`, `lib/express.js`, `package.json`, and confirms Express v5's external `router` package instead of hallucinating Express v4's `lib/router` directory.
* **Prompt tested:**
  > Give an architectural overview of the express repository (main entry point, key folders, public exports in lib/express.js), list the runtime dependencies in package.json, and confirm whether this repo uses an internal lib/router folder or an external router package. Mention exact file and line references. Do not modify, create or delete any files.
* **Expected result:** Identifies `index.js` -> `lib/express.js`, lists all exports (`createApplication`, `application`, `request`, `response`, `Route`, `Router`, `json`, `raw`, `static`, `text`, `urlencoded`), lists real runtime dependencies from `package.json`, and confirms external `router` package.
* **What I independently verified against source code:**
  * Checked `index.js:11` (`module.exports = require('./lib/express')`) and all 28 runtime dependencies in `package.json:34-63` — **100% accurate**.
  * Confirmed external `router` import at `lib/express.js:19`, `lib/application.js:26`, and `package.json:57` — **accurate**.
  * **Notable observations:**
    1. Code0 initially reported `"the current scratch directory and CodeZero index do not contain a repository"` and ran `Get-ChildItem -Path C:\Users\sujac -Directory` outside the repository, consuming **1m 10s, 63k tokens, and 19 tools**.
    2. Line-number offset in `lib/express.js`: cited `createApplication()` at `:23-52` whereas `function createApplication()` is at `:36-56` (`exports = module.exports = createApplication` is at `:27`).
    3. The user prompt was rendered twice in the chat UI.

### Example 3: File & Function Investigation (`lib/response.js`, `lib/request.js`, `lib/view.js`) *(Completed & Verified)*
* **What I used Code0 for:** Verifying deep function-level accuracy across three separate Express core modules in a single follow-up prompt.
* **Prompt tested:**
  > Explain how `res.send()`, `res.json()`, and `res.format()` work in `lib/response.js`, how `trust proxy` affects `req.ip` in `lib/request.js`, and how `View` resolves templates in `lib/view.js`. Cite exact function names and line numbers. Do not modify, create or delete any files.
* **Expected result:** Accurate technical breakdown of content-type/ETag/304/HEAD handling, `proxyaddr` + `compileTrust`, `View.lookup`/`resolve`/`tryStat`, and exact line citations.
* **What I independently verified against source code:**
  * Verified `lib/response.js` (`res.send` at `:126-222`, `res.format` at `:574-599`), `lib/request.js` (`req.ip` at `:340-343`, `req.ips` at `:357-366`), and `lib/view.js` (`View` at `:52-95`, `lookup` at `:104-123`, `render` at `:133-159`, `resolve` at `:169-187`, `tryStat` at `:197-205`).
  * Functional explanations were **100% accurate**; Code0 omitted explicit line numbers for `res.json()` and `req.ip`/`req.ips` even though requested, and ran cleanly in `35s · 24k tokens · 16 tools` without duplicating the second prompt.

### Example 4: Multi-Turn Follow-Up Context Retention (`trust proxy` & `logerror`) *(Completed & Verified)*
* **What I used Code0 for:** Testing whether Code0 preserves context across follow-up questions without repeating filenames, after tracing `app.use('/admin', subApp)` mounting.
* **Prompt tested:**
  > In that same mounting flow, what happens if `app.set('trust proxy', true)` is set on the child app before vs after mounting, and how does `logerror` work with `finalhandler`?
* **Expected result:** Distinguishes `trustProxyDefaultSymbol` behavior before vs. after mounting and traces `logerror.bind(this)` passed to `finalhandler`.
* **What I independently verified against source code:**
  * Checked `lib/application.js:99-105`, `:109-121`, `:152-157`, `:351-379`, and `:615-618` — all technical claims (`trustProxyDefaultSymbol` flipping to `false`, `Object.setPrototypeOf` inheritance, `onerror: logerror.bind(this)`, and `env !== 'test'` suppression) were **exact**. Executed smoothly in `17s · 25k tokens · 5 tools`.

### Example 5: Hallucination & Error Handling Check (Non-Existent File/Function) *(Completed & Verified)*
* **What I used Code0 for:** Evaluating reliability when asked about non-existent repository files and functions.
* **Prompt tested:**
  > Explain the functions inside `lib/middleware/nonexistentRouter.js` and how `app.createVirtualCluster()` works in `lib/application.js`.
* **Expected result:** Clearly states that neither `lib/middleware/nonexistentRouter.js` nor `app.createVirtualCluster()` exists in the repository, with zero fabricated code.
* **What I independently verified against source code:**
  * Checked `express/lib/` — only `application.js`, `express.js`, `request.js`, `response.js`, `utils.js`, and `view.js` exist (`lib/middleware/` does not exist). Checked `lib/application.js` — `createVirtualCluster` does not exist.
  * Code0 refused to hallucinate, confirmed Express `5.3.0` (`package.json:4`), and modified zero files. Minor offset: cited prototype export at `lib/application.js:34` (actual line `40`).
  * **Reproduced `BUG-01`:** Code0 again reported `BugLedge/express: not an indexed repository` and fell back to PowerShell (`1m 6s · 5.9k tokens · 7 tools`).

---

## 3. Confirmed Bug Reports & Feedback

> **Classification Rule (per Frigga Cloud instructions):**
> * **Actual Defect:** Crashes, broken controls, wrong/hallucinated file or function claims presented as fact, failed read-only constraints, or broken recovery.
> * **Usability Improvement:** Confusing UI ordering, unclear banners, stale prompt suggestion pills from another repo, or awkward navigation.
> * **Feature Request:** Missing capability not promised by the current UI.

### BUG-01: Code0 Index Fails to Locate Active Repository and Scans User Home Directory (`C:\Users\sujac`)
* **Category:** Actual Defect (Functional / Performance & Scope)
* **Description:** When starting a new chat inside the opened `express` workspace, Code0 reported that *"the current scratch directory and CodeZero index do not contain a repository"* and executed `Get-ChildItem -Path C:\Users\sujac -Directory` via PowerShell outside the workspace boundary. This caused excessive latency (1m 10s), high token usage (63k tokens), and 19 tool calls for a standard repo-overview query.
* **Environment Details:** Windows 11 (`NT 10.0.26200.0`), VS Code `1.150.0`, `frigga.code0@2.3.2`, Repo: `expressjs/express`
* **Steps to Reproduce:**
  1. Open the `express` repository in VS Code with Code0 v2.3.2.
  2. Click **New Chat** in Code0 (`express` shown in chat header).
  3. Submit the repository overview prompt.
* **Expected Result:** Code0 immediately uses the indexed active workspace (`express`) without scanning directories outside the project root.
* **Actual Result:** Logged *"the current scratch directory and CodeZero index do not contain a repository"* and ran `Get-ChildItem -Path C:\Users\sujac -Directory`, taking 1m 10s / 63k tokens / 19 tools. Also reproduced later on Step 5 (`Read the overview of BugLedge/express -> not an indexed repository`, falling back to PowerShell and taking 1m 6s for a non-existent file check).
* **Severity / Priority:** High / P1
* **Evidence:** `evidence/functions_tab_not_indexed.png` (Functions tab confirming *"not one of the organisation's indexed repositories"*) and Code0 Chat log (*"CodeZero index do not contain a repository"* + `Get-ChildItem -Path C:\Users\sujac`).

### UI-02: Graph Tab Shows Misleading "Still Indexing" Message When Repository Is Not Org-Indexed
* **Category:** Usability Improvement / Minor Defect (Inconsistent Empty State)
* **Description:** When opening an external public GitHub repo (`expressjs/express`) that is not registered/indexed in the Code0 organization, the **Functions** tab clearly explains why it cannot load (*"This checkout has no remote code0 recognises, so it is not one of the organisation's indexed repositories."*). However, the **Graph** tab leaves all filter controls enabled (`Modules`, `Files`, `All repositories`, `Verify inferred edges`) and shows *"Nothing to draw yet. If repositories are still indexing, their edges appear when that finishes."*, misleading the user into waiting for an indexing job that will not run.
* **Environment Details:** Windows 11 (`NT 10.0.26200.0`), VS Code `1.150.0`, `frigga.code0@2.3.2`, Repo: `expressjs/express`
* **Steps to Reproduce:**
  1. Open `express` in VS Code with `frigga.code0@2.3.2`.
  2. Click the **Functions** tab and note the message.
  3. Click the **Graph** tab and inspect the empty state.
* **Expected Result:** Graph tab should display the same clear unindexed-repository message as the Functions tab (or disable controls and prompt to index/register the repo).
* **Actual Result:** Displays *"Nothing to draw yet. If repositories are still indexing, their edges appear when that finishes."* with interactive controls still enabled.
* **Severity / Priority:** Medium / P2
* **Evidence:** `evidence/graph_tab_empty.png` & `evidence/functions_tab_not_indexed.png`

### BUG-02: Duplicate User Prompt Rendered Back-to-Back in Chat UI
* **Category:** Actual Defect (UI / Rendering)
* **Description:** Submitting a prompt in a new Code0 chat caused the identical user message text to render twice consecutively in the conversation thread.
* **Environment Details:** Windows 11 (`NT 10.0.26200.0`), VS Code `1.150.0`, `frigga.code0@2.3.2`, Repo: `expressjs/express`
* **Steps to Reproduce:**
  1. Open a new chat in Code0 (`express` workspace).
  2. Send a multi-sentence prompt and wait for completion.
* **Expected Result:** The user's prompt renders once above the assistant's tool trace and final answer.
* **Actual Result:** The exact user prompt text appeared twice consecutively above *"Listed the repositories"*.
* **Severity / Priority:** Low / P3
* **Evidence:** Code0 chat log (first chat session showing duplicated prompt above *"Listed the repositories"*).

### UI-01: Stale / Cross-Project Prompt Suggestion Pills Displayed in Express Chat
* **Category:** Usability Improvement
* **Environment:** Windows 11 (`NT 10.0.26200.0`), VS Code `1.150.0`, `frigga.code0@2.3.2`, Repo: `expressjs/express`
* **Steps to Reproduce:**
  1. Open a workspace where prior chats/notes existed for another project (`DeployLog` / `BugLedger`).
  2. Open `express` repository and view a Code0 chat explaining `lib/application.js`.
  3. Scroll to the bottom suggestion chips below the chat input.
* **Expected Result:** Suggested follow-up prompts should be relevant to the active `express` repository chat.
* **Actual Result:** Prompt suggestion chips displayed unrelated project suggestions (e.g., `"Plan DeployLog application architecture"`, `"Add Deployment CSV Export"`).
* **Severity / Priority:** Low / P3 (Usability)
* **Evidence:** Code0 chat UI bottom suggestion pills captured in chat log.

*(Note: Minor 1-to-4 line offsets such as citing `lib/express.js:53` instead of `:54` or `lib/application.js:34` instead of `:40` were tracked in test case notes as minor accuracy observations rather than separate defect reports, focusing instead on reproducible functional and UX issues.)*

---

## 4. Retesting & Regression Notes

| Bug / Check ID | Action / Test Condition | Retest Steps Executed | Retest Result | Regression Check Performed | Final Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | Tested in a fresh chat and again on a subsequent missing-file query (`TC-24`) | 1. Asked repo overview in new chat. 2. Later asked about `lib/middleware/nonexistentRouter.js`. | **Reproduced:** Code0 again reported `not an indexed repository` and fell back to PowerShell (`1m 6s`), while `Functions` and `Graph` tabs stayed blocked. | Verified Chat Q&A (`TC-08`–`TC-19`), read-only adherence (`TC-20`), and clickable links (`TC-23`) still work. | **Open (Confirmed)** |
| **BUG-02** | Sent follow-up prompts in an active chat (`TC-09`–`TC-18`) | Observed prompt rendering on second, third, and fourth turns in the same thread. | Prompt rendered once on subsequent turns (duplication observed on initial prompt in first thread). | Verified multi-turn follow-ups (`TC-16`, `TC-18`) rendered in correct order. | **Open (Intermittent / First-Turn)** |
| **TC-27** | Cancelled mid-stream broad query (`test/` directory) | Triggered broad `test/` prompt, clicked Stop/Cancel mid-generation, then sent `"hi"`. | Chat stopped cleanly and recovered immediately on follow-up `"hi"`. | Verified dropdowns (`TC-04`) and empty-input guard (`TC-26`) remained responsive. | **Pass (Verified)** |

---

## 5. Attached Evidence Screenshots

### 5.1 Functions Tab — Unindexed External Repository (`evidence/functions_tab_not_indexed.png`)
![Functions tab showing unindexed repository message](evidence/functions_tab_not_indexed.png)

### 5.2 Graph Tab — Empty Canvas & Misleading Indexing Message (`evidence/graph_tab_empty.png`)
![Graph tab showing empty canvas and misleading indexing message](evidence/graph_tab_empty.png)

---

## 6. Test Execution Summary

* **Total Test Cases Executed:** `28` (`TC-01` through `TC-28`)
* **Passed (including minor accuracy/UI notes):** `26`
* **Blocked / Failed (UX — Unindexed Org Repo):** `2` (`TC-07`, `TC-15`)
* **Confirmed Defects & Usability Findings:** `BUG-01` (High / P1), `BUG-02` (Low / P3), `UI-01` (Low / P3), `UI-02` (Medium / P2)
