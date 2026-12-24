/* Isolated PHP 8.3 WebAssembly Web Worker for INS3064 PHP Playgrounds.
 * Uses WordPress Playground's @php-wasm/universal + @php-wasm/web-8-3 ESM runtime (pinned 3.1.72).
 * Lazy-loaded ONLY when a PHP lab runs. Zero access to DOM or localStorage.
 * Main thread enforces a hard timeout via worker.terminate().
 */
"use strict";

var phpPromise = null;
var MAX_OUTPUT_BYTES = 32768;
var PHP_WASM_BASE = "https://cdn.jsdelivr.net/npm/@php-wasm/web-8-3@3.1.72/asyncify";

async function getPhpRuntime() {
  if (!phpPromise) {
    phpPromise = (async function () {
      var univ = await import("https://cdn.jsdelivr.net/npm/@php-wasm/universal@3.1.72/+esm");
      // The asyncify loader is a self-contained ESM module: its own dependency
      // (php_8_3.wasm) resolves from import.meta.url, so it loads from the CDN.
      var loader = await import(PHP_WASM_BASE + "/php_8_3.js");
      var runtimeId = await univ.loadPHPRuntime(loader, { phpWasmAsyncMode: "asyncify" });
      var php = new univ.PHP(runtimeId);
      // The default php.ini turns errors into HTML; the lab prints them escaped
      // inside a <pre>, so students would see "<b>Warning</b>" markup.
      await univ.setPhpIniEntries(php, { html_errors: "0" });
      return php;
    })().catch(function (err) {
      // A cached rejection would make every later "Run & Test" click fail silently.
      phpPromise = null;
      throw err;
    });
  }
  return phpPromise;
}

function toPhpBody(snippet) {
  // Keep the whole probe inside ONE PHP block: mixing "?>" + inline HTML + "<?php"
  // makes an unterminated user script a fatal parse error.
  return String(snippet || "")
    .replace(/^\s*<\?php\s*/i, "")
    .replace(/\?>\s*$/i, "")
    .replace(/^\s*<\?=\s*/i, "echo ");
}

function splitDeclare(snippet) {
  // PHP only accepts a file-scoped declare() as the very first statement, so the
  // harness's ob_start() has to be emitted after it, not before it.
  var body = toPhpBody(snippet);
  var found = body.match(/^\s*declare\s*\([^)]*\)\s*;/i);
  if (!found) return { declare: "", body: body };
  return { declare: found[0], body: body.slice(found[0].length) };
}

async function runPhp(php, code) {
  try {
    return await php.run({ code: code });
  } catch (err) {
    // @php-wasm 3.x throws instead of returning a response when PHP exits non-zero.
    // Parse errors and fatals still carry the stdout/stderr the student must read.
    if (err && err.response) return err.response;
    throw err;
  }
}

self.onmessage = async function (ev) {
  var msg = ev.data || {};
  try {
    var php = await getPhpRuntime();
    var userCode = String(msg.code || "<?php echo 'Empty script';");
    var mainRes = await runPhp(php, userCode);
    var stdout = String(mainRes.text || "").slice(0, MAX_OUTPUT_BYTES);
    var stderr = String(mainRes.errors || "").slice(0, MAX_OUTPUT_BYTES);

    var testResults = [];
    var tests = Array.isArray(msg.tests) ? msg.tests : [];
    for (var i = 0; i < tests.length; i++) {
      var t = tests[i];
      try {
        // User echoes are discarded by the output buffer; only the harness probe is compared.
        var head = splitDeclare(userCode);
        var wrapped = "<?php\n" + head.declare + "\nob_start();\n" + head.body + "\nob_end_clean();\n" + toPhpBody(t.harnessPhp);
        var tres = await runPhp(php, wrapped);
        var cleanOut = String(tres.text || "").trim();
        var cleanErr = String(tres.errors || "").trim();
        var expected = String(t.expectedOutput || "").trim();
        var passed = t.matchMode === "contains"
          ? cleanOut.indexOf(expected) !== -1
          : cleanOut === expected;
        testResults.push({
          id: t.id || ("T" + (i + 1)),
          name: t.name || ("Test " + (i + 1)),
          passed: passed,
          expected: expected,
          actual: cleanOut || cleanErr || "(empty)",
          diff: passed ? "" : ("Expected: " + expected + " | Actual: " + (cleanOut || cleanErr || "(empty)"))
        });
      } catch (err) {
        testResults.push({
          id: t.id || ("T" + (i + 1)),
          name: t.name || ("Test " + (i + 1)),
          passed: false,
          expected: t.expectedOutput || "",
          actual: String(err),
          diff: "PHP Runtime Error: " + String(err)
        });
      }
    }

    self.postMessage({
      ok: true,
      output: stdout,
      stderr: stderr,
      tests: testResults
    });
  } catch (err) {
    self.postMessage({
      ok: false,
      unavailable: true,
      error: "PHP 8.3 WebAssembly runtime could not load in this environment (" + String(err && err.message ? err.message : err) + "). Click Download file and run locally via PHP CLI or XAMPP/Docker.",
      tests: []
    });
  }
};
