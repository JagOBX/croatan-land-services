(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var year = document.getElementById("year");
  var form = document.getElementById("estimate-form");
  var errorBox = document.getElementById("form-error");
  var success = document.getElementById("form-success");
  var resetBtn = document.getElementById("form-reset");
  var mailtoAgain = document.getElementById("mailto-again");
  var successKicker = document.getElementById("success-kicker");
  var successTitle = document.getElementById("success-title");
  var successCopy = document.getElementById("success-copy");
  var successDetails = document.getElementById("success-details");
  var lastMailto = "mailto:croatanlandservices@gmail.com";
  var views = ["home", "services", "about", "area", "faq", "estimate"];
  var paths = {
    home: "/",
    services: "/services",
    about: "/about",
    area: "/service-area",
    faq: "/faq",
    estimate: "/estimate"
  };
  var pathViews = {
    "/": "home",
    "/services": "services",
    "/about": "about",
    "/service-area": "area",
    "/faq": "faq",
    "/estimate": "estimate"
  };
  var titles = {
    home: "Croatan Land Services | Tree Removal, Grading, Clearing & Demolition | Currituck County & Outer Banks",
    services: "Services | Croatan Land Services",
    about: "About Tyler Smith | Croatan Land Services",
    area: "Service Area | Croatan Land Services",
    faq: "FAQ | Croatan Land Services",
    estimate: "Free Estimate | Croatan Land Services"
  };
  var baseUrl = "https://croatan-land-services.apps.grok.bot";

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
  }

  function currentPath() {
    var path = String(location.pathname || "/").replace(/\/+$/, "");
    return path || "/";
  }

  function viewFromLocation() {
    var hash = String(location.hash || "").replace(/^#/, "").replace(/^\//, "");
    if (hash && hash !== "main" && hash !== "top" && views.indexOf(hash) !== -1) {
      return hash;
    }
    return pathViews[currentPath()] || "home";
  }

  function setMeta(name, value, attr) {
    var selector = attr === "property"
      ? 'meta[property="' + name + '"]'
      : 'meta[name="' + name + '"]';
    var node = document.querySelector(selector);
    if (node) node.setAttribute("content", value);
  }

  function updateHead(name) {
    var url = baseUrl + paths[name];
    document.title = titles[name] || titles.home;
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
    setMeta("og:url", url, "property");
    setMeta("og:title", titles[name] || titles.home, "property");
  }

  function showView(name, options) {
    var settings = options || {};
    views.forEach(function (id) {
      var view = document.getElementById("view-" + id);
      var tab = document.getElementById("tab-" + id);
      if (!view) return;
      var active = id === name;
      view.hidden = !active;
      view.classList.toggle("is-active", active);
      if (tab) {
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle("active", active);
      }
    });

    document.querySelectorAll("[data-tab]").forEach(function (link) {
      var active = link.getAttribute("data-tab") === name;
      if (link.closest(".site-footer") || link.classList.contains("brand") || link.closest(".mobile-bar")) {
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    });

    updateHead(name);
    document.body.setAttribute("data-view", name);

    if (settings.scroll !== false) {
      scrollPageTop();
    }

    if (settings.focus) {
      var panel = document.getElementById("view-" + name);
      if (panel) panel.focus({ preventScroll: true });
    }
  }

  function goToView(name, push) {
    var next = views.indexOf(name) === -1 ? "home" : name;
    closeMenu();
    if (push && currentPath() !== paths[next]) {
      history.pushState({ view: next }, "", paths[next]);
    } else if (location.hash) {
      history.replaceState({ view: next }, "", paths[next]);
    }
    showView(next, { focus: true });
  }

  function focusCurrentContent() {
    var name = document.body.getAttribute("data-view") || viewFromLocation();
    var panel = document.getElementById("view-" + name) || document.getElementById("main");
    if (!panel) return;
    panel.focus({ preventScroll: true });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  if (nav) {
    nav.addEventListener("keydown", function (event) {
      var tabs = Array.prototype.slice.call(nav.querySelectorAll('[role="tab"]'));
      var index = tabs.indexOf(document.activeElement);
      if (index === -1) return;
      var next = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      goToView(tabs[next].getAttribute("data-tab"), true);
      tabs[next].focus();
    });
  }

  document.addEventListener("click", function (event) {
    var skip = event.target.closest("a.skip");
    if (skip) {
      event.preventDefault();
      focusCurrentContent();
      return;
    }

    var link = event.target.closest("a[data-tab]");
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    var name = link.getAttribute("data-tab");
    if (views.indexOf(name) === -1) return;
    event.preventDefault();
    goToView(name, true);
  });

  window.addEventListener("popstate", function () {
    closeMenu();
    showView(viewFromLocation(), { focus: false });
  });

  window.addEventListener("hashchange", function () {
    var hash = String(location.hash || "").replace(/^#/, "");
    if (!hash || hash === "main" || hash === "top") return;
    if (views.indexOf(hash) === -1) return;
    closeMenu();
    goToView(hash, true);
  });

  var initial = viewFromLocation();
  if (location.hash && location.hash !== "#main") {
    history.replaceState({ view: initial }, "", paths[initial]);
  }
  showView(initial, { focus: false, scroll: false });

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
    errorBox.focus({ preventScroll: false });
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isPhone(value) {
    return value.replace(/\D/g, "").length >= 10;
  }

  function buildMailto(lead) {
    var subject = "Free estimate request from " + lead.name;
    var body = [
      "Name: " + lead.name,
      "Phone: " + lead.phone,
      "Email: " + lead.email,
      "Service needed: " + lead.services.join(", "),
      "Property location: " + lead.location,
      "",
      "Project details:",
      lead.details
    ].join("\n");
    return (
      "mailto:croatanlandservices@gmail.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  function renderDetails(lead) {
    successDetails.innerHTML = "";
    [
      ["Name", lead.name],
      ["Phone", lead.phone],
      ["Email", lead.email],
      ["Service needed", lead.services.join(", ")],
      ["Property location", lead.location],
      ["Project details", lead.details]
    ].forEach(function (row) {
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = row[0];
      dd.textContent = row[1];
      successDetails.appendChild(dt);
      successDetails.appendChild(dd);
    });
  }

  function formSubmitSucceeded(body) {
    return Boolean(body) && (body.success === true || body.success === "true");
  }

  function buildFormSubmitPayload(lead) {
    return {
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      _replyto: lead.email,
      "Service needed": lead.services.join(", "),
      "Property location": lead.location,
      "Project details": lead.details,
      _subject: "New estimate request - Croatan Land Services",
      _template: "table",
      _captcha: "false",
      _honey: lead.honey || ""
    };
  }

  function revealSuccess(lead, delivered) {
    lastMailto = buildMailto(lead);
    if (mailtoAgain) mailtoAgain.setAttribute("href", lastMailto);
    renderDetails(lead);

    if (delivered) {
      successKicker.textContent = "Request sent";
      successTitle.textContent = "Your estimate request was sent";
      successCopy.textContent = "The form service confirmed the submission to Croatan Land Services. You can still call if you want to talk now.";
      if (mailtoAgain) mailtoAgain.hidden = false;
    } else {
      successKicker.textContent = "Request did not go through";
      successTitle.textContent = "Please call or email so Tyler gets this";
      successCopy.textContent = "The request didn't go through. Call or send the prefilled email so Tyler receives the details.";
      if (mailtoAgain) mailtoAgain.hidden = false;
    }

    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    success.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  if (form) {
    errorBox.setAttribute("tabindex", "-1");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearError();

      var data = new FormData(form);
      var lead = {
        name: String(data.get("name") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        email: String(data.get("email") || "").trim(),
        location: String(data.get("location") || "").trim(),
        details: String(data.get("details") || "").trim(),
        services: selectedServices(),
        honey: String(data.get("_honey") || "").trim()
      };

      if (!lead.name || !lead.phone || !lead.email || !lead.location || !lead.details) {
        showError("Please fill in your name, phone, email, property location, and project details.");
        return;
      }
      if (!isPhone(lead.phone)) {
        showError("Please enter a phone number with at least 10 digits.");
        return;
      }
      if (!isEmail(lead.email)) {
        showError("Please enter a valid email address.");
        return;
      }
      if (!lead.services.length) {
        showError("Please choose at least one service: tree removal, grading, land clearing, or demolition.");
        return;
      }

      var submit = form.querySelector('button[type="submit"]');
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      if (lead.honey) {
        revealSuccess(lead, false);
        if (submit) {
          submit.disabled = false;
          submit.textContent = "Send Estimate Request";
        }
        return;
      }

      fetch("https://formsubmit.co/ajax/croatanlandservices@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(buildFormSubmitPayload(lead))
      })
        .then(function (response) {
          return response.text().then(function (text) {
            var body = {};
            try {
              body = JSON.parse(text);
            } catch (error) {
              body = {};
            }
            return formSubmitSucceeded(body);
          });
        })
        .then(function (delivered) {
          revealSuccess(lead, delivered === true);
        })
        .catch(function () {
          revealSuccess(lead, false);
        })
        .then(function () {
          if (submit) {
            submit.disabled = false;
            submit.textContent = "Send Estimate Request";
          }
        });
    });
  }

  if (resetBtn && form && success) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      success.hidden = true;
      clearError();
      var nameField = form.querySelector('input[name="name"]');
      if (nameField) nameField.focus();
    });
  }
})();
