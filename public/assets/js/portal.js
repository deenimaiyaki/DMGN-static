/* Static portal UI affordances only. Never collect, transmit, or persist credentials. */
(function () {
  "use strict";
  document.querySelectorAll("[data-static-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = form.querySelector("[data-form-status]");
      if (status) status.textContent = "Account access is not available in this static preview. No information was submitted or saved.";
    });
  });
})();
