/* INS3064 Open-Source Visual Stack Glue:
 * - Reveal.js 5 (68k+ stars): 16:9 auto-scaled widescreen slides, zero vertical scroll
 * - Mermaid.js 11 (76k+ stars): vector sequence/flow/ERD diagrams in Ebook & Slides
 * - Highlight.js 11 (24k+ stars): IDE-grade syntax highlighting for PHP/SQL/HTML/JS/Bash
 * - Lucide Icons (15k+ stars): crisp SVG UI icons
 */
(function () {
  "use strict";

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  /* 1. Highlight.js syntax highlighting */
  function initHighlight() {
    if (!window.hljs) return;
    document.querySelectorAll("pre code").forEach(function (block) {
      if (!block.classList.contains("hljs")) {
        try { window.hljs.highlightElement(block); } catch (_e) {}
      }
    });
  }

  /* 2. Mermaid.js 11 diagrams (safe render after layout settles; never re-corrupts already rendered SVGs!) */
  var mermaidRenderSeq = 0;
  var lastMermaidTheme = currentTheme();

  function initMermaidConfig() {
    if (!window.mermaid) return;
    window.mermaid.initialize({
      startOnLoad: false,
      theme: "default",
      securityLevel: "loose",
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      flowchart: { htmlLabels: false, curve: "basis", useMaxWidth: true },
      sequence: { useMaxWidth: true, actorMargin: 45, messageMargin: 32 }
    });
  }

  function renderMermaidNodes(scope, force) {
    if (!window.mermaid) return;
    initMermaidConfig();
    var allNodes = Array.prototype.slice.call((scope || document).querySelectorAll(".mermaid"));
    var nodes = allNodes.filter(function (el) {
      var sec = el.closest && el.closest(".reveal .slides section");
      if (sec && !sec.classList.contains("present")) return false;
      if (el.offsetParent === null) return false;
      var rect = el.getBoundingClientRect();
      if (rect.width < 20) return false;
      if (!force && el.getAttribute("data-mermaid-done") === "true" && el.querySelector("svg")) {
        return false;
      }
      return true;
    });
    if (!nodes.length) return;

    nodes.forEach(function (el) {
      if (!el.getAttribute("data-mermaid-src")) {
        // Save raw Mermaid definition before first render (never capture rendered SVG markup)
        if (!el.querySelector("svg")) {
          el.setAttribute("data-mermaid-src", el.textContent.trim());
        } else {
          return;
        }
      }
      var src = el.getAttribute("data-mermaid-src");
      if (!src) return;
      var renderId = "ins-mmd-" + (++mermaidRenderSeq);
      try {
        var promise = window.mermaid.render(renderId, src);
        if (promise && typeof promise.then === "function") {
          promise.then(function (out) {
            el.innerHTML = out.svg;
            el.setAttribute("data-mermaid-done", "true");
            var svg = el.querySelector("svg");
            if (svg) {
              svg.removeAttribute("height");
              svg.style.maxWidth = "100%";
              svg.style.height = "auto";
            }
          }).catch(function () {});
        }
      } catch (_e) {}
    });
  }

  /* 3. Reveal.js 5 widescreen presentation controller */
  function initRevealDeck() {
    var revealEl = document.querySelector(".reveal[data-reveal-deck]");
    if (!revealEl || !window.Reveal) return;

    var selectEl = document.querySelector("[data-rv-select]");
    var counterEl = document.querySelector("[data-rv-counter]");
    var notesDrawer = document.querySelector("[data-rv-notes-drawer]");
    var notesBody = document.querySelector("[data-rv-notes-body]");
    var studyBtn = document.querySelector("[data-rv-study]");
    var overviewBtn = document.querySelector("[data-rv-overview]");
    var speakerBtn = document.querySelector("[data-rv-speaker]");
    var fullBtn = document.querySelector("[data-rv-fullscreen]");
    var printBtn = document.querySelector("[data-rv-print]");
    var prevBtn = document.querySelector("[data-rv-prev]");
    var nextBtn = document.querySelector("[data-rv-next]");

    var deck = new window.Reveal(revealEl, {
      embedded: true,
      width: 1280,
      height: 720,
      margin: 0.03,
      minScale: 0.25,
      maxScale: 2.0,
      controls: true,
      progress: true,
      center: false,
      hash: false,
      keyboard: true,
      overview: true,
      transition: "slide",
      plugins: window.RevealNotes ? [window.RevealNotes] : []
    });

    function syncSlideUI(idx) {
      var slides = revealEl.querySelectorAll(".slides > section");
      var total = slides.length;
      if (counterEl) counterEl.textContent = (idx + 1) + " / " + total;
      if (selectEl) selectEl.value = String(idx);
      if (history.replaceState) {
        history.replaceState(null, "", "#slide-" + (idx + 1));
      }
      var curSlide = slides[idx];
      if (curSlide && notesBody) {
        var noteEl = curSlide.querySelector("aside.notes");
        notesBody.textContent = noteEl ? noteEl.textContent.trim() : "No presenter notes for this slide.";
      }
      // Render Mermaid cleanly once the Reveal slide transition/layout finishes settling
      if (curSlide && curSlide.querySelector(".mermaid")) {
        setTimeout(function () {
          renderMermaidNodes(curSlide, false);
          if (deck && typeof deck.layout === "function") deck.layout();
        }, 120);
      }
    }

    deck.initialize().then(function () {
      // Honor #slide-N hash on initial load (preserves all deep links & Return-to-Slide!)
      var m = window.location.hash.match(/^#slide-(\d+)$/);
      var startIdx = m ? Math.max(0, Number(m[1]) - 1) : 0;
      if (startIdx > 0) deck.slide(startIdx, 0, 0);
      window.scrollTo(0, 0);
      syncSlideUI(deck.getIndices().h);

      deck.on("slidechanged", function (ev) {
        syncSlideUI(ev.indexh);
      });

      if (prevBtn) prevBtn.addEventListener("click", function () { deck.prev(); });
      if (nextBtn) nextBtn.addEventListener("click", function () { deck.next(); });
      if (selectEl) selectEl.addEventListener("change", function () { deck.slide(Number(selectEl.value), 0, 0); });
      if (overviewBtn) overviewBtn.addEventListener("click", function () { deck.toggleOverview(); });
      if (speakerBtn) {
        speakerBtn.addEventListener("click", function () {
          var notesPlugin = deck.getPlugin && deck.getPlugin("notes");
          if (notesPlugin && notesPlugin.open) notesPlugin.open();
          else if (studyBtn) studyBtn.click();
        });
      }
      if (studyBtn && notesDrawer) {
        studyBtn.addEventListener("click", function () {
          var show = notesDrawer.hidden;
          notesDrawer.hidden = !show;
          studyBtn.setAttribute("aria-pressed", String(show));
          studyBtn.textContent = show ? "Hide Study Notes" : "Study Notes";
          deck.layout();
        });
      }
      if (fullBtn) {
        fullBtn.addEventListener("click", function () {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().then(function () { setTimeout(function () { deck.layout(); }, 150); }).catch(function () {});
          } else if (document.exitFullscreen) {
            document.exitFullscreen().then(function () { setTimeout(function () { deck.layout(); }, 150); }).catch(function () {});
          }
        });
      }
      if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
      window.addEventListener("resize", function () { deck.layout(); });
    });
  }

  /* 4. Lucide Icons */
  function initIcons() {
    if (window.lucide && window.lucide.createIcons) {
      try { window.lucide.createIcons(); } catch (_e) {}
    }
  }

  // Lock startOnLoad:false immediately before Mermaid's own load listener can fire on hidden slides!
  initMermaidConfig();

  function captureAllMermaidSources() {
    document.querySelectorAll(".mermaid").forEach(function (el) {
      if (!el.getAttribute("data-mermaid-src") && !el.querySelector("svg")) {
        el.setAttribute("data-mermaid-src", el.textContent.trim());
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMermaidConfig();
    captureAllMermaidSources();
    initHighlight();
    initRevealDeck();
    if (!document.querySelector(".reveal[data-reveal-deck]")) {
      renderMermaidNodes(document);
    }
    initIcons();

    // Re-render Mermaid diagrams ONLY when Light/Dark theme actually changes
    var obs = new MutationObserver(function () {
      var nextTheme = currentTheme();
      if (nextTheme === lastMermaidTheme) return;
      lastMermaidTheme = nextTheme;
      renderMermaidNodes(document, true);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  });
})();
