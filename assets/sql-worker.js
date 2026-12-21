/* Isolated SQLite WASM Web Worker for INS3064 SQL Playgrounds.
 * Runs in a dedicated Worker: zero access to DOM or localStorage.
 * Main thread enforces a hard timeout by calling worker.terminate().
 */
"use strict";

var SQL_PROMISE = null;
var MAX_ROWS = 200;

function getSql() {
  if (!SQL_PROMISE) {
    importScripts("./vendor/sqljs/sql-wasm.js");
    SQL_PROMISE = initSqlJs({
      locateFile: function (file) {
        return "./vendor/sqljs/" + file;
      }
    });
  }
  return SQL_PROMISE;
}

function normalizeCell(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Math.round(v * 10000) / 10000;
  return String(v).trim();
}

function normalizeRows(res) {
  if (!res || !res.length) return { columns: [], rows: [] };
  var last = res[res.length - 1];
  return {
    columns: last.columns.map(function (c) { return String(c).toLowerCase(); }),
    rows: last.values.slice(0, MAX_ROWS).map(function (r) { return r.map(normalizeCell); })
  };
}

function rowsEqual(actualRows, expectedRows, orderMatters) {
  if (actualRows.length !== expectedRows.length) return false;
  var a = actualRows.map(function (r) { return JSON.stringify(r.map(normalizeCell)); });
  var e = expectedRows.map(function (r) { return JSON.stringify(r.map(normalizeCell)); });
  if (!orderMatters) {
    a.sort();
    e.sort();
  }
  for (var i = 0; i < a.length; i++) {
    if (a[i] !== e[i]) return false;
  }
  return true;
}

function firstDiff(actualRows, expectedRows) {
  var len = Math.max(actualRows.length, expectedRows.length);
  for (var i = 0; i < len; i++) {
    var a = actualRows[i];
    var e = expectedRows[i];
    if (!a) return "Row " + (i + 1) + " is missing. Expected: " + JSON.stringify(e);
    if (!e) return "Unexpected extra row " + (i + 1) + ": " + JSON.stringify(a);
    if (JSON.stringify(a.map(normalizeCell)) !== JSON.stringify(e.map(normalizeCell))) {
      return "First mismatch at row " + (i + 1) + ": expected " + JSON.stringify(e) + ", got " + JSON.stringify(a);
    }
  }
  return "";
}

self.onmessage = function (ev) {
  var msg = ev.data || {};
  getSql().then(function (SQL) {
    var db = null;
    try {
      db = new SQL.Database();
      if (msg.setupSql) db.exec(msg.setupSql);
      var execRes = db.exec(msg.code || "");
      var table = normalizeRows(execRes);
      var testResults = [];
      var tests = Array.isArray(msg.tests) ? msg.tests : [];
      for (var i = 0; i < tests.length; i++) {
        var t = tests[i];
        var tdb = new SQL.Database();
        try {
          tdb.exec(t.setupSql || msg.setupSql || "");
          var queryToRun = msg.code || "";
          if (t.verifySql) {
            tdb.exec(queryToRun);
            var tres = normalizeRows(tdb.exec(t.verifySql));
          } else {
            var tres = normalizeRows(tdb.exec(queryToRun));
          }
          var passed = rowsEqual(tres.rows, t.expectedRows || [], !!t.orderMatters);
          testResults.push({
            id: t.id || ("T" + (i + 1)),
            name: t.name || ("Test " + (i + 1)),
            passed: passed,
            expected: t.expectedRows || [],
            actual: tres.rows,
            columns: tres.columns,
            diff: passed ? "" : firstDiff(tres.rows, t.expectedRows || [])
          });
        } catch (err) {
          testResults.push({
            id: t.id || ("T" + (i + 1)),
            name: t.name || ("Test " + (i + 1)),
            passed: false,
            expected: t.expectedRows || [],
            actual: [],
            columns: [],
            diff: "SQL Error: " + String(err && err.message ? err.message : err)
          });
        } finally {
          tdb.close();
        }
      }
      self.postMessage({
        ok: true,
        columns: table.columns,
        rows: table.rows,
        truncated: execRes.length && execRes[execRes.length - 1].values.length > MAX_ROWS,
        tests: testResults
      });
    } catch (err) {
      self.postMessage({
        ok: false,
        error: String(err && err.message ? err.message : err),
        tests: []
      });
    } finally {
      if (db) db.close();
    }
  }).catch(function (err) {
    self.postMessage({
      ok: false,
      error: "Failed to initialize SQLite WASM: " + String(err && err.message ? err.message : err),
      tests: []
    });
  });
};
