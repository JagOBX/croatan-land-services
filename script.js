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

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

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
      var location = String(data.get("location") || "").trim();
      var details = String(data.get("details") || "").trim();
      var services = selectedServices();

      if (!name || !phone || !email || !location || !details) {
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
        "Property location: " + location,
        "",
        "Project details:",
        details,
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
      window.requestAnimationFrame(function () {
        success.scrollIntoView({ behavior: "smooth", block: "start" });
      });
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
