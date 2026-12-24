/* INS3064 Interactive Playground Engine
 * Supports:
 *   1. "sql"    -> Browser runtime (SQLite WASM in isolated Web Worker)
 *   2. "php"    -> Browser runtime (PHP WASM in isolated Web Worker) + Local PHP Kit fallback
 *   3. "web"    -> Browser runtime (Isolated <iframe sandbox="allow-scripts"> HTML/CSS/JS/jQuery)
 *   4. "sim"    -> Interactive Simulation (HTTP/PDO/Session/CSRF/RBAC) + Local PHP & MySQL Kit
 */
(function () {
  "use strict";

  var PROFILE_KEY = "ins3064.profile.v2";

  function loadProfile() {
    try {
      var raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch (_e) {
      return {};
    }
  }

  function saveDraft(labId, code) {
    try {
      var p = loadProfile();
      p.schemaVersion = 2;
      p.labDrafts = p.labDrafts || {};
      p.labDrafts[labId] = { code: code, savedAt: new Date().toISOString() };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function loadDraft(labId) {
    var p = loadProfile();
    return p.labDrafts && p.labDrafts[labId] ? p.labDrafts[labId].code : null;
  }

  function recordLabAttempt(labId, passedAll) {
    try {
      var p = loadProfile();
      p.schemaVersion = 2;
      p.labStats = p.labStats || {};
      var st = p.labStats[labId] || { attempts: 0, failures: 0, passed: false };
      st.attempts += 1;
      if (passedAll) {
        st.passed = true;
        st.failures = 0;
      } else {
        st.failures += 1;
      }
      p.labStats[labId] = st;
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      return st;
    } catch (_e) {
      return { attempts: 1, failures: passedAll ? 0 : 1, passed: passedAll };
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSqlTable(columns, rows) {
    if (!columns.length) return '<p class="lab-muted">Query executed with no result rows.</p>';
    var html = '<div class="table-wrap"><table class="lab-table"><thead><tr>';
    columns.forEach(function (c) { html += "<th>" + esc(c) + "</th>"; });
    html += "</tr></thead><tbody>";
    if (!rows.length) {
      html += '<tr><td colspan="' + columns.length + '" class="lab-muted">(0 rows)</td></tr>';
    } else {
      rows.forEach(function (r) {
        html += "<tr>";
        r.forEach(function (cell) {
          html += "<td>" + (cell === null ? '<span class="null-badge">NULL</span>' : esc(cell)) + "</td>";
        });
        html += "</tr>";
      });
    }
    html += "</tbody></table></div>";
    return html;
  }

  function renderTestList(tests) {
    if (!tests || !tests.length) return "";
    var passedCount = tests.filter(function (t) { return t.passed; }).length;
    var html = '<div class="lab-tests-summary ' + (passedCount === tests.length ? "is-pass" : "is-fail") + '">' +
      "<strong>Tests: " + passedCount + " / " + tests.length + " passing</strong></div><ul class=\"lab-test-list\">";
    tests.forEach(function (t) {
      html += '<li class="lab-test-item ' + (t.passed ? "is-pass" : "is-fail") + '">' +
        '<div class="lab-test-head"><span class="lab-test-badge">' + (t.passed ? "PASS" : "FAIL") + "</span>" +
        "<strong>" + esc(t.name) + "</strong></div>";
      if (!t.passed) {
        html += '<div class="lab-diff">' +
          "<p><strong>First divergence:</strong> " + esc(t.diff || "Output did not match expected result.") + "</p>" +
          '<div class="lab-compare"><div><span>Expected</span><pre>' + esc(typeof t.expected === "string" ? t.expected : JSON.stringify(t.expected, null, 2)) + "</pre></div>" +
          '<div><span>Actual</span><pre>' + esc(typeof t.actual === "string" ? t.actual : JSON.stringify(t.actual, null, 2)) + "</pre></div></div></div>";
      }
      html += "</li>";
    });
    html += "</ul>";
    return html;
  }

  function initLab(rootEl) {
    var dataUrl = rootEl.getAttribute("data-lab-src");
    var assetBase = rootEl.getAttribute("data-asset-base") || "../assets";
    var dataBase = rootEl.getAttribute("data-data-base") || "../data";
    if (!dataUrl) return;

    // Show Return-to-Slide link if navigated from a deck (supports both %23slide-N and #slide-N)
    var params = new URLSearchParams(window.location.search);
    var fromSlide = params.get("fromSlide") || "";
    if (fromSlide && !fromSlide.includes("#") && /^#slide-\d+$/.test(window.location.hash)) {
      fromSlide = fromSlide + window.location.hash;
    }
    if (fromSlide && /^slides\/[a-z0-9-]+\.html#slide-\d+$/.test(fromSlide)) {
      var backBar = document.createElement("div");
      backBar.className = "slide-return-bar";
      backBar.innerHTML = '<a class="button-link primary" href="../' + esc(fromSlide) + '">← Return to exact slide</a><span>Opened from lecture deck — your lab draft stays saved automatically.</span>';
      rootEl.parentNode.insertBefore(backBar, rootEl);
    }

    Promise.all([
      fetch(dataUrl).then(function (r) { return r.json(); }),
      fetch(dataBase + "/topics.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(dataBase + "/matrix.json").then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (results) {
      var lab = results[0];
      var topicsData = results[1];
      var matrixData = results[2];
      mountLab(rootEl, lab, topicsData, matrixData, assetBase);
    }).catch(function (err) {
      rootEl.innerHTML = '<div class="notice"><p>Could not load lab configuration (' + esc(err.message) + '). Serve the site over HTTP or open the local starter kit.</p></div>';
    });
  }

  function mountLab(rootEl, lab, topicsData, matrixData, assetBase) {
    var runtimeBadge = {
      sql: "Browser runtime · SQLite WASM (Isolated Worker)",
      php: "Browser runtime · PHP WASM (Lazy Worker) + Local PHP Kit",
      web: "Browser runtime · Sandboxed Iframe (HTML/CSS/JS)",
      sim: "Interactive Simulation + Local PHP & MySQL Kit"
    }[lab.runtime] || "Interactive Lab";

    var saved = loadDraft(lab.id);
    var initialCode = saved !== null ? saved : lab.starterCode;
    var hintIndex = 0;
    var activeWorker = null;
    var timeoutId = null;

    var profile = loadProfile();
    var selectedTopicId = profile.topicId || "06";

    function renderTopicTransfer(tid) {
      var tList = topicsData && topicsData.topics ? topicsData.topics : [];
      var topic = tList.find(function (x) { return x.id === tid; }) || tList[5] || null;
      var mEntry = matrixData && matrixData[tid] && matrixData[tid][lab.sessionId] ? matrixData[tid][lab.sessionId] : null;
      if (!topic || !mEntry) {
        return "<p>" + esc(lab.transferPrompt || "Adapt this lab pattern to your selected project topic.") + "</p>";
      }
      return '<div class="transfer-card">' +
        '<div class="transfer-head"><strong>Topic ' + esc(topic.id) + " · " + esc(topic.title) + "</strong>" +
        '<span class="chip">' + esc(lab.sessionId) + " transfer</span></div>" +
        "<p><strong>Your project task:</strong> " + esc(mEntry.goal) + "</p>" +
        "<ul><li><strong>Domain input:</strong> " + esc(mEntry.input) + "</li>" +
        "<li><strong>Expected output:</strong> " + esc(mEntry.output) + "</li>" +
        "<li><strong>Evidence to save:</strong> " + esc(mEntry.evidence) + "</li></ul>" +
        '<p class="lab-muted"><em>Note: This guides your project adaptation without giving away graded homework solutions.</em></p></div>';
    }

    var dialectNotice = lab.dialectNote
      ? '<div class="lab-dialect-note"><strong>Dialect &amp; Environment Note:</strong> ' + esc(lab.dialectNote) + "</div>"
      : "";

    var simControls = "";
    if (lab.runtime === "sim" && Array.isArray(lab.simScenarios)) {
      simControls = '<div class="sim-controls"><label><strong>Interactive Scenario:</strong> <select data-sim-select>' +
        lab.simScenarios.map(function (s, idx) {
          return '<option value="' + idx + '">' + esc(s.label) + "</option>";
        }).join("") +
        "</select></label></div>";
    }

    var topicOptions = (topicsData && topicsData.topics ? topicsData.topics : []).map(function (t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === selectedTopicId ? " selected" : "") + ">Topic " + esc(t.id) + " · " + esc(t.shortTitle) + "</option>";
    }).join("");

    rootEl.innerHTML =
      '<div class="lab-shell">' +
        '<div class="lab-header">' +
          '<div><span class="chip lab-runtime-chip">' + esc(runtimeBadge) + "</span>" +
          "<h2>" + esc(lab.title) + "</h2><p>" + esc(lab.prompt) + "</p></div>" +
          '<div class="lab-meta-actions">' +
            '<a class="button-link" href="../downloads/ins3064-local-kit.zip" download>Download Local PHP+MySQL Kit (.zip)</a>' +
          "</div>" +
        "</div>" +
        dialectNotice +
        '<div class="lab-predict-box">' +
          '<label for="lab-predict-' + esc(lab.id) + '"><strong>1. Predict before running:</strong> ' + esc(lab.predictQuestion) + "</label>" +
          '<input id="lab-predict-' + esc(lab.id) + '" type="text" data-lab-predict placeholder="Write your prediction here before clicking Run…">' +
        "</div>" +
        simControls +
        '<div class="lab-mobile-tabs" role="tablist">' +
          '<button type="button" class="is-active" data-lab-tab="editor">Editor</button>' +
          '<button type="button" data-lab-tab="output">Output &amp; Tests</button>' +
        "</div>" +
        '<div class="lab-workspace">' +
          '<div class="lab-pane is-editor is-active" data-lab-pane="editor">' +
            '<div class="lab-toolbar">' +
              '<button type="button" class="button-link primary" data-lab-run>▶ Run &amp; Test</button>' +
              '<button type="button" class="button-link" data-lab-stop hidden>■ Stop</button>' +
              '<button type="button" class="button-link" data-lab-save>Save draft</button>' +
              '<button type="button" class="button-link" data-lab-reset>Reset starter</button>' +
              '<button type="button" class="button-link" data-lab-download>Download file</button>' +
            "</div>" +
            '<label class="visually-hidden" for="lab-code-' + esc(lab.id) + '">Code editor</label>' +
            '<textarea id="lab-code-' + esc(lab.id) + '" class="lab-editor" spellcheck="false" data-lab-editor>' + esc(initialCode) + "</textarea>" +
            '<div class="lab-status-bar"><span data-lab-status>' + (saved !== null ? "Restored saved draft." : "Starter loaded. Press Ctrl+Enter to run.") + "</span></div>" +
          "</div>" +
          '<div class="lab-pane is-output" data-lab-pane="output">' +
            '<div class="lab-output-head"><strong>Output &amp; Automated Checks</strong><span data-lab-timer></span></div>' +
            '<div class="lab-output-body" data-lab-output><p class="lab-muted">Click <strong>Run &amp; Test</strong> to execute your code and compare Expected vs Actual.</p></div>' +
            '<div class="lab-remediation" data-lab-remediation hidden></div>' +
          "</div>" +
        "</div>" +
        '<div class="lab-assist-grid">' +
          '<section class="lab-assist-card">' +
            '<h3>Tiered Hints</h3>' +
            '<div data-lab-hints><p class="lab-muted">Need a nudge? Reveal one hint at a time.</p></div>' +
            '<button type="button" class="button-link" data-lab-next-hint>Show Hint 1 of ' + (lab.hints ? lab.hints.length : 0) + "</button>" +
          "</section>" +
          '<section class="lab-assist-card">' +
            '<h3>Step-by-Step Explain</h3>' +
            '<details><summary>Reveal trace &amp; mental model</summary><div class="lab-explain-body">' + (lab.explainHtml || "<p>" + esc(lab.explain || "") + "</p>") + "</div></details>" +
          "</section>" +
          '<section class="lab-assist-card is-wide">' +
            '<div class="transfer-toolbar"><h3>Apply to My Project</h3>' +
              (topicOptions ? '<label><span class="visually-hidden">Preview topic</span><select data-transfer-topic>' + topicOptions + "</select></label>" : "") +
            "</div>" +
            '<div data-transfer-body>' + renderTopicTransfer(selectedTopicId) + "</div>" +
          "</section>" +
        "</div>" +
      "</div>";

    var editor = rootEl.querySelector("[data-lab-editor]");
    var cmEditor = null;
    if (window.CodeMirror && editor) {
      var cmMode = {
        sql: "text/x-sql",
        php: "application/x-httpd-php",
        sim: "application/x-httpd-php",
        web: "htmlmixed"
      }[lab.runtime] || "text/plain";
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      cmEditor = window.CodeMirror.fromTextArea(editor, {
        mode: cmMode,
        theme: isDark ? "dracula" : "default",
        lineNumbers: true,
        indentUnit: 2,
        tabSize: 2,
        lineWrapping: true,
        extraKeys: {
          "Ctrl-Enter": function () { runCode(); },
          "Cmd-Enter": function () { runCode(); }
        }
      });
      // Sync CodeMirror theme when user clicks Dark/Light toggle
      var themeObs = new MutationObserver(function () {
        var darkNow = document.documentElement.getAttribute("data-theme") === "dark";
        cmEditor.setOption("theme", darkNow ? "dracula" : "default");
      });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
    function getCode() { return cmEditor ? cmEditor.getValue() : editor.value; }
    function setCode(val) {
      if (cmEditor) cmEditor.setValue(val);
      editor.value = val;
    }
    var runBtn = rootEl.querySelector("[data-lab-run]");
    var stopBtn = rootEl.querySelector("[data-lab-stop]");
    var saveBtn = rootEl.querySelector("[data-lab-save]");
    var resetBtn = rootEl.querySelector("[data-lab-reset]");
    var dlBtn = rootEl.querySelector("[data-lab-download]");
    var statusEl = rootEl.querySelector("[data-lab-status]");
    var outputEl = rootEl.querySelector("[data-lab-output]");
    var timerEl = rootEl.querySelector("[data-lab-timer]");
    var remEl = rootEl.querySelector("[data-lab-remediation]");
    var hintsBox = rootEl.querySelector("[data-lab-hints]");
    var nextHintBtn = rootEl.querySelector("[data-lab-next-hint]");
    var predictInput = rootEl.querySelector("[data-lab-predict]");
    var simSelect = rootEl.querySelector("[data-sim-select]");
    var transferSelect = rootEl.querySelector("[data-transfer-topic]");
    var transferBody = rootEl.querySelector("[data-transfer-body]");

    // Mobile tab switcher
    rootEl.querySelectorAll("[data-lab-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-lab-tab");
        rootEl.querySelectorAll("[data-lab-tab]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        rootEl.querySelectorAll("[data-lab-pane]").forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-lab-pane") === target); });
      });
    });

    if (transferSelect) {
      transferSelect.addEventListener("change", function () {
        transferBody.innerHTML = renderTopicTransfer(transferSelect.value);
      });
    }

    if (nextHintBtn && lab.hints && lab.hints.length) {
      nextHintBtn.addEventListener("click", function () {
        if (hintIndex >= lab.hints.length) return;
        if (hintIndex === 0) hintsBox.innerHTML = "";
        var p = document.createElement("p");
        p.className = "lab-hint-item";
        p.innerHTML = "<strong>Hint " + (hintIndex + 1) + ":</strong> " + esc(lab.hints[hintIndex]);
        hintsBox.appendChild(p);
        hintIndex += 1;
        if (hintIndex >= lab.hints.length) {
          nextHintBtn.disabled = true;
          nextHintBtn.textContent = "All hints revealed";
        } else {
          nextHintBtn.textContent = "Show Hint " + (hintIndex + 1) + " of " + lab.hints.length;
        }
      });
    } else if (nextHintBtn) {
      nextHintBtn.hidden = true;
    }

    saveBtn.addEventListener("click", function () {
      var ok = saveDraft(lab.id, getCode());
      statusEl.textContent = ok ? "Draft saved locally in your browser." : "Storage unavailable; use Download file to keep your code.";
    });

    resetBtn.addEventListener("click", function () {
      if (getCode() !== lab.starterCode && !window.confirm("Reset editor to starter code? Your current edits will be replaced.")) return;
      setCode(lab.starterCode);
      saveDraft(lab.id, getCode());
      statusEl.textContent = "Reset to starter code.";
    });

    dlBtn.addEventListener("click", function () {
      var blob = new Blob([getCode()], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = lab.filename || (lab.id + ".txt");
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    function cleanupWorker() {
      if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
      if (activeWorker) { activeWorker.terminate(); activeWorker = null; }
      stopBtn.hidden = true;
      runBtn.disabled = false;
    }

    stopBtn.addEventListener("click", function () {
      cleanupWorker();
      statusEl.textContent = "Execution stopped by user.";
      outputEl.innerHTML = '<div class="notice"><p>Execution stopped. Check for infinite loops or heavy cross-joins and try again.</p></div>';
    });

    function showRemediationIfNeeded(passedAll) {
      var st = recordLabAttempt(lab.id, passedAll);
      if (!passedAll && st.failures >= 2 && lab.remediation) {
        remEl.hidden = false;
        remEl.innerHTML = '<div class="remediation-box"><strong>Stuck twice on the same concept?</strong> ' +
          esc(lab.remediation.message) + ' <a href="' + esc(lab.remediation.href) + '">' + esc(lab.remediation.linkText) + " →</a> " +
          '<button type="button" class="button-link" data-dismiss-rem>Dismiss</button></div>';
        var dBtn = remEl.querySelector("[data-dismiss-rem]");
        if (dBtn) dBtn.addEventListener("click", function () { remEl.hidden = true; });
      } else if (passedAll) {
        remEl.hidden = true;
      }
    }

    function runCode() {
      var code = getCode();
      saveDraft(lab.id, code);
      var started = performance.now();
      var prediction = predictInput ? predictInput.value.trim() : "";
      var predBanner = prediction
        ? '<div class="lab-pred-echo"><strong>Your prediction:</strong> ' + esc(prediction) + "</div>"
        : "";

      if (lab.runtime === "sql") {
        cleanupWorker();
        runBtn.disabled = true;
        stopBtn.hidden = false;
        statusEl.textContent = "Running SQL in isolated SQLite WASM worker…";
        activeWorker = new Worker(assetBase + "/sql-worker.js");
        timeoutId = setTimeout(function () {
          cleanupWorker();
          outputEl.innerHTML = predBanner + '<div class="notice"><p><strong>Timeout (4s):</strong> Query terminated automatically to protect your browser.</p></div>';
        }, 4000);
        activeWorker.onmessage = function (ev) {
          var res = ev.data || {};
          var ms = Math.round(performance.now() - started);
          cleanupWorker();
          timerEl.textContent = ms + " ms";
          if (!res.ok) {
            outputEl.innerHTML = predBanner + '<div class="lab-error"><strong>SQL Error:</strong> ' + esc(res.error) + "</div>";
            statusEl.textContent = "Execution failed — inspect the SQL error.";
            showRemediationIfNeeded(false);
            return;
          }
          var allPass = res.tests.length > 0 && res.tests.every(function (t) { return t.passed; });
          outputEl.innerHTML = predBanner +
            "<h4>Query Output</h4>" + renderSqlTable(res.columns, res.rows) +
            (res.truncated ? '<p class="lab-muted">Output capped at 200 rows.</p>' : "") +
            "<h4>Automated Tests</h4>" + renderTestList(res.tests);
          statusEl.textContent = allPass ? "All tests passed!" : "Executed — review failing test expectations.";
          showRemediationIfNeeded(allPass);
        };
        activeWorker.postMessage({ setupSql: lab.setupSql, code: code, tests: lab.tests || [] });
        return;
      }

      if (lab.runtime === "php") {
        cleanupWorker();
        runBtn.disabled = true;
        stopBtn.hidden = false;
        statusEl.textContent = "Running PHP in isolated WebAssembly worker…";
        activeWorker = new Worker(assetBase + "/php-worker.js?v=20261224", { type: "module" });
        timeoutId = setTimeout(function () {
          cleanupWorker();
          outputEl.innerHTML = predBanner + '<div class="notice"><p><strong>Timeout (60s):</strong> PHP 8.3 WebAssembly boot/run timed out — the first run downloads the runtime, so a slow connection can exceed this. For offline use, click <strong>Download file</strong> and run <code>php ' + esc(lab.filename || "lab.php") + "</code> locally.</p></div>";
        }, 60000);
        activeWorker.onmessage = function (ev) {
          var res = ev.data || {};
          var ms = Math.round(performance.now() - started);
          cleanupWorker();
          timerEl.textContent = ms + " ms";
          if (!res.ok) {
            outputEl.innerHTML = predBanner + '<div class="notice"><p>' + esc(res.error) + "</p><p><strong>Local run command:</strong> <code>php " + esc(lab.filename || "lab.php") + "</code></p></div>";
            statusEl.textContent = "Browser PHP WASM unavailable — use local PHP fallback.";
            return;
          }
          var allPass = res.tests.length > 0 && res.tests.every(function (t) { return t.passed; });
          outputEl.innerHTML = predBanner +
            '<h4>PHP Output</h4><pre class="lab-pre">' + esc(res.output || "(empty output)") + "</pre>" +
            (res.stderr ? '<div class="lab-error"><strong>Stderr:</strong> ' + esc(res.stderr) + "</div>" : "") +
            "<h4>Automated Tests</h4>" + renderTestList(res.tests);
          statusEl.textContent = allPass ? "All PHP tests passed!" : "Executed — check Expected vs Actual.";
          showRemediationIfNeeded(allPass);
        };
        activeWorker.postMessage({ code: code, tests: lab.tests || [] });
        return;
      }

      if (lab.runtime === "web") {
        statusEl.textContent = "Rendering inside isolated sandboxed iframe…";
        var iframe = document.createElement("iframe");
        iframe.setAttribute("sandbox", "allow-scripts");
        iframe.className = "lab-sandbox-frame";
        iframe.title = "Isolated student preview";
        var testHarness = lab.webTestScript || "window.parent.postMessage({type:'ins3064-web-test',tests:[]},'*');";
        var docHtml = code + "\n<script>\ntry{\n" + testHarness + "\n}catch(e){window.parent.postMessage({type:'ins3064-web-test',error:String(e),tests:[]},'*');}\n<\/script>";
        outputEl.innerHTML = predBanner + "<h4>Live Sandboxed Preview</h4>";
        outputEl.appendChild(iframe);
        var testBox = document.createElement("div");
        testBox.innerHTML = '<p class="lab-muted">Running DOM &amp; interaction checks…</p>';
        outputEl.appendChild(testBox);
        var onMsg = function (ev) {
          if (ev.source !== iframe.contentWindow || !ev.data || ev.data.type !== "ins3064-web-test") return;
          window.removeEventListener("message", onMsg);
          timerEl.textContent = Math.round(performance.now() - started) + " ms";
          if (ev.data.error) {
            testBox.innerHTML = '<div class="lab-error"><strong>Runtime Error:</strong> ' + esc(ev.data.error) + "</div>";
            showRemediationIfNeeded(false);
            return;
          }
          var tests = ev.data.tests || [];
          var allPass = tests.length > 0 && tests.every(function (t) { return t.passed; });
          testBox.innerHTML = "<h4>Automated Checks</h4>" + renderTestList(tests);
          statusEl.textContent = allPass ? "All interactive checks passed!" : "Rendered — review failing checks.";
          showRemediationIfNeeded(allPass);
        };
        window.addEventListener("message", onMsg);
        iframe.srcdoc = docHtml;
        return;
      }

      if (lab.runtime === "sim") {
        var idx = simSelect ? Number(simSelect.value) : 0;
        var scenario = (lab.simScenarios && lab.simScenarios[idx]) || { label: "Default", checks: [] };
        var tests = (scenario.checks || []).map(function (c, i) {
          var re = new RegExp(c.pattern, c.flags || "i");
          var hasMatch = re.test(code);
          var passed = c.mustNotMatch ? !hasMatch : hasMatch;
          return {
            id: "SIM" + (i + 1),
            name: c.name,
            passed: passed,
            expected: c.expectedDesc,
            actual: passed ? c.passActual : c.failActual,
            diff: passed ? "" : c.failHint
          };
        });
        var allPass = tests.length > 0 && tests.every(function (t) { return t.passed; });
        timerEl.textContent = Math.round(performance.now() - started) + " ms";
        outputEl.innerHTML = predBanner +
          '<div class="sim-trace-box"><span class="chip">Simulation Trace</span><h4>' + esc(scenario.label) + "</h4>" +
          "<p>" + esc(allPass ? scenario.passTrace : scenario.failTrace) + "</p>" +
          '<p class="lab-muted"><strong>Real Server Execution:</strong> To execute against real PHP + MySQL/MariaDB, download the Local Starter Kit and run <code>' + esc(lab.localCommand || "docker compose up -d && php tests/run_tests.php") + "</code>.</p></div>" +
          "<h4>Server Policy &amp; Code Checks</h4>" + renderTestList(tests);
        statusEl.textContent = allPass ? "Simulation checks passed — verify in Local PHP+MySQL Kit!" : "Simulation detected a vulnerability or logic gap.";
        showRemediationIfNeeded(allPass);
      }
    }

    runBtn.addEventListener("click", runCode);
    editor.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
        ev.preventDefault();
        runCode();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-lab-src]").forEach(initLab);
  });
})();
