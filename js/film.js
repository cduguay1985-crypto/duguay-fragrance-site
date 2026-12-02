/* FilmDialog: plays the HINT commercial in a popup. The file loads only when
   someone asks for it; closing stops playback and returns focus. */
(function () {
  "use strict";
  var dialog = document.getElementById("film-dialog");
  var openers = document.querySelectorAll("[data-film-open]");
  if (!dialog || !openers.length) return;
  var video = dialog.querySelector("video");
  var closeBtn = dialog.querySelector("[data-film-close]");
  var hero = document.querySelector(".hero__video");
  var lastFocus = null;
  var heroWasPlaying = false;

  function open(e) {
    lastFocus = e.currentTarget;
    if (!video.getAttribute("src")) video.src = video.getAttribute("data-src");
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    document.body.classList.add("film-open");
    heroWasPlaying = hero && !hero.paused;
    if (heroWasPlaying) hero.pause();
    video.currentTime = 0;
    var p = video.play();
    if (p && p.catch) p.catch(function () { video.focus(); }); // browser wants a second tap; controls are there
    closeBtn.focus();
  }
  function close() {
    if (dialog.open && typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
  }
  dialog.addEventListener("close", function () {
    video.pause();
    document.body.classList.remove("film-open");
    if (heroWasPlaying && hero) hero.play().catch(function () {});
    if (lastFocus) lastFocus.focus();
  });
  Array.prototype.forEach.call(openers, function (b) { b.addEventListener("click", open); });
  closeBtn.addEventListener("click", close);
  // Click outside the video closes it.
  dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
  video.addEventListener("ended", function () { setTimeout(close, 600); });
})();
