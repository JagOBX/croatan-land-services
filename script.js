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
  var lastMailto = "mailto:croatanlandservices@hotmail.com";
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
    home: "Excavation, Grading & Land Clearing | Croatan Land Services",
    services: "Excavation, Demolition & Site Work | Croatan Land Services",
    about: "About Tyler Smith | Croatan Land Services",
    area: "Service Area in NC and Virginia | Croatan Land Services",
    faq: "Land Services FAQ | Croatan Land Services",
    estimate: "Request a Land Services Estimate | Croatan Land Services"
  };
  var descriptions = {
    home: "Veteran-owned and insured excavation, grading, land clearing, tree removal, and demolition from Croatan Land Services. Call (252) 202-2264.",
    services: "Excavation, grading, land clearing, tree removal, stump grinding, demolition, gravel driveways, debris removal, and site preparation.",
    about: "Croatan Land Services LLC is a locally owned, veteran-owned and insured land services company based in Currituck County, owned by Tyler Smith.",
    area: "Croatan Land Services serves Currituck County, the Outer Banks, northeastern North Carolina, and portions of southeastern Virginia.",
    faq: "Answers from Croatan Land Services LLC on services, estimates, permits, deposits, payment, and the service area.",
    estimate: "Request an estimate from Croatan Land Services. A consultation fee may apply depending on location and complexity. Call (252) 202-2264."
  };
  var baseUrl = "https://croatanlandservices.com";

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
    var title = titles[name] || titles.home;
    var description = descriptions[name] || descriptions.home;
    document.title = title;
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
    setMeta("description", description);
    setMeta("og:url", url, "property");
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("twitter:title", title);
    setMeta("twitter:description", description);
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
    if (!document.getElementById("view-" + name)) return;
    event.preventDefault();
    goToView(name, true);
  });

  window.addEventListener("popstate", function () {
    if (!document.getElementById("view-home")) return;
    closeMenu();
    var next = viewFromLocation();
    if (!document.getElementById("view-" + next)) {
      location.reload();
      return;
    }
    showView(next, { focus: false });
  });

  window.addEventListener("hashchange", function () {
    if (!document.getElementById("view-home")) return;
    var hash = String(location.hash || "").replace(/^#/, "");
    if (!hash || hash === "main" || hash === "top") return;
    if (views.indexOf(hash) === -1) return;
    closeMenu();
    goToView(hash, true);
  });

  if (document.getElementById("view-home")) {
    var initial = viewFromLocation();
    var initialHash = String(location.hash || "").replace(/^#/, "");
    if (location.hash && location.hash !== "#main" && views.indexOf(initialHash) !== -1) {
      history.replaceState({ view: initial }, "", paths[initial]);
    }
    showView(initial, { focus: false, scroll: !location.hash || location.hash === "#main" });
    if (location.hash && location.hash !== "#main" && views.indexOf(initialHash) === -1) {
      var anchor = document.getElementById(initialHash);
      if (anchor) anchor.scrollIntoView({ block: "start" });
    }
  }

  function clickLocation(link) {
    if (link.closest(".mobile-bar")) return "sticky_bar";
    if (link.closest(".site-header, .topbar")) return "header";
    if (link.closest(".site-footer")) return "footer";
    if (link.closest(".hero")) return "hero";
    if (link.closest(".estimate, .contact-stack, .form-success, .estimate-intro")) return "contact";
    return "other";
  }

  function pushDataLayer(payload) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) {
      pushDataLayer({
        event: "phone_click",
        phone_number: "+12522022264",
        click_location: clickLocation(link)
      });
      return;
    }
    if (href.indexOf("mailto:") === 0) {
      pushDataLayer({ event: "email_click" });
    }
  });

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
      "mailto:croatanlandservices@hotmail.com?subject=" +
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

  function web3formsError(body) {
    if (body && body.message) return String(body.message);
    if (body && body.body && body.body.message) return String(body.body.message);
    if (body && body.error) return String(body.error);
    return "The form service did not confirm the submission.";
  }

  function buildWeb3FormsPayload(lead) {
    return {
      access_key: "4bd02644-2f51-40d1-99c1-20a333a22c38",
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      service: lead.services.join(", "),
      message: lead.details,
      location: lead.location,
      subject: "New estimate request - croatanlandservices.com",
      from_name: "Croatan Land Services Website",
      replyto: lead.email,
      botcheck: false
    };
  }

  function revealSuccess(lead, outcome, errorMessage) {
    lastMailto = buildMailto(lead);
    if (mailtoAgain) mailtoAgain.setAttribute("href", lastMailto);
    renderDetails(lead);
    if (mailtoAgain) mailtoAgain.hidden = false;

    if (outcome === "sent") {
      successKicker.textContent = "Request sent";
      successTitle.textContent = "Your estimate request was sent";
      successCopy.textContent = "The form service confirmed the submission to Croatan Land Services. You can still call if you want to talk now.";
    } else {
      successKicker.textContent = "Request did not go through";
      successTitle.textContent = "Please call or email so Tyler gets this";
      successCopy.textContent = (errorMessage || "The request didn't go through.") + " Call or send the prefilled email so Tyler receives the details.";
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
        botcheck: data.get("botcheck") === "on"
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
        showError("Please choose at least one service.");
        return;
      }

      var submit = form.querySelector('button[type="submit"]');
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending…";
      }

      if (lead.botcheck) {
        revealSuccess(lead, "error", "The request didn't go through.");
        if (submit) {
          submit.disabled = false;
          submit.textContent = "Send Estimate Request";
        }
        return;
      }

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(buildWeb3FormsPayload(lead))
      })
        .then(function (response) {
          return response.text().then(function (text) {
            var body = {};
            try {
              body = JSON.parse(text);
            } catch (error) {
              body = {};
            }
            if (body && body.success === true) {
              pushDataLayer({
                event: "estimate_form_submit",
                form_name: "estimate",
                service: lead.services.join(", ")
              });
              return { outcome: "sent" };
            }
            return { outcome: "error", message: web3formsError(body) };
          });
        })
        .then(function (result) {
          revealSuccess(lead, result.outcome, result.message);
        })
        .catch(function () {
          revealSuccess(lead, "error", "The form service could not be reached.");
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
