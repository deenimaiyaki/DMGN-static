
/* =========================================================
   DMGN — Complete Site Behaviour
   Vanilla JavaScript | No dependencies
   Load with defer.
   ========================================================= */

(function () {
  "use strict";

  var doc = document;
  var win = window;
  var root = doc.documentElement;
  var reducedMotion = win.matchMedia &&
    win.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var $ = function (selector, scope) {
    return (scope || doc).querySelector(selector);
  };

  var $$ = function (selector, scope) {
    return Array.prototype.slice.call(
      (scope || doc).querySelectorAll(selector)
    );
  };

  /* ---------------------------------------------------------
     1. Sticky navigation
     --------------------------------------------------------- */

  var nav = $(".nav");

  function updateStickyNav() {
    if (!nav) return;
    nav.dataset.stuck = win.scrollY > 8 ? "true" : "false";
  }

  updateStickyNav();
  win.addEventListener("scroll", updateStickyNav, { passive: true });

  /* ---------------------------------------------------------
     2. Mobile navigation
     --------------------------------------------------------- */

  var toggle = $(".nav__toggle");
  var panel = $("#nav-panel");
  var previousFocus = null;
  var previousOverflow = "";

  function menuIsOpen() {
    return !!toggle &&
      toggle.getAttribute("aria-expanded") === "true";
  }

  function openMenu() {
    if (!toggle || !panel) return;

    previousFocus = doc.activeElement;
    previousOverflow = root.style.overflow;

    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close navigation");
    panel.hidden = false;
    root.style.overflow = "hidden";

    var first = $("a, button, [tabindex]:not([tabindex='-1'])", panel);
    if (first) first.focus();
  }

  function closeMenu(restoreFocus) {
    if (!toggle || !panel) return;

    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    panel.hidden = true;
    root.style.overflow = previousOverflow;

    if (restoreFocus && previousFocus && previousFocus.focus) {
      previousFocus.focus();
    }
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      if (menuIsOpen()) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeMenu(false);
      }
    });

    doc.addEventListener("click", function (event) {
      if (
        menuIsOpen() &&
        !panel.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    doc.addEventListener("keydown", function (event) {
      if (!menuIsOpen()) return;

      if (event.key === "Escape") {
        closeMenu(true);
        return;
      }

      /* Keep keyboard focus inside the open mobile menu. */
      if (event.key === "Tab") {
        var focusable = $$(
          "a[href], button:not([disabled]), input:not([disabled]), " +
          "[tabindex]:not([tabindex='-1'])",
          panel
        ).filter(function (el) {
          return !el.hidden;
        });

        if (!focusable.length) {
          event.preventDefault();
          toggle.focus();
          return;
        }

        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var desktopQuery = win.matchMedia("(min-width: 62rem)");

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", function (event) {
        if (event.matches) closeMenu(false);
      });
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(function (event) {
        if (event.matches) closeMenu(false);
      });
    }
  }

  /* ---------------------------------------------------------
     3. Smooth anchor scrolling
     --------------------------------------------------------- */

  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href");

      if (!href || href === "#") return;

      var target;
      try {
        target = $(href);
      } catch (error) {
        return;
      }

      if (!target) return;

      event.preventDefault();

      var navHeight = nav ? nav.getBoundingClientRect().height : 0;
      var top = target.getBoundingClientRect().top +
        win.scrollY - navHeight - 12;

      win.scrollTo({
        top: Math.max(0, top),
        behavior: reducedMotion ? "auto" : "smooth"
      });

      if (history.replaceState) {
        history.replaceState(null, "", href);
      }

      if (menuIsOpen()) closeMenu(false);
    });
  });

  /* ---------------------------------------------------------
     4. Active navigation link
     --------------------------------------------------------- */

  var sectionLinks = $$(
    '.nav__links a[href^="#"], .nav__panel a[href^="#"]'
  );

  var sections = sectionLinks.map(function (link) {
    var href = link.getAttribute("href");
    try {
      return href && href.length > 1 ? $(href) : null;
    } catch (error) {
      return null;
    }
  }).filter(Boolean);

  if ("IntersectionObserver" in win && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          sectionLinks.forEach(function (link) {
            var active = link.getAttribute("href") ===
              "#" + entry.target.id;

            if (active) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-25% 0px -65% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------------------------------------------------------
     5. Scroll reveal
     --------------------------------------------------------- */

  var revealTargets = $$("[data-reveal]");

  function revealEverything() {
    revealTargets.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  if (
    reducedMotion ||
    !("IntersectionObserver" in win)
  ) {
    revealEverything();
  } else if (revealTargets.length) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.05
      }
    );

    revealTargets.forEach(function (element) {
      revealObserver.observe(element);
    });

    /* Ensure content never stays hidden indefinitely. */
    win.setTimeout(function () {
      revealEverything();
      revealObserver.disconnect();
    }, 3000);
  }

  /* ---------------------------------------------------------
     6. Portfolio search and filters
     Supports .work-search, .work-filter, .work-project
     --------------------------------------------------------- */

  var searchInput = $(".work-search");
  var filterButtons = $$(".work-filter");
  var projects = $$(".work-project");
  var noResults = $("[data-no-results]");

  var activeFilter = "all";
  var searchTerm = "";

  function getProjectCategory(project) {
    return (
      project.dataset.category ||
      project.dataset.filter ||
      "all"
    ).toLowerCase();
  }

  function filterProjects() {
    var visibleCount = 0;

    projects.forEach(function (project) {
      var category = getProjectCategory(project);
      var content = (
        project.textContent + " " +
        (project.dataset.search || "")
      ).toLowerCase();

      var matchesCategory =
        activeFilter === "all" ||
        category === activeFilter ||
        category.split(/\s+/).indexOf(activeFilter) !== -1;

      var matchesSearch =
        !searchTerm || content.indexOf(searchTerm) !== -1;

      var visible = matchesCategory && matchesSearch;

      project.hidden = !visible;

      if (visible) visibleCount++;
    });

    if (noResults) {
      noResults.hidden = visibleCount !== 0;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchTerm = searchInput.value.trim().toLowerCase();
      filterProjects();
    });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = (
        button.dataset.filter ||
        button.dataset.category ||
        button.textContent.trim()
      ).toLowerCase();

      filterButtons.forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });

      filterProjects();
    });
  });

  /* ---------------------------------------------------------
     7. Project detail toggles
     Use data-project-toggle="details-id"
     --------------------------------------------------------- */

  $$("[data-project-toggle]").forEach(function (button) {
    var targetId = button.getAttribute("data-project-toggle");
    var target = targetId ? $("#" + targetId) : null;

    if (!target) return;

    button.setAttribute(
      "aria-expanded",
      String(!target.hidden)
    );

    button.addEventListener("click", function () {
      var opening = target.hidden;

      target.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));

      var label = button.dataset.openLabel || "View details";
      var closeLabel = button.dataset.closeLabel || "Hide details";

      button.textContent = opening ? closeLabel : label;
    });
  });

  /* ---------------------------------------------------------
     8. Accessible image lightbox
     Supports buttons with .work-image-button
     --------------------------------------------------------- */

  var lightbox = null;
  var lightboxImage = null;
  var lightboxCaption = null;
  var lightboxClose = null;
  var lightboxItems = [];
  var lightboxIndex = 0;
  var lightboxOpener = null;

  function createLightbox() {
    lightbox = doc.createElement("dialog");
    lightbox.className = "dmgn-lightbox";
    lightbox.setAttribute("aria-label", "Image preview");

    lightbox.innerHTML =
      '<div class="dmgn-lightbox__inner">' +
        '<button class="dmgn-lightbox__close" type="button" ' +
          'aria-label="Close image preview">&times;</button>' +
        '<button class="dmgn-lightbox__prev" type="button" ' +
          'aria-label="Previous image">&#8592;</button>' +
        '<img class="dmgn-lightbox__image" alt="">' +
        '<button class="dmgn-lightbox__next" type="button" ' +
          'aria-label="Next image">&#8594;</button>' +
        '<p class="dmgn-lightbox__caption"></p>' +
      '</div>';

    doc.body.appendChild(lightbox);

    lightboxImage = $(".dmgn-lightbox__image", lightbox);
    lightboxCaption = $(".dmgn-lightbox__caption", lightbox);
    lightboxClose = $(".dmgn-lightbox__close", lightbox);

    lightboxClose.addEventListener("click", closeLightbox);

    $(".dmgn-lightbox__prev", lightbox).addEventListener(
      "click",
      function () {
        showLightboxImage(lightboxIndex - 1);
      }
    );

    $(".dmgn-lightbox__next", lightbox).addEventListener(
      "click",
      function () {
        showLightboxImage(lightboxIndex + 1);
      }
    );

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeLightbox();
    });
  }

  function getImageFromButton(button) {
    var image = $("img", button);
    if (image) return image;

    var source = button.dataset.fullImage ||
      button.dataset.image ||
      button.getAttribute("href");

    if (!source) return null;

    return {
      src: source,
      alt: button.dataset.alt || button.textContent.trim()
    };
  }

  function showLightboxImage(index) {
    if (!lightboxItems.length) return;

    lightboxIndex =
      (index + lightboxItems.length) % lightboxItems.length;

    var item = lightboxItems[lightboxIndex];
    var image = getImageFromButton(item);

    if (!image) return;

    lightboxImage.src = image.dataset &&
      (image.dataset.fullImage || image.dataset.src)
      ? (image.dataset.fullImage || image.dataset.src)
      : image.currentSrc || image.src;

    lightboxImage.alt = image.alt || "Project image";

    lightboxCaption.textContent =
      item.dataset.caption ||
      image.alt ||
      "";

    var controls = $$(".dmgn-lightbox__prev, .dmgn-lightbox__next", lightbox);
    controls.forEach(function (control) {
      control.hidden = lightboxItems.length < 2;
    });
  }

  function openLightbox(button) {
    if (!lightbox) createLightbox();

    lightboxItems = $$(".work-image-button").filter(function (item) {
      return !item.closest("[hidden]");
    });

    lightboxOpener = button;
    lightboxIndex = lightboxItems.indexOf(button);

    showLightboxImage(lightboxIndex);

    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }

    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;

    if (typeof lightbox.close === "function" && lightbox.open) {
      lightbox.close();
    } else {
      lightbox.removeAttribute("open");
    }

    lightboxImage.removeAttribute("src");

    if (lightboxOpener) {
      lightboxOpener.focus();
    }
  }

  $$(".work-image-button").forEach(function (button) {
    button.addEventListener("click", function (event) {
      var image = getImageFromButton(button);
      if (!image) return;

      event.preventDefault();
      openLightbox(button);
    });
  });

  doc.addEventListener("keydown", function (event) {
    if (!lightbox || !lightbox.open) return;

    if (event.key === "ArrowRight") {
      showLightboxImage(lightboxIndex + 1);
    } else if (event.key === "ArrowLeft") {
      showLightboxImage(lightboxIndex - 1);
    }
  });

  /* ---------------------------------------------------------
     9. Form validation and accessible feedback
     Does not fake a successful server submission.
     --------------------------------------------------------- */

  $$("form").forEach(function (form) {
    var status = $(".form-status", form);

    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        form.reportValidity();

        if (status) {
          status.textContent =
            "Please check the highlighted fields and try again.";
          status.setAttribute("role", "alert");
        }

        return;
      }

      if (status) {
        status.textContent = "Your form is being submitted…";
        status.setAttribute("role", "status");
      }
    });

    $$("input, textarea, select", form).forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.checkValidity()) {
          field.removeAttribute("aria-invalid");
        } else {
          field.setAttribute("aria-invalid", "true");
        }
      });
    });
  });

  /* ---------------------------------------------------------
     10. Copy-to-clipboard
     Add data-copy="text or email address" to a button.
     --------------------------------------------------------- */

  $$("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.dataset.copy;
      if (!value) return;

      function showCopied() {
        var original = button.dataset.originalLabel ||
          button.textContent;

        button.dataset.originalLabel = original;
        button.textContent = "Copied!";

        win.setTimeout(function () {
          button.textContent = original;
        }, 1800);
      }

      if (navigator.clipboard && win.isSecureContext) {
        navigator.clipboard.writeText(value).then(
          showCopied,
          function () {
            button.textContent = value;
          }
        );
      } else {
        var temporary = doc.createElement("textarea");
        temporary.value = value;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        doc.body.appendChild(temporary);
        temporary.select();

        try {
          doc.execCommand("copy");
          showCopied();
        } catch (error) {
          button.textContent = value;
        }

        temporary.remove();
      }
    });
  });

  /* ---------------------------------------------------------
     11. Automatic copyright year
     Add data-year to the year element.
     --------------------------------------------------------- */

  $$("[data-year]").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });

  /* ---------------------------------------------------------
     12. Back-to-top button
     Add data-back-to-top to a button or link.
     --------------------------------------------------------- */

  var backToTop = $("[data-back-to-top]");

  function updateBackToTop() {
    if (!backToTop) return;

    backToTop.hidden = win.scrollY < 500;
  }

  if (backToTop) {
    updateBackToTop();

    win.addEventListener("scroll", updateBackToTop, {
      passive: true
    });

    backToTop.addEventListener("click", function (event) {
      event.preventDefault();

      win.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* ---------------------------------------------------------
     13. Image loading fallback
     --------------------------------------------------------- */

  $$("img").forEach(function (image) {
    image.addEventListener("error", function () {
      image.classList.add("image-error");
      image.setAttribute("data-image-error", "true");
    });
  });

  /* ---------------------------------------------------------
     14. External links
     Open external links safely in a new tab when requested.
     --------------------------------------------------------- */

  $$('a[target="_blank"]').forEach(function (link) {
    var rel = (link.getAttribute("rel") || "")
      .split(/\s+/)
      .filter(Boolean);

    if (rel.indexOf("noopener") === -1) rel.push("noopener");
    if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");

    link.setAttribute("rel", rel.join(" "));
  });

  /* ---------------------------------------------------------
     15. Print support
     Reveal all animated content before printing.
     --------------------------------------------------------- */

  win.addEventListener("beforeprint", revealEverything);

})();
