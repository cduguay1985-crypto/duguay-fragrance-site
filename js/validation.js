/* Shared validation rules. Loaded by the browser (window.DuguayValidation)
   and by the server (require), so both sides enforce the same limits. */
(function (root) {
  "use strict";

  var LIMITS = { firstName: 60, email: 254, message: 2000 };
  // Practical email check: one @, a dotted domain, no spaces, sane lengths.
  var EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

  function clean(value) {
    return String(value == null ? "" : value).replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  }
  function cleanMessage(value) {
    return String(value == null ? "" : value).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim();
  }
  function normalizeEmail(value) { return clean(value).toLowerCase(); }

  function validateFirstName(value) {
    var v = clean(value);
    if (!v) return "Please enter your first name.";
    if (v.length > LIMITS.firstName) return "Please keep your first name under " + LIMITS.firstName + " characters.";
    return "";
  }
  function validateEmail(value) {
    var v = clean(value);
    if (!v) return "Please enter your email address.";
    if (v.length > LIMITS.email || !EMAIL_RE.test(v) || v.split("@")[0].length > 64) {
      return "Please enter a valid email address, like name@example.com.";
    }
    return "";
  }
  function validateMessage(value) {
    var v = cleanMessage(value);
    if (!v) return "Please write a message.";
    if (v.length < 2) return "Please write a little more.";
    if (v.length > LIMITS.message) return "Please keep your message under " + LIMITS.message + " characters.";
    return "";
  }

  function waitlist(input) {
    var errors = {};
    var e1 = validateFirstName(input.firstName); if (e1) errors.firstName = e1;
    var e2 = validateEmail(input.email); if (e2) errors.email = e2;
    return {
      ok: !e1 && !e2,
      errors: errors,
      value: { firstName: clean(input.firstName), email: normalizeEmail(input.email) }
    };
  }
  function contact(input) {
    var errors = {};
    var e1 = validateFirstName(input.firstName); if (e1) errors.firstName = e1;
    var e2 = validateMessage(input.message); if (e2) errors.message = e2;
    return {
      ok: !e1 && !e2,
      errors: errors,
      value: { firstName: clean(input.firstName), message: cleanMessage(input.message) }
    };
  }

  // Free sample request: name, email and a shipping address.
  var SAMPLE_FIELDS = {
    lastName: { label: "last name", max: 60, required: true },
    address1: { label: "street address", max: 120, required: true },
    address2: { label: "apartment or suite", max: 120, required: false },
    city: { label: "city", max: 80, required: true },
    region: { label: "state or province", max: 80, required: true },
    postalCode: { label: "ZIP or postal code", max: 20, required: true },
    country: { label: "country", max: 60, required: true }
  };
  function sample(input) {
    var errors = {};
    var value = { firstName: clean(input.firstName), email: normalizeEmail(input.email) };
    var e1 = validateFirstName(input.firstName); if (e1) errors.firstName = e1;
    var e2 = validateEmail(input.email); if (e2) errors.email = e2;
    Object.keys(SAMPLE_FIELDS).forEach(function (k) {
      var f = SAMPLE_FIELDS[k], v = clean(input[k]);
      value[k] = v;
      if (f.required && !v) errors[k] = "Please enter your " + f.label + ".";
      else if (v.length > f.max) errors[k] = "Please keep your " + f.label + " under " + f.max + " characters.";
    });
    if (!errors.postalCode && value.postalCode && !/^[A-Za-z0-9][A-Za-z0-9 -]{1,18}$/.test(value.postalCode)) {
      errors.postalCode = "Please enter a valid ZIP or postal code.";
    }
    return { ok: Object.keys(errors).length === 0, errors: errors, value: value };
  }

  var api = { LIMITS: LIMITS, waitlist: waitlist, contact: contact, sample: sample, SAMPLE_FIELDS: SAMPLE_FIELDS, normalizeEmail: normalizeEmail };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DuguayValidation = api;
})(typeof window !== "undefined" ? window : this);
