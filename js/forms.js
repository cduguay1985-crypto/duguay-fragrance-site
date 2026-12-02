/* WaitlistForm and ContactForm: client validation, honest connection state,
   submission through whichever backend adapter the page loaded. */
(function () {
  "use strict";
  if (document.documentElement.getAttribute("data-forms") === "off") return; // forms hidden until a backend is connected
  var V = window.DuguayValidation;
  var backend = window.DuguayBackend;

  var COPY = {
    waitlist: {
      success: "You're on the list. We'll let you know when HINT returns.",
      duplicate: "This email is already on the waitlist. We'll let you know when HINT returns.",
      validate: V.waitlist,
      submit: function (v) { return backend.joinWaitlist(v); }
    },
    sample: {
      success: "Your sample request is in. We'll ship your HINT sample to the address you gave us.",
      duplicate: "A sample has already been requested with this email. One sample per person, please.",
      busy: "Sending your request…",
      validate: V.sample,
      submit: function (v) { return backend.requestSample(v); }
    },
    contact: {
      success: "Thank you. Your message has been received, and we'll read it personally.",
      duplicate: "",
      validate: V.contact,
      submit: function (v) { return backend.sendMessage(v); }
    }
  };

  function setStatus(form, text, kind) {
    var el = form.querySelector(".form__status");
    el.textContent = text || "";
    el.className = "form__status" + (kind ? " is-" + kind : "");
  }

  function showErrors(form, errors) {
    var first = null;
    Array.prototype.forEach.call(form.querySelectorAll("input[name], textarea[name]"), function (input) {
      if (input.closest(".honeypot")) return;
      var msg = errors[input.name] || "";
      var errEl = document.getElementById(input.id + "-error");
      if (errEl) errEl.textContent = msg;
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", input.id + "-error");
        if (!first) first = input;
      } else {
        input.removeAttribute("aria-invalid");
      }
    });
    return first;
  }

  function readForm(form) {
    var data = {};
    Array.prototype.forEach.call(form.querySelectorAll("input[name], textarea[name]"), function (el) { data[el.name] = el.value; });
    return data;
  }

  function wire(form) {
    var kind = form.getAttribute("data-form");
    var copy = COPY[kind];
    var button = form.querySelector('button[type="submit"]');
    var available = true;

    backend.availability(kind).then(function (a) {
      available = a.available;
      if (!a.available) {
        button.disabled = true;
        setStatus(form, a.message, "notice");
      }
    });

    // Clear a field's error as soon as it is corrected.
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t.getAttribute("aria-invalid") !== "true") return;
      var check = copy.validate(readForm(form));
      var errEl = document.getElementById(t.id + "-error");
      if (!check.errors[t.name]) { t.removeAttribute("aria-invalid"); if (errEl) errEl.textContent = ""; }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!available || button.getAttribute("aria-busy") === "true") return;
      var raw = readForm(form);
      var check = copy.validate(raw);
      var first = showErrors(form, check.errors);
      if (!check.ok) { setStatus(form, ""); first.focus(); return; }
      if (raw.company) { // honeypot filled: quietly accept, store nothing
        form.classList.add("is-complete"); setStatus(form, copy.success, "success"); return;
      }

      button.setAttribute("aria-busy", "true");
      button.disabled = true;
      setStatus(form, kind === "waitlist" ? "Adding you to the waitlist…" : kind === "sample" ? "Sending your request…" : "Sending your message…");

      copy.submit(check.value).then(function (res) {
        button.removeAttribute("aria-busy");
        button.disabled = false;
        if (res.status === "ok") {
          form.classList.add("is-complete");
          setStatus(form, copy.success, "success");
          form.reset();
        } else if (res.status === "duplicate") {
          setStatus(form, res.message || copy.duplicate, kind === "sample" ? "notice" : "success");
        } else if (res.status === "invalid") {
          var f = showErrors(form, res.errors || {});
          setStatus(form, res.message || "Please check the highlighted fields.", "error");
          if (f) f.focus();
        } else if (res.status === "unavailable") {
          button.disabled = true;
          setStatus(form, res.message || "This form is not connected yet, so nothing was saved.", "notice");
        } else {
          setStatus(form, res.message || "Something went wrong and nothing was saved. Please try again.", "error");
        }
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("form[data-form]"), wire);
})();
