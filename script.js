(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var year = document.getElementById("year");
  var form = document.getElementById("estimate-form");
  var errorBox = document.getElementById("form-error");
  var success = document.getElementById("form-success");
  var resetBtn = document.getElementById("form-reset");
  var mailtoAgain = document.getElementById("mailto-again");
  var lastMailto = "mailto:croatanlandservices@gmail.com";
  var views = ["home", "services", "about", "area", "faq", "estimate"];
  var titles = {
    home: "Croatan Land Services | Tree Removal, Grading, Clearing & Demolition | Currituck County & Outer Banks",
    services: "Services | Croatan Land Services",
    about: "About Tyler Smith | Croatan Land Services",
    area: "Service Area | Croatan Land Services",
    faq: "FAQ | Croatan Land Services",
    estimate: "Free Estimate | Croatan Land Services"
  };

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  function closeMenu() {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  function scrollPageTop() {
    window.scrollTo(0, 0);
    window.requestAnimationFrame(function () {
      window.scrollTo(0, 0);
    });
    window.setTimeout(function () {
      window.scrollTo(0, 0);
    }, 0);
  }

  function viewFromHash() {
    var hash = String(location.hash || "").replace(/^#/, "").replace(/^\//, "");
    if (!hash || hash === "top" || hash === "main") return "home";
    if (views.indexOf(hash) !== -1) return hash;
    return "home";
  }

  function showView(name, options) {
    var settings = options || {};
    views.forEach(function (id) {
      var view = document.getElementById("view-" + id);
      if (!view) return;
      var active = id === name;
      view.hidden = !active;
      view.classList.toggle("is-active", active);
    });

    document.querySelectorAll("[data-tab]").forEach(function (link) {
      var active = link.getAttribute("data-tab") === name;
      link.classList.toggle("active", active);
      if (link.closest(".nav") || link.closest(".site-footer") || link.classList.contains("brand")) {
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    });

    document.title = titles[name] || titles.home;
    document.body.setAttribute("data-view", name);

    if (settings.scroll !== false) {
      scrollPageTop();
    }

    if (settings.focus) {
      var heading = document.querySelector("#view-" + name + " h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
  }

  function goToView(name, push) {
    var next = views.indexOf(name) === -1 ? "home" : name;
    var hash = "#" + next;
    closeMenu();
    if (push && location.hash !== hash) {
      location.hash = hash;
      return;
    }
    showView(next, { focus: true });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href^='#']");
    if (!link) return;
    var target = link.getAttribute("href").slice(1);
    if (target === "main") return;
    if (target === "top") target = "home";
    if (views.indexOf(target) === -1) return;
    event.preventDefault();
    goToView(target, true);
  });

  window.addEventListener("hashchange", function () {
    closeMenu();
    showView(viewFromHash(), { focus: false });
  });

  window.addEventListener("popstate", function () {
    closeMenu();
    showView(viewFromHash(), { focus: false });
  });

  if (!location.hash) {
    history.replaceState(null, "", "#home");
  }

  showView(viewFromHash(), { focus: false });
  window.addEventListener("load", scrollPageTop);
  window.addEventListener("pageshow", scrollPageTop);

  function selectedServices() {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="service"]:checked'),
      function (input) {
        return input.value;
      }
    );
  }

  function showError(message) {
    errorBox.hidden = false;
    errorBox.textContent = message;
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isPhone(value) {
    var digits = value.replace(/\D/g, "");
    return digits.length >= 10;
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearError();

      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var phone = String(data.get("phone") || "").trim();
      var email = String(data.get("email") || "").trim();
      var locationValue = String(data.get("location") || "").trim();
      var details = String(data.get("details") || "").trim();
      var services = selectedServices();

      if (!name || !phone || !email || !locationValue || !details) {
        showError("Please fill in your name, phone, email, property location, and project details.");
        return;
      }
      if (!isPhone(phone)) {
        showError("Please enter a phone number with at least 10 digits.");
        return;
      }
      if (!isEmail(email)) {
        showError("Please enter a valid email address.");
        return;
      }
      if (!services.length) {
        showError("Please choose at least one service: tree removal, grading, land clearing, or demolition.");
        return;
      }

      var subject = "Free estimate request from " + name;
      var body = [
        "Name: " + name,
        "Phone: " + phone,
        "Email: " + email,
        "Service needed: " + services.join(", "),
        "Property location: " + locationValue,
        "",
        "Project details:",
        details
      ].join("\n");

      lastMailto =
        "mailto:croatanlandservices@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      if (mailtoAgain) {
        mailtoAgain.setAttribute("href", lastMailto);
      }

      window.location.href = lastMailto;
      form.hidden = true;
      success.hidden = false;
      scrollPageTop();
    });
  }

  if (resetBtn && form && success) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      success.hidden = true;
      clearError();
    });
  }
})();
