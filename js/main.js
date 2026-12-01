/* topaidates.com — main script */
{
  "use strict";

  // ---------- Mobile navigation ----------
  const burger = document.querySelector(".burger");

  burger?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // ---------- Current year ----------
  const year = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = year;
  });

  // ---------- Reveal on scroll ----------
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("is-in");
          observer.unobserve(target);
        }
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-in"));
  }

  // ---------- Cookie consent ----------
  const COOKIE_KEY = "tad_cookie_consent";
  const banner = document.getElementById("cookie");

  const getConsent = () => {
    try {
      return localStorage.getItem(COOKIE_KEY);
    } catch {
      return null;
    }
  };

  const setConsent = (value) => {
    try {
      localStorage.setItem(COOKIE_KEY, value);
    } catch {
      /* storage unavailable */
    }
  };

  // Analytics / pixels go here — runs only after the user accepts cookies.
  const loadOptionalScripts = () => {};

  if (banner) {
    const consent = getConsent();

    if (!consent) {
      setTimeout(() => banner.classList.add("is-visible"), 800);
    } else if (consent === "accepted") {
      loadOptionalScripts();
    }

    banner.addEventListener("click", ({ target }) => {
      const btn = target.closest("[data-cookie]");
      if (!btn) return;

      const { cookie: value } = btn.dataset;
      setConsent(value);
      banner.classList.remove("is-visible");
      if (value === "accepted") loadOptionalScripts();
    });
  }

  // ---------- Contact form (Web3Forms) ----------
  const form = document.getElementById("contact-form");
  const status = form?.querySelector(".form-status");

  const showStatus = (type, message) => {
    if (!status) return;
    status.className = `form-status ${type}`;
    status.textContent = message;
  };

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn?.setAttribute("disabled", "");

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.message);

      showStatus("ok", "Thank you! Your message has been sent. We'll get back to you soon.");
      form.reset();
    } catch {
      showStatus("err", "Sorry, something went wrong. Please try again later.");
    } finally {
      submitBtn?.removeAttribute("disabled");
    }
  });
}
