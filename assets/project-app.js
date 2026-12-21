/* INS3064 Personalization, Onboarding, My Project, Ebook Tools, Slide Modes & Homework Manifest Generator */
(function () {
  "use strict";

  var PROFILE_KEY = "ins3064.profile.v2";
  var LEGACY_LEARNING_KEY = "ins3064.learning.v1";

  function defaultProfile() {
    return {
      schemaVersion: 2,
      onboarded: false,
      skillLevel: "beginner", // beginner | intermediate | advanced
      goal: "Complete INS3064 project with clean 3NF database and working PHP/MySQL CRUD",
      weeklyHours: 9,
      teamSize: 3,
      teamId: "T01",
      memberSlot: "A", // A | B | C
      topicId: "06",
      customTopicTitle: "",
      registrationStatus: "Saved locally (not yet instructor-confirmed)",
      repoUrl: "",
      ownedTables: ["users", "resource_categories", "resources"],
      completedSessions: [],
      lastPath: "",
      fontSize: 100,
      bookmarks: [],
      notes: {},
      labDrafts: {},
      labStats: {},
      hwStatus: {}, // { HW01: { status: "Draft"|"Ready"|"Pushed (self-reported)", sha: "", videoUrl: "", tag: "" } }
      topicHistory: []
    };
  }

  function loadProfile() {
    var base = defaultProfile();
    try {
      var raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (raw && typeof raw === "object" && raw.schemaVersion === 2) {
        Object.keys(base).forEach(function (k) {
          if (raw[k] !== undefined) base[k] = raw[k];
        });
      }
      // Migrate / sync legacy ins3064.learning.v1
      var legacy = JSON.parse(localStorage.getItem(LEGACY_LEARNING_KEY) || "null");
      if (legacy && Array.isArray(legacy.completed)) {
        legacy.completed.forEach(function (n) {
          if (Number.isInteger(n) && n >= 1 && n <= 15 && base.completedSessions.indexOf(n) === -1) {
            base.completedSessions.push(n);
          }
        });
        if (!base.lastPath && typeof legacy.last === "string") base.lastPath = legacy.last;
      }
    } catch (_e) { /* storage blocked */ }
    return base;
  }

  function saveProfile(p) {
    p.schemaVersion = 2;
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      // Keep legacy ins3064.learning.v1 in sync for full backward compatibility
      localStorage.setItem(LEGACY_LEARNING_KEY, JSON.stringify({
        completed: p.completedSessions || [],
        last: p.lastPath || ""
      }));
      document.dispatchEvent(new CustomEvent("ins3064:profile-updated", { detail: p }));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function dataBase() {
    var el = document.querySelector("[data-root-prefix]");
    return (el ? el.getAttribute("data-root-prefix") : "./") + "data";
  }

  function rootPrefix() {
    var el = document.querySelector("[data-root-prefix]");
    return el ? el.getAttribute("data-root-prefix") : "./";
  }

  function loadCourseData() {
    var base = dataBase();
    return Promise.all([
      fetch(base + "/topics.json").then(function (r) { return r.json(); }),
      fetch(base + "/matrix.json").then(function (r) { return r.json(); }),
      fetch(base + "/config.json").then(function (r) { return r.json(); })
    ]).then(function (res) {
      return { topics: res[0].topics, groups: res[0].groups, matrix: res[1], config: res[2] };
    });
  }

  /* ---- 1. Dashboard Prioritized Next Action ---- */
  function initDashboardNextAction() {
    var box = document.querySelector("[data-priority-action]");
    if (!box) return;
    loadCourseData().then(function (data) {
      function render() {
        var p = loadProfile();
        var topic = data.topics.find(function (t) { return t.id === p.topicId; }) || data.topics[5];
        var nextNum = 1;
        for (var i = 1; i <= 15; i++) {
          if (p.completedSessions.indexOf(i) === -1) { nextNum = i; break; }
        }
        var sid = "S" + String(nextNum).padStart(2, "0");
        var hwId = nextNum === 8 ? null : "HW" + String(nextNum).padStart(2, "0");
        var mEntry = (data.matrix[topic.id] && data.matrix[topic.id][sid]) || { goal: "Complete the session lab and project milestone.", evidence: "Commit SHA + demo video" };
        var hwState = hwId && p.hwStatus[hwId] ? p.hwStatus[hwId].status : "Not started";
        var missingEvidence = hwId && (!p.hwStatus[hwId] || !p.hwStatus[hwId].sha)
          ? hwId + " commit SHA & OBS video link"
          : (nextNum === 8 ? "Midterm prototype & DB snapshot" : "Ready for instructor verification");
        var reason = p.completedSessions.length === 0
          ? "Recommended first step: trace one real PHP request, pick your Final Project topic, and initialize your Git repository."
          : "You completed " + p.completedSessions.length + "/15 sessions. " + sid + " unlocks your next project milestone for Topic " + topic.id + ".";

        var pad = String(nextNum).padStart(2, "0");
        box.innerHTML =
          '<div class="priority-card">' +
            '<div class="priority-top">' +
              '<span class="status-dot">Next Priority Action</span>' +
              '<span class="chip">Topic ' + esc(topic.id) + " · " + esc(topic.shortTitle) + "</span>" +
              '<span class="chip">Team ' + esc(p.teamId) + " · Member " + esc(p.memberSlot) + "</span>" +
            "</div>" +
            '<h2>Continue ' + sid + " · " + esc(mEntry.goal.slice(0, 88)) + (mEntry.goal.length > 88 ? "…" : "") + "</h2>" +
            '<p class="priority-reason"><strong>Why this next:</strong> ' + esc(reason) + "</p>" +
            '<dl class="priority-meta">' +
              '<div><dt>Your project scope</dt><dd>' + esc((p.ownedTables || []).join(", ") || "Assign ≥3 tables in My Project") + "</dd></div>" +
              '<div><dt>Upcoming milestone</dt><dd>' + (hwId ? hwId + " (" + esc(data.config.deadlines[hwId] || "To be announced") + ") · Status: " + esc(hwState) : "S08 Midterm Review") + "</dd></div>" +
              '<div><dt>Missing evidence</dt><dd>' + esc(missingEvidence) + "</dd></div>" +
            "</dl>" +
            '<div class="hero-actions">' +
              '<a class="button-link primary" href="sessions/session-' + pad + '.html">Resume ' + sid + " →</a>" +
              '<a class="button-link" href="labs/session-' + pad + '.html">Open Lab</a>' +
              '<a class="button-link" href="project.html">View Evidence</a>' +
              '<a class="button-link" href="onboarding.html">' + (p.onboarded ? "Switch Topic / Team" : "Personalize (Optional)") + "</a>" +
            "</div>" +
          "</div>";
      }
      render();
      document.addEventListener("ins3064:profile-updated", render);
      document.addEventListener("ins3064:learning-updated", render);
    }).catch(function () {});
  }

  /* ---- 2. Personalized Banner inside Session Hubs & Homeworks ---- */
  function initSessionPersonalization() {
    var host = document.querySelector("[data-session-personalized]");
    if (!host) return;
    var sid = host.getAttribute("data-session-personalized");
    loadCourseData().then(function (data) {
      function render() {
        var p = loadProfile();
        var topic = data.topics.find(function (t) { return t.id === p.topicId; }) || data.topics[5];
        var mEntry = data.matrix[topic.id] && data.matrix[topic.id][sid];
        if (!mEntry) return;
        var memberTables = topic.tables.filter(function (tb) { return tb.member === p.memberSlot; }).map(function (tb) { return tb.name; });
        var skillHint = p.skillLevel === "beginner"
          ? "Beginner support active: start with the annotated starter code and reveal Hint 1 before debugging."
          : (p.skillLevel === "advanced"
            ? "Advanced challenge active: test boundary cases, optimize query plans, and compare alternative designs."
            : "Intermediate track: complete core requirements first, then attempt the extension edge cases.");
        host.innerHTML =
          '<section class="personalized-banner" aria-label="Personalized project task">' +
            '<div class="personalized-head">' +
              '<div><span class="chip">Personalized · Topic ' + esc(topic.id) + " (" + esc(topic.shortTitle) + ")</span> " +
              '<span class="chip">Member ' + esc(p.memberSlot) + ": " + esc(memberTables.join(", ")) + "</span></div>" +
              '<a class="button-link" href="' + rootPrefix() + 'onboarding.html">Change topic</a>' +
            "</div>" +
            "<h3>Apply " + esc(sid) + " to Your Project</h3>" +
            "<p><strong>Task:</strong> " + esc(mEntry.goal) + "</p>" +
            "<ul><li><strong>Domain input:</strong> " + esc(mEntry.input) + "</li>" +
            "<li><strong>Expected output:</strong> " + esc(mEntry.output) + "</li>" +
            "<li><strong>Reusable final evidence:</strong> " + esc(mEntry.evidence) + "</li></ul>" +
            '<p class="lab-muted"><strong>Adaptive track (' + esc(p.skillLevel) + '):</strong> ' + esc(skillHint) + "</p>" +
          "</section>";
      }
      render();
      document.addEventListener("ins3064:profile-updated", render);
    }).catch(function () {});
  }

  /* ---- 3. Homework Manifest Generator & Self-Assessment ---- */
  function initHomeworkSubmission() {
    var box = document.querySelector("[data-hw-manifest]");
    if (!box) return;
    var hwId = box.getAttribute("data-hw-manifest");
    var sid = box.getAttribute("data-hw-session");
    var obsRequired = box.getAttribute("data-hw-obs-required") !== "false";
    loadCourseData().then(function (data) {
      var p = loadProfile();
      var topic = data.topics.find(function (t) { return t.id === p.topicId; }) || data.topics[5];
      var existing = (p.hwStatus && p.hwStatus[hwId]) || {};
      var memberTables = topic.tables.filter(function (tb) { return tb.member === p.memberSlot; }).map(function (tb) { return tb.name; });
      var deadline = (data.config.deadlines && data.config.deadlines[hwId]) || "To be announced";

      box.innerHTML =
        '<div class="manifest-panel">' +
          '<div class="manifest-head"><div><p class="eyebrow">Git + OBS/YouTube Submission Workflow</p><h3>Generate ' + esc(hwId) + ' Submission Manifest</h3></div>' +
          '<span class="chip">Deadline (' + esc(data.config.timezone) + "): " + esc(deadline) + "</span></div>" +
          '<p class="lab-muted"><strong>Important:</strong> Downloading the JSON file below does <strong>NOT</strong> submit your assignment. You must commit it in a second commit pointing to your source commit SHA, push to your remote Git repository, and push the submission tag. Only instructor confirmation changes status to <em>Received</em> or <em>Reviewed</em>.</p>' +
          '<div class="manifest-grid">' +
            '<label>Team ID <input type="text" data-m-team value="' + esc(p.teamId || "T01") + '" placeholder="T05"></label>' +
            '<label>Member Slot <select data-m-member><option value="A"' + (p.memberSlot === "A" ? " selected" : "") + '>Member A</option><option value="B"' + (p.memberSlot === "B" ? " selected" : "") + '>Member B</option><option value="C"' + (p.memberSlot === "C" ? " selected" : "") + '>Member C</option></select></label>' +
            '<label>Topic ID <input type="text" data-m-topic value="' + esc(topic.id) + '" readonly></label>' +
            '<label>Git Repository URL <input type="url" data-m-repo value="' + esc(existing.repoUrl || p.repoUrl || "") + '" placeholder="https://github.com/team/ins3064-project"></label>' +
            '<label>Source Commit SHA (40-char hex from <code>git rev-parse HEAD</code>) <input type="text" data-m-sha value="' + esc(existing.sha || "") + '" placeholder="e.g. a1b2c3d4e5f6..."></label>' +
            '<label>YouTube Video URL (' + (obsRequired ? "Required · 2–3 min Unlisted Milestone Demo" : "Optional on Quick Commit Checks — folded into Weekly Milestone") + ') <input type="url" data-m-video value="' + esc(existing.videoUrl || "") + '" placeholder="' + (obsRequired ? "https://youtu.be/..." : "Optional — leave blank if demoing in Weekly Milestone") + '"></label>' +
            '<label class="is-wide">Owned Tables (comma-separated) <input type="text" data-m-tables value="' + esc((existing.ownedTables || memberTables).join(", ")) + '"></label>' +
            '<label class="is-wide">Artifact Paths (comma-separated) <input type="text" data-m-artifacts value="' + esc((existing.artifacts || ["README.md", "tests/" + hwId + ".md"]).join(", ")) + '"></label>' +
            '<label class="is-wide">Your Individual Contribution (English) <textarea rows="2" data-m-contrib placeholder="Describe the exact module, query, or test you built…">' + esc(existing.contribution || "") + '</textarea></label>' +
            '<label class="is-wide">Known Limitations (honest engineering note) <textarea rows="2" data-m-limits placeholder="What is not covered yet or tested by another teammate?">' + esc(existing.knownLimitations || "") + '</textarea></label>' +
          "</div>" +
          '<div class="manifest-status-row">' +
            '<label>Self-tracked status: <select data-m-status>' +
              '<option value="Draft"' + ((existing.status || "Draft") === "Draft" ? " selected" : "") + '>Draft (working locally)</option>' +
              '<option value="Ready"' + (existing.status === "Ready" ? " selected" : "") + '>Ready (manifest validated, not pushed yet)</option>' +
              '<option value="Pushed (self-reported)"' + (existing.status === "Pushed (self-reported)" ? " selected" : "") + '>Pushed (self-reported — awaiting instructor tag verification)</option>' +
            "</select></label>" +
            '<span class="chip">Instructor status: Pending verification</span>' +
          "</div>" +
          '<div class="hero-actions">' +
            '<button type="button" class="button-link primary" data-m-validate>Validate &amp; Preview JSON</button>' +
            '<button type="button" class="button-link" data-m-download>Download submissions/' + esc(hwId) + '/member-' + esc(p.memberSlot) + '.json</button>' +
            '<button type="button" class="button-link" data-m-readme>Download README snippet</button>' +
          "</div>" +
          '<div data-m-errors class="lab-error" hidden></div>' +
          '<div data-m-preview hidden></div>' +
        "</div>";

      function collectManifest() {
        var team = box.querySelector("[data-m-team]").value.trim();
        var member = box.querySelector("[data-m-member]").value.trim();
        var tid = box.querySelector("[data-m-topic]").value.trim();
        var repoUrl = box.querySelector("[data-m-repo]").value.trim();
        var sha = box.querySelector("[data-m-sha]").value.trim();
        var videoUrl = box.querySelector("[data-m-video]").value.trim();
        var ownedTables = box.querySelector("[data-m-tables]").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        var artifacts = box.querySelector("[data-m-artifacts]").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        var contribution = box.querySelector("[data-m-contrib]").value.trim();
        var knownLimitations = box.querySelector("[data-m-limits]").value.trim();
        var status = box.querySelector("[data-m-status]").value;
        var errs = [];
        if (!/^T\d{2}$/i.test(team)) errs.push("Team ID should look like T01, T05, etc.");
        if (!/^https?:\/\/.+/.test(repoUrl)) errs.push("Repository URL must start with http:// or https://.");
        if (!/^[0-9a-f]{40}$/i.test(sha)) errs.push("Source Commit SHA must be a full 40-character hex SHA from `git rev-parse HEAD` (not a short hash or placeholder).");
        if (obsRequired && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/.test(videoUrl)) errs.push("Video URL must be a valid YouTube URL (2–3 min Unlisted demo required for this Weekly Milestone).");
        if (!obsRequired && videoUrl && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/.test(videoUrl)) errs.push("If provided, Video URL must be a valid YouTube URL.");
        if (!ownedTables.length) errs.push("List at least one owned table.");
        if (!contribution) errs.push("Describe your individual contribution in English.");

        var manifest = {
          schemaVersion: 1,
          assignment: hwId,
          topic: tid,
          team: team.toUpperCase(),
          member: member,
          repoUrl: repoUrl,
          sourceCommit: sha,
          videoUrl: videoUrl,
          chapters: ["00:00 Goal", "00:30 Working Demo", "01:45 Edge Case & Error", "02:45 Code & Data Explanation", "03:45 Personal Contribution & Limits"],
          ownedTables: ownedTables,
          artifacts: artifacts,
          contribution: contribution,
          knownLimitations: knownLimitations || "None reported."
        };
        var tag = hwId.toLowerCase() + "-" + team.toLowerCase() + "-" + member.toLowerCase() + "-v1";
        return { manifest: manifest, errs: errs, tag: tag, status: status, member: member };
      }

      function showPreview(res) {
        var errBox = box.querySelector("[data-m-errors]");
        var prevBox = box.querySelector("[data-m-preview]");
        if (res.errs.length) {
          errBox.hidden = false;
          errBox.innerHTML = "<strong>Fix before exporting:</strong><ul>" + res.errs.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>";
        } else {
          errBox.hidden = true;
        }
        var jsonStr = JSON.stringify(res.manifest, null, 2);
        var gitCmds =
          "# Step 1 (already done): commit your code and copy SHA\n" +
          "git rev-parse HEAD\n\n" +
          "# Step 2: save downloaded file to submissions/" + hwId + "/member-" + res.member + ".json\n" +
          "git add submissions/" + hwId + "/member-" + res.member + ".json README.md\n" +
          "git commit -m \"" + hwId + ": add submission manifest for Member " + res.member + "\"\n" +
          "git tag -a " + res.tag + " -m \"" + hwId + " submission v1\"\n" +
          "git push origin HEAD\n" +
          "git push origin " + res.tag + "\n\n" +
          "# Verify tag exists on remote:\n" +
          "git ls-remote --tags origin " + res.tag + "\n\n" +
          "# Need to resubmit? Fix code, repeat Step 1-2, and tag as " + res.tag.replace(/-v1$/, "-v2");

        prevBox.hidden = false;
        prevBox.innerHTML =
          "<h4>Validated Manifest Preview</h4><pre class=\"lab-pre\">" + esc(jsonStr) + "</pre>" +
          "<h4>Exact Two-Commit Git &amp; Tag Commands</h4><pre class=\"lab-pre\">" + esc(gitCmds) + "</pre>";

        // Persist self-tracked draft locally
        var prof = loadProfile();
        prof.teamId = res.manifest.team;
        prof.memberSlot = res.member;
        prof.repoUrl = res.manifest.repoUrl || prof.repoUrl;
        prof.hwStatus[hwId] = {
          status: res.status,
          sha: res.manifest.sourceCommit,
          videoUrl: res.manifest.videoUrl,
          repoUrl: res.manifest.repoUrl,
          ownedTables: res.manifest.ownedTables,
          artifacts: res.manifest.artifacts,
          contribution: res.manifest.contribution,
          knownLimitations: res.manifest.knownLimitations,
          tag: res.tag
        };
        saveProfile(prof);
      }

      box.querySelector("[data-m-validate]").addEventListener("click", function () {
        showPreview(collectManifest());
      });
      box.querySelector("[data-m-download]").addEventListener("click", function () {
        var res = collectManifest();
        showPreview(res);
        if (res.errs.length) return;
        var blob = new Blob([JSON.stringify(res.manifest, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "member-" + res.member + ".json";
        a.click();
      });
      box.querySelector("[data-m-readme]").addEventListener("click", function () {
        var res = collectManifest();
        showPreview(res);
        var md = "# " + hwId + " Submission — Team " + res.manifest.team + " · Member " + res.member + "\n\n" +
          "- **Topic:** " + res.manifest.topic + "\n" +
          "- **Source Commit SHA:** `" + res.manifest.sourceCommit + "`\n" +
          "- **Submission Tag:** `" + res.tag + "`\n" +
          "- **OBS Demo Video:** " + res.manifest.videoUrl + "\n" +
          "- **Owned Tables:** " + res.manifest.ownedTables.join(", ") + "\n" +
          "- **Contribution:** " + res.manifest.contribution + "\n" +
          "- **Known Limitations:** " + res.manifest.knownLimitations + "\n\n" +
          "> Privacy note: If this repository is public, keep unlisted video URLs in the private instructor-accessible submission repo.\n";
        var blob = new Blob([md], { type: "text/markdown" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = hwId + "-member-" + res.member + "-README.md";
        a.click();
      });
    }).catch(function () {});
  }

  /* ---- 4. Ebook Reading Tools (Quick/Full toggle, Font size, Bookmarks, Notes, 5-Q Quiz, Offline Download) ---- */
  function initEbookTools() {
    var toolbar = document.querySelector("[data-ebook-tools]");
    if (!toolbar) return;
    var chapterId = toolbar.getAttribute("data-ebook-tools");
    var article = document.querySelector("article.doc");
    var p = loadProfile();

    // Font size
    var currentSize = p.fontSize || 100;
    function applyFont() {
      if (article) article.style.fontSize = currentSize + "%";
      var label = toolbar.querySelector("[data-font-label]");
      if (label) label.textContent = currentSize + "%";
    }
    applyFont();
    toolbar.querySelector("[data-font-dec]").addEventListener("click", function () {
      currentSize = Math.max(85, currentSize - 10);
      applyFont();
      var prof = loadProfile(); prof.fontSize = currentSize; saveProfile(prof);
    });
    toolbar.querySelector("[data-font-inc]").addEventListener("click", function () {
      currentSize = Math.min(140, currentSize + 10);
      applyFont();
      var prof = loadProfile(); prof.fontSize = currentSize; saveProfile(prof);
    });

    // Quick 5-min vs Full reading mode
    var modeBtn = toolbar.querySelector("[data-read-mode]");
    var quickMode = false;
    if (modeBtn) {
      modeBtn.addEventListener("click", function () {
        quickMode = !quickMode;
        document.body.classList.toggle("is-quick-read", quickMode);
        modeBtn.setAttribute("aria-pressed", String(quickMode));
        modeBtn.textContent = quickMode ? "Switch to Full Chapter" : "5-Min Quick Read (Core)";
      });
    }

    // Bookmark
    var bmBtn = toolbar.querySelector("[data-bookmark-btn]");
    function updateBm() {
      var prof = loadProfile();
      var saved = (prof.bookmarks || []).indexOf(chapterId) !== -1;
      bmBtn.setAttribute("aria-pressed", String(saved));
      bmBtn.textContent = saved ? "★ Bookmarked" : "☆ Bookmark";
    }
    if (bmBtn) {
      updateBm();
      bmBtn.addEventListener("click", function () {
        var prof = loadProfile();
        prof.bookmarks = prof.bookmarks || [];
        var idx = prof.bookmarks.indexOf(chapterId);
        if (idx === -1) prof.bookmarks.push(chapterId);
        else prof.bookmarks.splice(idx, 1);
        saveProfile(prof);
        updateBm();
      });
    }

    // Print & Offline Download
    var printBtn = toolbar.querySelector("[data-print-btn]");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
    var offlineBtn = toolbar.querySelector("[data-offline-btn]");
    if (offlineBtn) {
      offlineBtn.addEventListener("click", function () {
        var html = "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>" + esc(document.title) + "</title>" +
          "<style>body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;line-height:1.65;color:#111}pre{background:#f4f4f6;padding:1rem;overflow:auto;border-radius:8px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:.5rem;text-align:left}</style></head><body>" +
          "<h1>" + esc(document.querySelector("h1").textContent) + "</h1>" +
          (article ? article.innerHTML : "") + "</body></html>";
        var blob = new Blob([html], { type: "text/html;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = chapterId + "-offline.html";
        a.click();
      });
    }

    // Personal chapter notes
    var notesArea = document.querySelector("[data-chapter-notes]");
    if (notesArea) {
      notesArea.value = (p.notes && p.notes[chapterId]) || "";
      notesArea.addEventListener("input", function () {
        var prof = loadProfile();
        prof.notes = prof.notes || {};
        prof.notes[chapterId] = notesArea.value;
        saveProfile(prof);
      });
    }

    // Interactive 5-question Self-Check Quiz with per-option feedback
    document.querySelectorAll("[data-quiz-question]").forEach(function (qEl) {
      var fb = qEl.querySelector("[data-quiz-feedback]");
      var buttons = qEl.querySelectorAll("[data-quiz-opt]");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var isCorrect = btn.getAttribute("data-correct") === "true";
          var explanation = btn.getAttribute("data-feedback") || "";
          var reviewHref = qEl.getAttribute("data-review-href") || "";
          buttons.forEach(function (b) { b.classList.remove("is-picked", "is-right", "is-wrong"); });
          btn.classList.add("is-picked", isCorrect ? "is-right" : "is-wrong");
          fb.hidden = false;
          fb.className = "quiz-feedback " + (isCorrect ? "is-right" : "is-wrong");
          fb.innerHTML = "<strong>" + (isCorrect ? "Correct: " : "Not quite: ") + "</strong>" + esc(explanation) +
            (!isCorrect && reviewHref ? ' <a href="' + esc(reviewHref) + '">Review this concept ↑</a>' : "");
        });
      });
    });
  }

  /* ---- 5. Slide Deck Extended Modes (Slide List Rail, Study Notes, Presenter, Fullscreen, Print) ---- */
  function initSlideExtras() {
    var deck = document.querySelector("[data-deck]");
    if (!deck) return;
    var shell = document.querySelector("[data-deck-shell]");
    var railBtn = document.querySelector("[data-deck-rail-toggle]");
    var studyBtn = document.querySelector("[data-deck-study]");
    var presenterBtn = document.querySelector("[data-deck-presenter]");
    var fullBtn = document.querySelector("[data-deck-fullscreen]");
    var printBtn = document.querySelector("[data-deck-print]");

    if (railBtn && shell) {
      railBtn.addEventListener("click", function () {
        var open = shell.classList.toggle("show-rail");
        railBtn.setAttribute("aria-pressed", String(open));
        railBtn.textContent = open ? "Hide List" : "Slide List";
      });
    }
    if (studyBtn) {
      studyBtn.addEventListener("click", function () {
        var on = document.body.classList.toggle("is-study-notes");
        studyBtn.setAttribute("aria-pressed", String(on));
        studyBtn.textContent = on ? "Hide Study Notes" : "Study Notes";
      });
    }
    if (presenterBtn) {
      presenterBtn.addEventListener("click", function () {
        var on = document.body.classList.toggle("is-presenter-mode");
        if (on) document.body.classList.add("is-study-notes");
        presenterBtn.setAttribute("aria-pressed", String(on));
        presenterBtn.textContent = on ? "Exit Presenter" : "Presenter";
      });
    }
    if (fullBtn) {
      fullBtn.addEventListener("click", function () {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () {});
        } else if (document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      });
    }
    if (printBtn) {
      printBtn.addEventListener("click", function () { window.print(); });
    }
    document.addEventListener("keydown", function (ev) {
      if (/input|select|textarea/i.test(ev.target.tagName) || ev.ctrlKey || ev.altKey || ev.metaKey) return;
      if (ev.key === "l" || ev.key === "L") { if (railBtn) railBtn.click(); }
      if (ev.key === "s" || ev.key === "S") { if (studyBtn) studyBtn.click(); }
      if (ev.key === "p" || ev.key === "P") { if (presenterBtn) presenterBtn.click(); }
      if (ev.key === "f" || ev.key === "F") { if (fullBtn) fullBtn.click(); }
    });
  }

  /* ---- 6. Onboarding & Topic Recommender (onboarding.html) ---- */
  function initOnboardingPage() {
    var host = document.querySelector("[data-onboarding-app]");
    if (!host) return;
    loadCourseData().then(function (data) {
      var p = loadProfile();

      function renderTopicsGrid(filterGroup, filterTag) {
        var grid = host.querySelector("[data-topics-grid]");
        var list = data.topics.filter(function (t) {
          return (!filterGroup || t.group === filterGroup) &&
            (!filterTag || t.tags.join(" ").toLowerCase().indexOf(filterTag.toLowerCase()) !== -1 || t.title.toLowerCase().indexOf(filterTag.toLowerCase()) !== -1);
        });
        grid.innerHTML = list.map(function (t) {
          var active = t.id === p.topicId;
          return '<article class="topic-card ' + (active ? "is-selected" : "") + '">' +
            '<div class="card-top"><span class="chip">Topic ' + esc(t.id) + '</span><span class="chip">' + esc(t.difficulty) + "</span></div>" +
            "<h3>" + esc(t.title) + "</h3>" +
            "<p>" + esc(t.context) + "</p>" +
            '<p class="lab-muted"><strong>3 Core Rules:</strong> ' + esc(t.rules.map(function (r) { return r.split(":")[0]; }).join(" · ")) + "</p>" +
            '<p class="lab-muted"><strong>9 Tables:</strong> ' + esc(t.tables.map(function (tb) { return tb.name; }).join(", ")) + "</p>" +
            '<button type="button" class="button-link ' + (active ? "primary" : "") + '" data-pick-topic="' + esc(t.id) + '">' + (active ? "✓ Selected" : "Select Topic " + esc(t.id)) + "</button>" +
          "</article>";
        }).join("");

        grid.querySelectorAll("[data-pick-topic]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var newId = btn.getAttribute("data-pick-topic");
            if (p.topicId && p.topicId !== newId) {
              var ok = window.confirm("Switch from Topic " + p.topicId + " to Topic " + newId + "?\n\nImpact preview:\n• Your completed sessions (" + p.completedSessions.length + "/15) and saved evidence history are PRESERVED.\n• Your recommended tables and session tasks will update to Topic " + newId + ".");
              if (!ok) return;
              p.topicHistory = p.topicHistory || [];
              p.topicHistory.push({ from: p.topicId, to: newId, at: new Date().toISOString() });
            }
            p.topicId = newId;
            p.onboarded = true;
            var picked = data.topics.find(function (x) { return x.id === newId; });
            if (picked) {
              p.ownedTables = picked.tables.filter(function (tb) { return tb.member === p.memberSlot; }).map(function (tb) { return tb.name; });
            }
            saveProfile(p);
            renderTopicsGrid(filterGroup, filterTag);
            updateSummary();
          });
        });
      }

      function updateSummary() {
        var sum = host.querySelector("[data-onboard-summary]");
        var t = data.topics.find(function (x) { return x.id === p.topicId; }) || data.topics[5];
        sum.innerHTML =
          "<strong>Current local selection:</strong> Topic " + esc(t.id) + " · " + esc(t.title) +
          " | Team <code>" + esc(p.teamId) + "</code> (" + p.teamSize + " member" + (p.teamSize > 1 ? "s" : "") + "), Member <strong>" + esc(p.memberSlot) + "</strong>" +
          " | Track: <strong>" + esc(p.skillLevel) + "</strong>" +
          '<br><span class="lab-muted">Status: <strong>' + esc(p.registrationStatus) + "</strong> — Export the registration slip below to submit via Git for instructor confirmation.</span>";
      }

      host.innerHTML =
        '<div class="onboard-shell">' +
          '<div class="onboard-banner" data-onboard-summary></div>' +
          '<section class="app-panel"><h2>1. Quick Ungraded Diagnostic &amp; Team Setup</h2>' +
            '<div class="manifest-grid">' +
              '<label>PHP / SQL / Git Comfort <select data-ob-skill><option value="beginner"' + (p.skillLevel === "beginner" ? " selected" : "") + '>Beginner (step-by-step hints &amp; annotated starter)</option><option value="intermediate"' + (p.skillLevel === "intermediate" ? " selected" : "") + '>Intermediate (core tasks + edge-case checks)</option><option value="advanced"' + (p.skillLevel === "advanced" ? " selected" : "") + '>Advanced (variant challenges &amp; optimization)</option></select></label>' +
              '<label>Team Size (max 3) <select data-ob-size><option value="1"' + (p.teamSize === 1 ? " selected" : "") + '>1 member (min 3 tables)</option><option value="2"' + (p.teamSize === 2 ? " selected" : "") + '>2 members (min 6 tables)</option><option value="3"' + (p.teamSize === 3 ? " selected" : "") + '>3 members (min 9 tables, 10–15 recommended)</option></select></label>' +
              '<label>Team ID <input type="text" data-ob-team value="' + esc(p.teamId) + '"></label>' +
              '<label>Your Member Slot <select data-ob-slot><option value="A"' + (p.memberSlot === "A" ? " selected" : "") + '>Member A (Tables 1–3)</option><option value="B"' + (p.memberSlot === "B" ? " selected" : "") + '>Member B (Tables 4–6)</option><option value="C"' + (p.memberSlot === "C" ? " selected" : "") + '>Member C (Tables 7–9)</option></select></label>' +
              '<label class="is-wide">Team Git Repository URL <input type="url" data-ob-repo value="' + esc(p.repoUrl) + '" placeholder="https://github.com/your-team/ins3064-project"></label>' +
              '<label class="is-wide">Custom Topic Proposal (Optional — requires written instructor approval before starting) <input type="text" data-ob-custom value="' + esc(p.customTopicTitle) + '" placeholder="Leave blank if choosing one of the 15 official topics"></label>' +
            "</div>" +
            '<div class="hero-actions">' +
              '<button type="button" class="button-link primary" data-ob-save>Save Profile Locally</button>' +
              '<button type="button" class="button-link" data-ob-slip>Export Registration Slip (.json) for Git</button>' +
              '<a class="button-link" href="project.html">Open My Project Hub →</a>' +
              '<a class="button-link" href="index.html">Skip &amp; Go to Dashboard</a>' +
            "</div>" +
          "</section>" +
          '<section class="app-panel"><h2>2. Compare &amp; Choose Your Official Final Exam Topic (15 Topics / 5 Groups)</h2>' +
            '<div class="filter-bar"><select data-ob-group><option value="">All 5 Topic Groups</option>' +
              data.groups.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.name) + "</option>"; }).join("") +
            '</select><input type="search" data-ob-search placeholder="Filter by keyword (booking, helpdesk, SQL, SLA, scholarship…)"></div>' +
            '<div class="topics-grid" data-topics-grid></div>' +
          "</section>" +
        "</div>";

      var groupSel = host.querySelector("[data-ob-group]");
      var searchIn = host.querySelector("[data-ob-search]");
      groupSel.addEventListener("change", function () { renderTopicsGrid(groupSel.value, searchIn.value); });
      searchIn.addEventListener("input", function () { renderTopicsGrid(groupSel.value, searchIn.value); });

      host.querySelector("[data-ob-save]").addEventListener("click", function () {
        p.skillLevel = host.querySelector("[data-ob-skill]").value;
        p.teamSize = Number(host.querySelector("[data-ob-size]").value) || 3;
        p.teamId = host.querySelector("[data-ob-team]").value.trim().toUpperCase() || "T01";
        p.memberSlot = host.querySelector("[data-ob-slot]").value;
        p.repoUrl = host.querySelector("[data-ob-repo]").value.trim();
        p.customTopicTitle = host.querySelector("[data-ob-custom]").value.trim();
        p.onboarded = true;
        var t = data.topics.find(function (x) { return x.id === p.topicId; });
        if (t) p.ownedTables = t.tables.filter(function (tb) { return tb.member === p.memberSlot; }).map(function (tb) { return tb.name; });
        saveProfile(p);
        updateSummary();
        window.alert("Profile saved locally in this browser.");
      });

      host.querySelector("[data-ob-slip]").addEventListener("click", function () {
        var slip = {
          schemaVersion: 1,
          type: "topic_registration_proposal",
          status: "PENDING_INSTRUCTOR_APPROVAL",
          teamId: p.teamId,
          teamSize: p.teamSize,
          memberSlot: p.memberSlot,
          topicId: p.customTopicTitle ? "CUSTOM" : p.topicId,
          customTopicTitle: p.customTopicTitle || null,
          repoUrl: p.repoUrl,
          ownedTables: p.ownedTables,
          createdAt: new Date().toISOString()
        };
        var blob = new Blob([JSON.stringify(slip, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "registration-" + p.teamId.toLowerCase() + "-" + p.memberSlot.toLowerCase() + ".json";
        a.click();
      });

      updateSummary();
      renderTopicsGrid("", "");
    }).catch(function () {});
  }

  /* ---- 7. My Project Workspace & Official Grade Calculator (project.html) ---- */
  function initProjectPage() {
    var host = document.querySelector("[data-project-app]");
    if (!host) return;
    loadCourseData().then(function (data) {
      function render() {
        var p = loadProfile();
        var topic = data.topics.find(function (t) { return t.id === p.topicId; }) || data.topics[5];
        var minTotalTables = p.teamSize * 3;
        var memberCount = (p.ownedTables || []).length;
        var distinctTeamTables = topic.tables.slice(0, Math.max(minTotalTables, topic.tables.length)).length;
        var scopeOk = memberCount >= 3 && distinctTeamTables >= minTotalTables;

        var traceRows = [];
        for (var i = 1; i <= 15; i++) {
          var sid = "S" + String(i).padStart(2, "0");
          var hwId = i === 8 ? "Midterm" : "HW" + String(i).padStart(2, "0");
          var m = data.matrix[topic.id][sid];
          var st = i !== 8 && p.hwStatus && p.hwStatus[hwId] ? p.hwStatus[hwId] : null;
          var hasEvidence = !!(st && st.sha && st.videoUrl);
          var pad = String(i).padStart(2, "0");
          traceRows.push(
            "<tr>" +
              '<td><a href="sessions/session-' + pad + '.html">' + sid + "</a></td>" +
              "<td>" + esc(m.goal) + "</td>" +
              "<td>" + esc(m.evidence) + "</td>" +
              '<td><span class="chip ' + (hasEvidence ? "is-complete" : "") + '">' + (hasEvidence ? "Evidence attached" : "Missing evidence") + "</span></td>" +
              '<td><span class="chip">Instructor verified: Pending</span></td>' +
              '<td>' + (i === 8 ? '<a href="sessions/session-08.html">Open S08</a>' : '<a href="homework/session-' + pad + '/homework.html">' + hwId + " →</a>") + "</td>" +
            "</tr>"
          );
        }

        host.innerHTML =
          '<div class="project-shell">' +
            '<section class="app-panel">' +
              '<div class="personalized-head"><div><span class="chip">Topic ' + esc(topic.id) + '</span> <span class="chip">Team ' + esc(p.teamId) + ' (' + p.teamSize + ' member' + (p.teamSize > 1 ? 's' : '') + ')</span> <span class="chip">Member ' + esc(p.memberSlot) + '</span></div>' +
              '<div class="hero-actions"><a class="button-link" href="onboarding.html">Edit Team / Switch Topic</a><button type="button" class="button-link" data-export-profile>Export Profile JSON</button><label class="button-link">Import JSON<input type="file" accept=".json" data-import-profile hidden></label><button type="button" class="button-link" data-reset-profile>Reset Local Data</button></div></div>' +
              "<h2>" + esc(topic.title) + "</h2>" +
              "<p>" + esc(topic.context) + " <strong>Web Goal:</strong> " + esc(topic.webGoal) + "</p>" +
              '<div class="app-grid app-grid--2">' +
                '<div><h3>3 Core Business Rules</h3><ol>' + topic.rules.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ol></div>" +
                '<div><h3>Actors &amp; User Stories</h3><p><strong>Actors:</strong> ' + esc(topic.actors.join(", ")) + "</p><ul>" + topic.userStories.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></div>" +
              "</div>" +
            "</section>" +

            '<section class="app-panel">' +
              '<h2>Database Scope &amp; 3-Tables-Per-Member Validator</h2>' +
              '<div class="scope-banner ' + (scopeOk ? "is-pass" : "is-fail") + '">' +
                "<strong>" + (scopeOk ? "✓ Scope requirement satisfied" : "⚠ Insufficient table ownership") + ":</strong> " +
                "Your member slot (" + esc(p.memberSlot) + ") owns <strong>" + memberCount + "</strong> table(s) (minimum 3 required). " +
                "Team of " + p.teamSize + " requires at least <strong>" + minTotalTables + "</strong> distinct linked 3NF tables (10–15 recommended for 3-member teams)." +
              "</div>" +
              '<div class="table-wrap"><table><thead><tr><th>Table</th><th>Description</th><th>Suggested Member</th><th>CRUD</th></tr></thead><tbody>' +
                topic.tables.map(function (tb) {
                  return "<tr><td><code>" + esc(tb.name) + "</code></td><td>" + esc(tb.desc) + "</td><td>Member " + esc(tb.member) + "</td><td>C · R · U · D</td></tr>";
                }).join("") +
              "</tbody></table></div>" +
            "</section>" +

            '<section class="app-panel">' +
              "<h2>Requirements → Session → Evidence → Rubric Traceability</h2>" +
              '<p class="lab-muted">Missing evidence links directly to the homework or session that produces it. <strong>Evidence attached</strong> is local/self-reported; <strong>Instructor verified</strong> requires instructor confirmation.</p>' +
              '<div class="table-wrap"><table><thead><tr><th>Session</th><th>Project Deliverable</th><th>Target Evidence</th><th>Student Status</th><th>Instructor Status</th><th>Action</th></tr></thead><tbody>' +
                traceRows.join("") +
              "</tbody></table></div>" +
            "</section>" +

            '<section class="app-panel">' +
              '<h2>Final Defense Preparation <span class="chip">Proposed: 10 min + 5 min Q&amp;A</span></h2>' +
              "<p><strong>Key Demo Focus for Topic " + esc(topic.id) + ":</strong> " + esc(topic.domainExample.finalDemo) + "</p>" +
              "<p>Each member must present: (1) one architectural/schema decision, (2) one live working CRUD/business-rule flow, and (3) one real bug diagnosed and fixed.</p>" +
              "<h3>Practice Defense Questions (Practice Only — Not Real Exam Questions)</h3>" +
              "<ol>" + topic.defenseQuestions.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol>" +
            "</section>" +

            '<section class="app-panel">' +
              "<h2>Official Course Grade Estimator (Syllabus 10 / 30 / 60 Formula)</h2>" +
              '<p class="lab-muted">Official syllabus weights: <code>0.10 × Regular (In-class) + 0.30 × Midterm + 0.60 × Final</code>. Attendance &lt; 80% makes a student ineligible for the Final Exam (website visits do NOT count toward attendance). Weekly homework is tracked separately unless the instructor enables folding into Regular. Bonus points are currently <strong>disabled pending instructor approval</strong>.</p>' +
              '<div class="manifest-grid">' +
                '<label>Regular (In-class, /10) <input type="number" min="0" max="10" step="0.1" data-g-reg placeholder="e.g. 8.0"></label>' +
                '<label>Midterm (/10) <input type="number" min="0" max="10" step="0.1" data-g-mid placeholder="e.g. 7.0"></label>' +
                '<label>Final Group (/70 Proposed) <input type="number" min="0" max="70" step="1" data-g-fg placeholder="e.g. 60"></label>' +
                '<label>Final Individual (/30 Proposed) <input type="number" min="0" max="30" step="1" data-g-fi placeholder="e.g. 24"></label>' +
                '<label>Class Attendance (%) <input type="number" min="0" max="100" step="1" data-g-att placeholder="e.g. 90"></label>' +
              "</div>" +
              '<div class="grade-result" data-g-out>Enter all scores and attendance to calculate (missing values remain Undetermined).</div>' +
            "</section>" +
          "</div>";

        // Profile export/import/reset
        host.querySelector("[data-export-profile]").addEventListener("click", function () {
          var blob = new Blob([JSON.stringify(loadProfile(), null, 2)], { type: "application/json" });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "ins3064-profile-" + p.teamId.toLowerCase() + "-" + p.memberSlot.toLowerCase() + ".json";
          a.click();
        });
        host.querySelector("[data-import-profile]").addEventListener("change", function (ev) {
          var file = ev.target.files && ev.target.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var parsed = JSON.parse(reader.result);
              if (!parsed || parsed.schemaVersion !== 2 || !Array.isArray(parsed.completedSessions)) {
                throw new Error("Invalid profile schemaVersion (expected 2).");
              }
              saveProfile(parsed);
              render();
              window.alert("Profile imported and validated successfully.");
            } catch (err) {
              window.alert("Import failed: " + err.message);
            }
          };
          reader.readAsText(file);
        });
        host.querySelector("[data-reset-profile]").addEventListener("click", function () {
          if (!window.confirm("Erase all local INS3064 profile data, notes, and lab drafts from this browser?")) return;
          localStorage.removeItem(PROFILE_KEY);
          localStorage.removeItem(LEGACY_LEARNING_KEY);
          render();
        });

        // Grade calculator
        function calcGrade() {
          var r = host.querySelector("[data-g-reg]").value;
          var m = host.querySelector("[data-g-mid]").value;
          var fg = host.querySelector("[data-g-fg]").value;
          var fi = host.querySelector("[data-g-fi]").value;
          var att = host.querySelector("[data-g-att]").value;
          var out = host.querySelector("[data-g-out]");
          if (r === "" || m === "" || fg === "" || fi === "" || att === "") {
            out.innerHTML = "<strong>Course Grade:</strong> Undetermined (fill all fields above).";
            return;
          }
          var attNum = Number(att);
          if (attNum < 80) {
            out.innerHTML = "<strong>Final Exam Eligibility:</strong> <span class='lab-error-inline'>Ineligible (attendance " + attNum + "% &lt; 80% syllabus minimum).</span>";
            return;
          }
          var final100 = Number(fg) + Number(fi);
          var final10 = final100 / 10;
          var total = 0.10 * Number(r) + 0.30 * Number(m) + 0.60 * final10;
          out.innerHTML = "<strong>Final Exam:</strong> " + final100.toFixed(1) + "/100 (" + final10.toFixed(2) + "/10) · <strong>Estimated Course Grade:</strong> <code>" + total.toFixed(2) + " / 10</code> (Attendance " + attNum + "% ≥ 80% eligible).";
        }
        host.querySelectorAll("[data-g-reg],[data-g-mid],[data-g-fg],[data-g-fi],[data-g-att]").forEach(function (inp) {
          inp.addEventListener("input", calcGrade);
        });
      }
      render();
    }).catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDashboardNextAction();
    initSessionPersonalization();
    initHomeworkSubmission();
    initEbookTools();
    initSlideExtras();
    initOnboardingPage();
    initProjectPage();
  });
})();
