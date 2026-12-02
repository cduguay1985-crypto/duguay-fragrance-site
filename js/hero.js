/* Hero: loads the wallpaper film after first paint (the poster frame shows
   immediately), picks a smaller file on phones, honours reduced motion and
   Save-Data, and offers a pause control. */
(function () {
  "use strict";
  var video = document.querySelector(".hero__video");
  var control = document.querySelector(".hero__motion");
  if (!video) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce.matches || saveData) return; // the still poster frame stays

  var small = window.matchMedia("(max-width: 48rem)").matches;
  video.src = video.getAttribute(small ? "data-src-mobile" : "data-src-desktop");
  video.muted = true;

  function label(paused) {
    control.setAttribute("aria-pressed", String(paused));
    control.querySelector(".hero__motion-label").textContent = paused ? "Play film" : "Pause film";
  }

  video.addEventListener("playing", function () {
    video.classList.add("is-playing");
    if (control) { control.hidden = false; label(false); }
  });
  var p = video.play();
  if (p && p.catch) p.catch(function () { /* autoplay refused: the poster frame stays */ });

  if (control) {
    control.addEventListener("click", function () {
      if (video.paused) { video.play(); label(false); } else { video.pause(); label(true); }
    });
  }
  // Save battery when the hero is off screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      if (!e.isIntersecting) { if (!video.paused) { video.pause(); video.dataset.autoPaused = "1"; } }
      else if (video.dataset.autoPaused) { delete video.dataset.autoPaused; video.play().catch(function () {}); }
    }).observe(video.closest(".hero"));
  }
})();
