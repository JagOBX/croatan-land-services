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
    home: "Tree Removal, Grading, Land Clearing & Demolition | Croatan Land Services",
    services: "Excavation, Demolition & Site Work | Croatan Land Services",
    about: "About Tyler Smith | Croatan Land Services",
    area: "Service Area in NC and Virginia | Croatan Land Services",
    faq: "Land Services FAQ | Croatan Land Services",
    estimate: "Request a Land Services Estimate | Croatan Land Services"
  };
  var descriptions = {
    home: "Veteran-owned and insured tree removal, grading, land clearing, and demolition from Croatan Land Services. Call (252) 202-2264.",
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

  function closeMenu(returnFocus) {
    if (!toggle || !nav) return;
    var wasOpen = nav.classList.contains("open");
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    if (returnFocus && wasOpen) toggle.focus();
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
    if (!document.getElementById("view-" + name)) return;
    views.forEach(function (id) {
      var view = document.getElementById("view-" + id);
      if (!view) return;
      var active = id === name;
      view.hidden = !active;
      view.classList.toggle("is-active", active);
    });

    document.querySelectorAll("[data-tab]").forEach(function (link) {
      var active = link.getAttribute("data-tab") === name;
      link.classList.toggle("active", active && !!link.closest(".nav"));
      if (link.closest(".nav") || link.closest(".site-footer") || link.classList.contains("brand") || link.closest(".mobile-bar")) {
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
    if (!document.getElementById("view-" + next)) {
      location.href = paths[next];
      return;
    }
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

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !nav || !nav.classList.contains("open")) return;
    closeMenu(true);
  });

  document.addEventListener("click", function (event) {
    if (!nav || !toggle || !nav.classList.contains("open")) return;
    if (event.target.closest("#site-nav") || event.target.closest(".nav-toggle")) return;
    closeMenu(true);
  });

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
  } else {
    var staticView = document.body.getAttribute("data-view");
    if (staticView && document.getElementById("view-" + staticView)) {
      showView(staticView, { focus: false, scroll: false });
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

  var adsId = "AW-18379118258";
  var adsTagRequested = false;

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }
  }

  function adsConfigLoaded() {
    var gtm = window.google_tag_manager;
    if (gtm && (gtm[adsId] || gtm.ads_pageview)) return true;
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      if ((scripts[i].src || "").indexOf(adsId) !== -1) return true;
    }
    if (window.performance && performance.getEntriesByType) {
      var entries = performance.getEntriesByType("resource");
      for (var j = 0; j < entries.length; j++) {
        if ((entries[j].name || "").indexOf("18379118258") !== -1) return true;
      }
    }
    return false;
  }

  function ensureAdsTag() {
    ensureGtag();
    if (adsTagRequested || adsConfigLoaded()) {
      adsTagRequested = true;
      return;
    }
    adsTagRequested = true;
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + adsId;
    document.head.appendChild(tag);
    window.gtag("js", new Date());
    window.gtag("config", adsId, { send_page_view: false });
  }

  function trackAdsConversion(label) {
    ensureAdsTag();
    window.gtag("event", "conversion", {
      send_to: adsId + "/" + label,
      transport_type: "beacon"
    });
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
    if (href.indexOf("sms:") === 0) {
      pushDataLayer({
        event: "sms_click",
        phone_number: "+12522022264",
        click_location: clickLocation(link)
      });
      trackAdsConversion("nZHSCNu36todELKt7LtE");
      return;
    }
    if (href.indexOf("mailto:") === 0) {
      pushDataLayer({ event: "email_click" });
      trackAdsConversion("mbC2CN636todELKt7LtE");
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
    var subject = "Estimate request from " + lead.name;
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

  // Paste the Featurable widget ID here. Leave it empty to use /reviews.json.
  var FEATURABLE_WIDGET_ID = "fb5ee11f-1d4b-459d-908d-5997fe97bfef";
  var FEATURABLE_ENDPOINT = "https://api.featurable.com/v1/widgets/";
  var REVIEW_TIMEOUT_MS = 3000;

  // Fallback reviews used until /reviews.json loads, and if that file cannot be read.
  // Only reviews with rating >= 4 and non-empty text are rendered.
  var reviews = [
    {
      name: "David T.",
      rating: 5,
      text: "Croatan Land Services performed site clearing and grading. Tyler has a great eye! Call him and let him know what you need and he will fix you up for a reasonable price!"
    },
    {
      name: "Jerrileigh S.",
      rating: 5,
      text: "Croatan Land Services were very professional, efficient, courteous and helpful. I highly recommend them for any property issues and improvements!"
    },
    {
      name: "Amanda R.",
      rating: 5,
      text: "Tyler did a great job getting rid of the giant dead tree in our backyard! He was affordable, friendly, and thorough. He even took the time to rehome some baby squirrels we found in the trunk. We highly recommend Croatan Land Services and will definitely use him again if needed in the future!"
    },
    {
      name: "Alison D.",
      rating: 5,
      text: "Our experience with Croatan Land Services was outstanding.  Tyler was professional, thorough, and communicated our choices clearly. We will definitely use them again."
    }
  ];

  var reviewController = null;

  function titleCase(word) {
    return String(word || "").split("-").map(function (part) {
      if (!part) return part;
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    }).join("-");
  }

  function shortName(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    if (parts.length === 1) return titleCase(parts[0]);
    var last = parts[parts.length - 1].replace(/\./g, "");
    if (!last) return titleCase(parts[0]);
    return titleCase(parts[0]) + " " + last.charAt(0).toUpperCase() + ".";
  }

  function ratingValue(value) {
    if (value && typeof value === "object" && value.value != null) value = value.value;
    if (typeof value === "number" && isFinite(value)) return value;
    var words = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
    if (typeof value === "string" && words[value]) return words[value];
    var number = Number(value);
    return isFinite(number) ? number : 0;
  }

  function reviewTime(review) {
    var value = review.createTime || review.updateTime || review.createdAt || review.date_added || review.date || "";
    var time = Date.parse(value);
    return isFinite(time) ? time : 0;
  }

  function usableReviews(list) {
    return (list || []).map(function (review) {
      var text = String(review.text || review.comment || "").trim();
      var name = shortName(review.name || (review.reviewer && review.reviewer.displayName) || (review.author && review.author.name) || "");
      return {
        name: name,
        rating: ratingValue(review.rating != null ? review.rating : review.starRating),
        text: text,
        time: review.time || reviewTime(review)
      };
    }).filter(function (review) {
      return review.rating >= 4 && review.text && review.name;
    }).sort(function (a, b) {
      return b.time - a.time;
    });
  }

  function setFeaturableBrand(show) {
    var brand = document.getElementById("featurable-brand");
    if (brand) brand.hidden = !show;
  }

  function fetchJson(url, timeoutMs) {
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = 0;
    var options = { credentials: "omit" };
    if (controller) options.signal = controller.signal;
    var request = fetch(url, options).then(function (response) {
      if (!response.ok) throw new Error("bad status");
      return response.json();
    });
    if (!timeoutMs) return request;
    return new Promise(function (resolve, reject) {
      timer = window.setTimeout(function () {
        if (controller) controller.abort();
        reject(new Error("timeout"));
      }, timeoutMs);
      request.then(function (data) {
        window.clearTimeout(timer);
        resolve(data);
      }, function (error) {
        window.clearTimeout(timer);
        reject(error);
      });
    });
  }

  function featurablePayload(data) {
    if (!data || data.success === false) return null;
    var widget = data.widget && typeof data.widget === "object" ? data.widget : null;
    if (data.isExampleReviews || (widget && widget.isExampleReviews)) return null;
    if (data.published === false || (widget && widget.published === false)) return null;
    var sourceReviews = data.reviews || (widget && widget.reviews) || [];
    var list = usableReviews(sourceReviews);
    if (!list.length) return null;
    var branding = true;
    if (data.config && data.config.showBranding === false) branding = false;
    if (widget && widget.showBranding === false) branding = false;
    if (widget && widget.config && widget.config.showBranding === false) branding = false;
    return {
      reviews: list,
      branding: branding
    };
  }

  function loadFallbackReviews() {
    return fetchJson("/reviews.json").then(function (data) {
      var list = usableReviews(data && data.reviews);
      if (!list.length) throw new Error("empty");
      return {
        reviews: list,
        branding: false
      };
    });
  }

  function loadReviews() {
    var widgetId = String(FEATURABLE_WIDGET_ID || "").trim();
    if (!widgetId) return loadFallbackReviews();
    return fetchJson(FEATURABLE_ENDPOINT + encodeURIComponent(widgetId), REVIEW_TIMEOUT_MS)
      .then(function (data) {
        var payload = featurablePayload(data);
        if (!payload) throw new Error("unusable");
        return payload;
      })
      .catch(function () {
        return loadFallbackReviews();
      });
  }

  function initReviews() {
    var carousel = document.getElementById("review-carousel");
    var viewport = document.getElementById("review-viewport");
    var dots = document.getElementById("review-dots");
    var prev = document.getElementById("review-prev");
    var next = document.getElementById("review-next");
    if (!carousel) return;

    var visible = usableReviews(reviews);
    if (!viewport || !dots || !prev || !next) return;
    if (!visible.length) {
      carousel.hidden = true;
    }

    var index = 0;
    var timer = 0;
    var busy = false;
    var hovering = false;
    var focused = false;
    var touching = false;
    var touchX = 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function slideMarkup(review) {
      var figure = document.createElement("figure");
      figure.className = "review-slide";
      var quote = document.createElement("blockquote");
      var quoteText = document.createElement("p");
      quoteText.textContent = review.text;
      quote.appendChild(quoteText);
      var caption = document.createElement("figcaption");
      var name = document.createElement("span");
      name.className = "review-name";
      name.textContent = review.name;
      var source = document.createElement("span");
      source.className = "review-source";
      source.textContent = "Google review";
      caption.appendChild(name);
      caption.appendChild(source);
      figure.appendChild(quote);
      figure.appendChild(caption);
      return figure;
    }

    function renderDots() {
      dots.textContent = "";
      visible.forEach(function (review, dotIndex) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "review-dot";
        button.setAttribute("aria-label", "Show review from " + review.name);
        button.setAttribute("aria-current", dotIndex === index ? "true" : "false");
        button.addEventListener("click", function () {
          show(dotIndex);
        });
        dots.appendChild(button);
      });
    }

    function fitViewport() {
      if (!viewport || !visible.length) return;
      var width = viewport.clientWidth;
      if (!width) return;
      var probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.position = "absolute";
      probe.style.left = "-10000px";
      probe.style.top = "0";
      probe.style.width = width + "px";
      probe.style.visibility = "hidden";
      probe.style.pointerEvents = "none";
      document.body.appendChild(probe);
      var slide = slideMarkup(visible[index] || visible[0]);
      probe.appendChild(slide);
      var slideHeight = Math.ceil(slide.getBoundingClientRect().height);
      document.body.removeChild(probe);
      if (!slideHeight) return;
      var styles = window.getComputedStyle(viewport);
      var extra = (parseFloat(styles.borderTopWidth) || 0) + (parseFloat(styles.borderBottomWidth) || 0);
      viewport.style.minHeight = (slideHeight + extra) + "px";
    }

    function paint(review) {
      viewport.textContent = "";
      viewport.appendChild(slideMarkup(review));
      Array.prototype.forEach.call(dots.children, function (button, dotIndex) {
        button.setAttribute("aria-current", dotIndex === index ? "true" : "false");
      });
      fitViewport();
    }

    function show(nextIndex) {
      if (busy || !visible.length) return;
      var total = visible.length;
      index = (nextIndex + total) % total;
      var current = viewport.querySelector(".review-slide");
      if (!current || reduceMotion.matches) {
        paint(visible[index]);
        restart();
        return;
      }
      busy = true;
      current.classList.add("is-leaving");
      window.setTimeout(function () {
        paint(visible[index]);
        var incoming = viewport.querySelector(".review-slide");
        incoming.classList.add("is-entering");
        window.requestAnimationFrame(function () {
          incoming.classList.remove("is-entering");
          busy = false;
        });
      }, 450);
      restart();
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    }

    function restart() {
      stop();
      if (reduceMotion.matches || hovering || focused || touching || document.hidden) return;
      timer = window.setInterval(function () {
        show(index + 1);
      }, 6000);
    }

    prev.addEventListener("click", function () {
      show(index - 1);
    });
    next.addEventListener("click", function () {
      show(index + 1);
    });
    carousel.addEventListener("mouseenter", function () {
      hovering = true;
      stop();
    });
    carousel.addEventListener("mouseleave", function () {
      hovering = false;
      restart();
    });
    carousel.addEventListener("focusin", function () {
      focused = true;
      stop();
    });
    carousel.addEventListener("focusout", function (event) {
      if (!carousel.contains(event.relatedTarget)) {
        focused = false;
        restart();
      }
    });
    carousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      }
    });
    viewport.addEventListener("touchstart", function (event) {
      touching = true;
      stop();
      touchX = event.changedTouches[0].clientX;
    }, { passive: true });
    viewport.addEventListener("touchend", function (event) {
      var delta = event.changedTouches[0].clientX - touchX;
      touching = false;
      if (Math.abs(delta) > 40) {
        show(delta < 0 ? index + 1 : index - 1);
      } else {
        restart();
      }
    });
    document.addEventListener("visibilitychange", restart);
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener("change", restart);
    }
    window.addEventListener("resize", fitViewport);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitViewport);
    }

    function replaceReviews(nextReviews) {
      var nextVisible = usableReviews(nextReviews);
      if (!carousel || !nextVisible.length) return;
      visible = nextVisible;
      index = 0;
      carousel.hidden = false;
      renderDots();
      paint(visible[0]);
      fitViewport();
      restart();
    }

    reviewController = {
      replaceReviews: replaceReviews
    };

    if (carousel && visible.length) {
      renderDots();
      paint(visible[0]);
      restart();
    }
  }

  function initSliders() {
    document.querySelectorAll("[data-ba]").forEach(function (root) {
      var frame = root.querySelector(".ba-frame");
      var clip = root.querySelector(".ba-clip");
      var before = clip && clip.querySelector("img");
      var range = root.querySelector(".ba-range");
      var handle = root.querySelector(".ba-handle");
      if (!frame || !clip || !before || !range || !handle) return;

      function syncWidth() {
        before.style.width = frame.clientWidth + "px";
      }

      function setValue(value) {
        var next = Math.max(0, Math.min(100, Number(value) || 0));
        clip.style.width = next + "%";
        handle.style.left = next + "%";
        range.value = String(next);
        range.setAttribute("aria-valuetext", next + "% before, " + (100 - next) + "% after");
      }

      range.addEventListener("input", function () {
        setValue(range.value);
      });
      window.addEventListener("resize", syncWidth);
      syncWidth();
      setValue(range.value);
    });
  }

  initReviews();
  initSliders();

  if (document.querySelector("#review-carousel")) {
    setFeaturableBrand(true);
    loadFallbackReviews().then(function (payload) {
      if (!payload || !reviewController) return;
      reviewController.replaceReviews(payload.reviews);
    }).catch(function () {});

    var liveReviewsStarted = false;
    function loadLiveReviews() {
      if (liveReviewsStarted) return;
      liveReviewsStarted = true;
      var widgetId = String(FEATURABLE_WIDGET_ID || "").trim();
      if (!widgetId) return;
      fetchJson(FEATURABLE_ENDPOINT + encodeURIComponent(widgetId), REVIEW_TIMEOUT_MS)
        .then(function (data) {
          var payload = featurablePayload(data);
          if (!payload || !reviewController) return;
          setFeaturableBrand(payload.branding !== false);
          reviewController.replaceReviews(payload.reviews);
        })
        .catch(function () {});
    }

    function scheduleLiveReviews() {
      var carousel = document.getElementById("review-carousel");
      var start = function () { loadLiveReviews(); };
      if (carousel && "IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
          if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
          observer.disconnect();
          start();
        }, { rootMargin: "480px 0px" });
        observer.observe(carousel);
      }
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(start, { timeout: 2500 });
      } else {
        window.setTimeout(start, 1200);
      }
    }

    if (document.readyState === "complete") scheduleLiveReviews();
    else window.addEventListener("load", scheduleLiveReviews);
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
