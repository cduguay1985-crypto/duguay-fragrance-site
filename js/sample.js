/* SampleDialog: opens the free sample request form from the Scent box. */
(function () {
  "use strict";
  if (document.documentElement.getAttribute("data-forms") === "off") return; // forms hidden until a backend is connected
  var dialog = document.getElementById("sample-dialog");
  var openers = document.querySelectorAll("[data-sample-open]");
  if (!dialog || !openers.length) return;
  var closeBtn = dialog.querySelector("[data-sample-close]");
  var lastFocus = null;

  function open(e) {
    lastFocus = e.currentTarget;
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    document.body.classList.add("sample-open");
    var first = dialog.querySelector("input:not([type=hidden]):not([tabindex='-1'])");
    if (first && !dialog.querySelector("form").classList.contains("is-complete")) first.focus(); else closeBtn.focus();
  }
  function close() {
    if (dialog.open && typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
  }
  dialog.addEventListener("close", function () {
    document.body.classList.remove("sample-open");
    if (lastFocus) lastFocus.focus();
  });
  Array.prototype.forEach.call(openers, function (b) { b.addEventListener("click", open); });
  closeBtn.addEventListener("click", close);
  dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
})();
