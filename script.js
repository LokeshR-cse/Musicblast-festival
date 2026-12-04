(() => {
  "use strict";

  // Target festival start date: August 14, 2027 at 16:00 local time
  const FESTIVAL_START = new Date("2027-08-14T16:00:00").getTime();

  const PASS_PRICES = {
    "General Admission": 149,
    "VIP Backstage": 299,
    "3-Day Camping": 379,
  };

  const STORAGE_KEY = "musicblast_registration";

  function padTwo(num) {
    return String(num).padStart(2, "0");
  }

  // 1. Live Countdown Timer
  function initCountdown() {
    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");
    const statusEl = document.getElementById("countdown-status");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
      return;
    }

    function updateTimer() {
      const now = Date.now();
      const diff = FESTIVAL_START - now;

      if (diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        if (statusEl) {
          statusEl.textContent = "MusicBlast 2027 Is Live Now!";
        }
        return false;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = padTwo(days);
      hoursEl.textContent = padTwo(hours);
      minutesEl.textContent = padTwo(minutes);
      secondsEl.textContent = padTwo(seconds);
      return true;
    }

    if (updateTimer()) {
      const intervalId = setInterval(() => {
        if (!updateTimer()) {
          clearInterval(intervalId);
        }
      }, 1000);
    }
  }

  // 2. Pass Selection Quick Buttons & Total Preview
  function initPassSelector() {
    const tierSelect = document.getElementById("pass-tier");
    const qtyInput = document.getElementById("quantity");
    const totalEl = document.getElementById("order-total");
    const passButtons = document.querySelectorAll(".select-pass-btn");

    if (!tierSelect || !qtyInput || !totalEl) {
      return;
    }

    function updateOrderTotal() {
      const price = PASS_PRICES[tierSelect.value] || 149;
      const qty = Math.min(6, Math.max(1, Number.parseInt(qtyInput.value, 10) || 1));
      totalEl.textContent = `$${(price * qty).toFixed(2)}`;
    }

    passButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tier = btn.getAttribute("data-tier");
        if (tier && PASS_PRICES[tier]) {
          tierSelect.value = tier;
          updateOrderTotal();
          const registerSection = document.getElementById("register");
          if (registerSection) {
            registerSection.scrollIntoView({ behavior: "smooth" });
          }
          const nameInput = document.getElementById("full-name");
          if (nameInput) {
            nameInput.focus({ preventScroll: true });
          }
        }
      });
    });

    tierSelect.addEventListener("change", updateOrderTotal);
    qtyInput.addEventListener("input", updateOrderTotal);
    updateOrderTotal();
  }

  // 3. Registration Form Validation & Redirect to Confirmation Page
  function initRegistrationForm() {
    const form = document.getElementById("registration-form");
    if (!form) {
      return;
    }

    const fullNameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const ageInput = document.getElementById("age");
    const quantityInput = document.getElementById("quantity");
    const tierSelect = document.getElementById("pass-tier");
    const genreSelect = document.getElementById("genre");
    const termsCheckbox = document.getElementById("terms");
    const summaryAlert = document.getElementById("form-summary-error");

    const validators = {
      "full-name": () => {
        const val = fullNameInput.value.trim();
        if (val.length < 2) {
          return "Please enter your full name (at least 2 characters).";
        }
        if (!/^[a-zA-Z\s'.-]+$/.test(val)) {
          return "Name should only contain letters, spaces, apostrophes, or hyphens.";
        }
        return "";
      },
      email: () => {
        const val = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(val)) {
          return "Please enter a valid email address (e.g., alex@example.com).";
        }
        return "";
      },
      phone: () => {
        const digits = phoneInput.value.replace(/\D/g, "");
        if (digits.length < 10 || digits.length > 15) {
          return "Please enter a valid phone number with 10 to 15 digits.";
        }
        return "";
      },
      age: () => {
        const ageVal = Number.parseInt(ageInput.value, 10);
        if (Number.isNaN(ageVal) || ageVal < 18 || ageVal > 120) {
          return "Attendees must be between 18 and 120 years old.";
        }
        return "";
      },
      quantity: () => {
        const qtyVal = Number.parseInt(quantityInput.value, 10);
        if (Number.isNaN(qtyVal) || qtyVal < 1 || qtyVal > 6) {
          return "You can register between 1 and 6 passes per booking.";
        }
        return "";
      },
      "pass-tier": () => {
        if (!PASS_PRICES[tierSelect.value]) {
          return "Please select a valid festival pass tier.";
        }
        return "";
      },
      terms: () => {
        if (!termsCheckbox.checked) {
          return "You must confirm the age & festival guidelines checkbox.";
        }
        return "";
      },
    };

    function setFieldError(fieldId, message) {
      const inputEl = document.getElementById(fieldId);
      const errorEl = document.getElementById(`error-${fieldId}`);
      if (errorEl) {
        errorEl.textContent = message;
      }
      if (inputEl) {
        if (message) {
          inputEl.classList.add("input-error");
          inputEl.setAttribute("aria-invalid", "true");
          if (errorEl) {
            inputEl.setAttribute("aria-describedby", errorEl.id);
          }
        } else {
          inputEl.classList.remove("input-error");
          inputEl.removeAttribute("aria-invalid");
        }
      }
    }

    function validateField(fieldId) {
      const message = validators[fieldId] ? validators[fieldId]() : "";
      setFieldError(fieldId, message);
      return message === "";
    }

    // Live validation feedback after user interacts with a field
    Object.keys(validators).forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (!el) return;
      const eventName = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "blur";
      el.addEventListener(eventName, () => validateField(fieldId));
      if (el.type !== "checkbox" && el.tagName !== "SELECT") {
        el.addEventListener("input", () => {
          if (el.classList.contains("input-error")) {
            validateField(fieldId);
          }
        });
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalidEl = null;
      let allValid = true;

      Object.keys(validators).forEach((fieldId) => {
        const valid = validateField(fieldId);
        if (!valid) {
          allValid = false;
          if (!firstInvalidEl) {
            firstInvalidEl = document.getElementById(fieldId);
          }
        }
      });

      if (!allValid) {
        if (summaryAlert) {
          summaryAlert.hidden = false;
        }
        if (firstInvalidEl) {
          firstInvalidEl.focus();
        }
        return;
      }

      if (summaryAlert) {
        summaryAlert.hidden = true;
      }

      const quantity = Number.parseInt(quantityInput.value, 10);
      const unitPrice = PASS_PRICES[tierSelect.value];
      const total = unitPrice * quantity;
      const bookingRef = `MB27-${Math.floor(1000 + Math.random() * 9000)}`;

      const registrationData = {
        ref: bookingRef,
        fullName: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        age: Number.parseInt(ageInput.value, 10),
        passTier: tierSelect.value,
        quantity,
        total: `$${total.toFixed(2)}`,
        genre: genreSelect ? genreSelect.value : "Electronic / EDM",
      };

      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(registrationData));
      } catch (_err) {
        // Ignore storage errors; query string fallback still carries the payload.
      }

      const params = new URLSearchParams({
        ref: registrationData.ref,
        name: registrationData.fullName,
        email: registrationData.email,
        phone: registrationData.phone,
        tier: registrationData.passTier,
        qty: String(registrationData.quantity),
        total: registrationData.total,
        genre: registrationData.genre,
      });

      window.location.href = `confirm.html?${params.toString()}`;
    });
  }

  // 4. Confirmation Page Hydration
  function initConfirmationPage() {
    const confirmCard = document.getElementById("confirmation-card");
    const emptyCard = document.getElementById("no-registration");
    if (!confirmCard || !emptyCard) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    let data = null;

    if (params.has("ref") && params.has("name")) {
      data = {
        ref: params.get("ref"),
        fullName: params.get("name"),
        email: params.get("email") || "—",
        phone: params.get("phone") || "—",
        passTier: params.get("tier") || "General Admission",
        quantity: params.get("qty") || "1",
        total: params.get("total") || "$149.00",
        genre: params.get("genre") || "Electronic / EDM",
      };
    } else {
      try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          data = JSON.parse(stored);
        }
      } catch (_err) {
        data = null;
      }
    }

    if (!data || !data.fullName) {
      emptyCard.hidden = false;
      confirmCard.hidden = true;
      return;
    }

    document.getElementById("conf-ref").textContent = data.ref;
    document.getElementById("conf-name").textContent = data.fullName;
    document.getElementById("conf-email").textContent = data.email;
    document.getElementById("conf-phone").textContent = data.phone;
    document.getElementById("conf-tier").textContent = data.passTier;
    document.getElementById("conf-qty").textContent = `${data.quantity} Pass${Number(data.quantity) > 1 ? "es" : ""}`;
    document.getElementById("conf-total").textContent = data.total;
    document.getElementById("conf-genre").textContent = data.genre;
    document.getElementById("conf-barcode-text").textContent = `${data.ref}-PASS-VERIFIED`;

    confirmCard.hidden = false;
    emptyCard.hidden = true;

    const printBtn = document.getElementById("print-pass-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCountdown();
    initPassSelector();
    initRegistrationForm();
    initConfirmationPage();
  });
})();
