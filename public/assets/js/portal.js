/* DMGN account and portal UI. Account state is always verified by Pages Functions. */
(function () {
  "use strict";
  var statusSelector = "[data-form-status]";
  function showStatus(form, message, isError) {
    var status = form.querySelector(statusSelector);
    if (status) { status.textContent = message; status.dataset.state = isError ? "error" : "ok"; }
  }
  function send(path, data, method) {
    return fetch(path, { method: method || "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: data ? JSON.stringify(data) : undefined });
  }
  document.querySelectorAll("[data-auth-form]").forEach(function (form) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      try {
        var response = await send(form.dataset.endpoint, Object.fromEntries(new FormData(form).entries()));
        var result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to complete the request.");
        showStatus(form, result.message || "Request completed.", false);
        if (result.user) location.assign(result.user.role === "admin" ? "/admin/dashboard.html" : "/student/");
        else if (form.dataset.successUrl) location.assign(form.dataset.successUrl);
      } catch (error) {
        showStatus(form, error.message || "The authentication service is unavailable. Try again later.", true);
      } finally { if (button) button.disabled = false; }
    });
  });

  var pathname = location.pathname;
  var adminUi = pathname === "/admin/" || pathname.indexOf("/admin/") === 0;
  var studentUi = pathname === "/student/";
  if (adminUi || studentUi) {
    fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("not signed in");
      return response.json();
    }).then(function (data) {
      if ((adminUi && data.user.role !== "admin") || (studentUi && data.user.role !== "student" && data.user.role !== "admin")) throw new Error("role mismatch");
      document.querySelectorAll("[data-auth-required]").forEach(function (node) { node.hidden = false; });
      document.querySelectorAll("[data-user-name]").forEach(function (node) { node.textContent = data.user.name; });
    }).catch(function () {
      if (adminUi) location.replace("/admin-login/");
      else if (studentUi) location.replace("/login/");
    });
  }
  document.querySelectorAll("[data-logout]").forEach(function (button) {
    button.addEventListener("click", async function () {
      try { await send("/api/auth/logout", null); } finally { location.assign("/login/"); }
    });
  });
})();
