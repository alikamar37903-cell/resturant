(() => {
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const topButton = document.querySelector(".back-to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const syncScrollState = () => {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 20);
    topButton?.classList.toggle("visible", y > 500);
    if (!reduceMotion) {
      document.querySelectorAll("[data-parallax]").forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          element.style.backgroundPosition = `center calc(50% + ${Math.round(rect.top * -0.07)}px)`;
        }
      });
    }
  };
  window.addEventListener("scroll", syncScrollState, { passive: true });
  syncScrollState();

  toggle?.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    nav?.classList.toggle("open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("open");
    document.body.classList.remove("nav-open");
  }));

  topButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" }));

  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  const pageLinks = document.querySelectorAll('a[href$=".html"], a[href*=".html#"]');
  pageLinks.forEach((link) => link.addEventListener("click", (event) => {
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
    event.preventDefault();
    document.body.classList.add("is-leaving");
    window.setTimeout(() => window.location.assign(destination.href), reduceMotion ? 0 : 350);
  }));

  const categoryLinks = document.querySelectorAll(".category-nav a");
  if (categoryLinks.length && "IntersectionObserver" in window) {
    const sections = [...categoryLinks].map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    const categoryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          categoryLinks.forEach((link) => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach((section) => categoryObserver.observe(section));
  }

  const form = document.querySelector(".contact-form");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const status = form.querySelector(".form-status");
    status.textContent = "Thanks for reaching out! This demo form is not connected yet — please call us for a reservation.";
    form.reset();
  });

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    });
  }
})();
