/* Isolated PHP 8.3 WebAssembly Web Worker for INS3064 PHP Playgrounds.
 * Uses WordPress Playground's official @php-wasm/web + @php-wasm/universal ESM runtime.
 * Lazy-loaded ONLY when a PHP lab runs. Zero access to DOM or localStorage.
 * Main thread enforces a hard timeout via worker.terminate().
 */
"use strict";

var phpPromise = null;
var MAX_OUTPUT_BYTES = 32768;

async function getPhpRuntime() {
  if (!phpPromise) {
    phpPromise = (async function () {
      var univ = await import("https://cdn.jsdelivr.net/npm/@php-wasm/universal/+esm");
      var web = await import("https://cdn.jsdelivr.net/npm/@php-wasm/web/+esm");
      var runtime = await web.loadWebRuntime("8.3");
      return new univ.PHP(runtime);
    })();
  }
  return phpPromise;
}

self.onmessage = async function (ev) {
  var msg = ev.data || {};
  try {
    var php = await getPhpRuntime();
    var userCode = String(msg.code || "<?php echo 'Empty script';");
    var mainRes = await php.run({ code: userCode });
    var stdout = String(mainRes.text || "").slice(0, MAX_OUTPUT_BYTES);
    var stderr = String(mainRes.errors || "").slice(0, MAX_OUTPUT_BYTES);

    var testResults = [];
    var tests = Array.isArray(msg.tests) ? msg.tests : [];
    for (var i = 0; i < tests.length; i++) {
      var t = tests[i];
      try {
        // Strip top-level echo lines in userCode? No: capture only the harness output using ob_start/ob_end_clean!
        var wrapped = "<?php ob_start(); ?>\n" + userCode + "\n<?php ob_end_clean(); ?>\n" + (t.harnessPhp || "");
        var tres = await php.run({ code: wrapped });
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
