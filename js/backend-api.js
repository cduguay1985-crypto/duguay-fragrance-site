/* Backend adapter for the live site: talks to the Node server's /api routes.
   Every adapter resolves { status, message? } where status is one of
   "ok" | "duplicate" | "invalid" | "unavailable" | "error". */
(function () {
  "use strict";

  var statusPromise = null;

  function checkStatus() {
    if (!statusPromise) {
      statusPromise = fetch("/api/status", { headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
        .then(function (s) { return { waitlist: !!s.waitlist, contact: !!s.contact, sample: !!s.sample }; })
        .catch(function () { return { waitlist: false, contact: false, sample: false }; });
    }
    return statusPromise;
  }

  function post(path, body) {
    return fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (r.ok) return { status: "ok" };
        if (r.status === 409) return { status: "duplicate", message: data.message };
        if (r.status === 400) return { status: "invalid", message: data.message, errors: data.errors };
        if (r.status === 429) return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
        if (r.status === 503) return { status: "unavailable", message: data.message };
        return { status: "error", message: data.message };
      });
    }).catch(function () {
      return { status: "error", message: "We couldn't reach our server. Please check your connection and try again." };
    });
  }

  window.DuguayBackend = {
    name: "api",
    availability: function (form) {
      return checkStatus().then(function (s) {
        var ok = !!s[form];
        var what = { waitlist: "The waitlist", contact: "The contact service", sample: "Sample requests" }[form];
        return ok ? { available: true } : {
          available: false,
          message: what + " can't be saved on this copy of the site yet, because it isn't connected to the server."
        };
      });
    },
    joinWaitlist: function (data) { return post("/api/waitlist", data); },
    sendMessage: function (data) { return post("/api/contact", data); },
    requestSample: function (data) { return post("/api/sample", data); }
  };
})();
