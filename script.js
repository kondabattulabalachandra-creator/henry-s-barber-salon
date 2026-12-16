/* ==========================================================================
   HENRY'S BARBER — Cinematic Interaction Script
   Dual theme toggle, preloader, mobile nav, scroll reveals,
   location filters, gallery lightbox, WhatsApp appointment flow.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Elements ---------- */
  const html = document.documentElement;
  const header = document.querySelector(".site-header");
  const preloader = document.getElementById("preloader");
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const mobilePanel = document.getElementById("mobile-nav");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-panel a");
  const navLinks = document.querySelectorAll(".main-nav a");
  const filterChips = document.querySelectorAll(".filter-chip");
  const locationCards = document.querySelectorAll(".location-card");
  const form = document.querySelector(".appointment-form form");
  const branchSelect = document.getElementById("branch");
  const citySelect = document.getElementById("city");
  const lightbox = document.getElementById("gallery-lightbox");
  const lboxClose = document.getElementById("lbox-close");
  const lboxPrev = document.getElementById("lbox-prev");
  const lboxNext = document.getElementById("lbox-next");
  const lboxImg = document.getElementById("lbox-img");
  const lboxCaption = document.getElementById("lbox-caption");
  const yearEl = document.getElementById("year");
  const mobileVisitBar = document.querySelector(".mobile-visit-bar");

  /* ---------- Current year ---------- */
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme system ---------- */
  const THEME_KEY = "hb-theme-v3";

  function getStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function setStoredTheme(t) {
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  function updateThemeIcon() {
    if (!themeToggle) return;
    const isIvory = html.getAttribute("data-theme") === "ivory";
    themeToggle.setAttribute("aria-checked", isIvory ? "true" : "false");
    themeToggle.setAttribute("aria-label", isIvory ? "Switch to dark theme" : "Switch to light theme");
  }

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme === "ivory" ? "ivory" : "obsidian");
    setStoredTheme(theme === "ivory" ? "ivory" : "obsidian");
    updateThemeIcon();
  }

  function initTheme() {
    const stored = getStoredTheme();
    applyTheme(stored === "obsidian" ? "obsidian" : "ivory");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = html.getAttribute("data-theme");
      applyTheme(current === "ivory" ? "obsidian" : "ivory");
    });
  }

  // Apply immediately so there is no flash of the wrong theme.
  initTheme();

  /* ---------- Header scroll behaviour ---------- */
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    if (scrolled) header.classList.add("scrolled");
    else header.classList.remove("scrolled");

    if (window.scrollY > lastScrollY && window.scrollY > 120) {
      header.classList.add("scrolling");
    } else {
      header.classList.remove("scrolling");
    }
    lastScrollY = window.scrollY;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    },
    { passive: true }
  );

  /* ---------- Preloader ---------- */
  function hidePreloader() {
    if (!preloader || preloader.classList.contains("done")) return;
    preloader.classList.add("done");
    document.body.style.overflow = "";
    setTimeout(() => {
      if (preloader && preloader.parentNode) {
        preloader.parentNode.removeChild(preloader);
      }
    }, 700);
  }

  // Hide as soon as the page is parsed; the CSS animation is a safety net
  // that removes the preloader even if this script ever fails.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(hidePreloader, 450));
  } else {
    setTimeout(hidePreloader, 450);
  }
  window.addEventListener("load", () => setTimeout(hidePreloader, 250));
  setTimeout(hidePreloader, 2000);

  /* ---------- Mobile navigation ---------- */
  if (menuToggle && mobilePanel) {
    let isOpen = false;

    function toggleMenu() {
      isOpen = !isOpen;
      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      mobilePanel.classList.toggle("is-open", isOpen);
      mobilePanel.setAttribute("aria-hidden", String(!isOpen));
      mobilePanel.inert = !isOpen;
      document.body.style.overflow = isOpen ? "hidden" : "";
      const spans = menuToggle.querySelectorAll("span");
      if (isOpen) {
        spans[0].style.transform = "translateY(9px) rotate(45deg)";
        spans[1].style.opacity = "0";
        spans[2].style.transform = "translateY(-9px) rotate(-45deg)";
        requestAnimationFrame(() => mobileNavLinks[0]?.focus({ preventScroll: true }));
      } else {
        spans[0].style.transform = "none";
        spans[1].style.opacity = "1";
        spans[2].style.transform = "none";
        menuToggle.focus({ preventScroll: true });
      }
    }

    menuToggle.addEventListener("click", toggleMenu);

    mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (isOpen) toggleMenu();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) toggleMenu();
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll("section[id]");
  function highlightNav() {
    const scrollPos = window.scrollY + 140;
    let current = null;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id = section.getAttribute("id");
      if (scrollPos >= top && scrollPos < bottom) current = id;
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#") && href.slice(1) === current) {
        link.classList.add("is-active");
      } else {
        link.classList.remove("is-active");
      }
    });
  }
  window.addEventListener("scroll", highlightNav, { passive: true });

  /* ---------- Location filter chips ---------- */
  if (filterChips.length && locationCards.length) {
    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const city = chip.getAttribute("data-city");

        filterChips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", active);
        });

        locationCards.forEach((card) => {
          const match = city === "all" || card.getAttribute("data-city") === city;
          card.style.display = match ? "block" : "none";
          if (match) {
            card.style.opacity = "0";
            card.style.transform = "translateY(20px)";
            requestAnimationFrame(() => {
              card.style.transition = "opacity 0.4s ease, transform 0.4s ease";
              card.style.opacity = "1";
              card.style.transform = "translateY(0)";
            });
          }
        });
      });
    });
  }

  /* ---------- Branch data for appointment form ---------- */
  const branches = {
    Hyderabad: [
      {
        name: "Hafeezpet",
        address:
          "Venkata Ramana Colony, Hafeezpet, Hyderabad, Telangana 500085",
        phone: "+91 89776 59444",
        tel: "+918977659444",
        hours: "Daily, 8 AM–10 PM",
        rating: "4.5",
        reviews: "447",
        instagram: "https://www.instagram.com/henrysbarber_hyd/",
        maps:
          "https://www.google.com/maps/search/?api=1&query=Henry's%20Barber%20Venkata%20Ramana%20Colony%20Hafeezpet%20Hyderabad",
      },
      {
        name: "Kompally",
        address:
          "Ground Floor, Shop 2, HT Road, Pedda Bashirabad, Meenakshi Estate, Kompally, Hyderabad, Telangana 500067",
        phone: null,
        tel: null,
        hours: "Daily, 8 AM–10 PM",
        rating: "4.4",
        reviews: "68",
        instagram: "https://www.instagram.com/henrysbarberkompally_/",
        maps:
          "https://www.google.com/maps/search/?api=1&query=Henry's%20Barber%20Kompally%20Hyderabad",
      },
      {
        name: "Gajularamaram",
        address:
          "Mallareddy Nagar Colony, Opposite Apollo Pharmacy, Prakasham Panthulu Nagar, Gajularamaram, Hyderabad, Telangana 500117",
        phone: null,
        tel: null,
        hours: "Listed as 24 hours — please verify",
        rating: null,
        reviews: null,
        instagram: "https://www.instagram.com/henrysbarber_hyd/",
        maps:
          "https://www.google.com/maps/search/?api=1&query=Henry's%20Barber%20Gajularamaram%20Hyderabad",
      },
    ],
    Bengaluru: [
      {
        name: "HSR Layout",
        address:
          "GMCC Group, 1st Floor, L-371, 5th Main Road, Sector 6, HSR Layout, Bengaluru, Karnataka 560102",
        phone: "+91 99513 55455",
        tel: "+919951355455",
        hours: "Daily, 10 AM–10 PM",
        rating: "4.7",
        reviews: "231",
        instagram: "https://www.instagram.com/henrysbarber_hsr/",
        maps:
          "https://www.google.com/maps/search/?api=1&query=Henry's%20Barber%20Unisex%20Salon%20HSR%20Layout%20Bengaluru",
      },
    ],
  };

  function populateBranches() {
    if (!branchSelect || !citySelect) return;
    const city = citySelect.value;
    const list = branches[city] || [];
    branchSelect.innerHTML = "";
    list.forEach((b) => {
      const opt = document.createElement("option");
      opt.value = b.name;
      opt.textContent = b.name;
      branchSelect.appendChild(opt);
    });
    updateBranchDetails(list[0] || null);
  }

  function updateBranchDetails(branch) {
    if (!branch || !form) return;
    form.dataset.branchName = branch.name;
    form.dataset.branchPhone = branch.tel || "";
    form.dataset.branchMaps = branch.maps;
    form.dataset.branchInstagram = branch.instagram;
  }

  if (citySelect && branchSelect) {
    citySelect.addEventListener("change", populateBranches);
    populateBranches();
  }

  /* ---------- Ladies' floor service preselect ---------- */
  const serviceSelect = document.getElementById("service");
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!serviceSelect) return;
      const wanted = link.getAttribute("data-service");
      if (wanted) serviceSelect.value = wanted;
    });
  });

  /* ---------- Appointment form submission ---------- */
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const city = document.getElementById("city").value;
      const branch = document.getElementById("branch").value;
      const service = document.getElementById("service").value;
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;
      const message = document.getElementById("message").value.trim();

      const b = (branches[city] || []).find((x) => x.name === branch);

      if (!b) {
        alert("Please select a valid branch.");
        return;
      }

      const msgLines = [
        "*Henry's Barber — Appointment Enquiry*",
        "",
        `*Branch:* ${b.name} (${city})`,
        `*Service:* ${service}`,
        `*Name:* ${name || "—"}`,
        `*Email:* ${email || "—"}`,
        `*Phone:* ${phone || "—"}`,
        `*Preferred date:* ${date || "—"}`,
        `*Preferred time:* ${time || "—"}`,
        `*Message:* ${message || "—"}`,
        "",
        "Please confirm availability and timing. Thank you!",
      ];

      const text = encodeURIComponent(msgLines.join("\n"));

      if (!b.tel) {
        const hint = form.querySelector(".form-hint");
        if (hint) {
          hint.textContent =
            "This branch does not have a public WhatsApp number yet. Please contact them through Instagram — we've opened their profile for you.";
        }
        if (b.instagram) window.open(b.instagram, "_blank", "noopener");
        return;
      }

      const waUrl = `https://wa.me/${b.tel.replace(/[^0-9]/g, "")}?text=${text}`;

      window.open(waUrl, "_blank", "noopener");

      form.reset();
      populateBranches();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = "Enquiry opened on WhatsApp";
      setTimeout(() => {
        btn.textContent = original;
      }, 2200);
    });
  }

  /* ---------- Gallery lightbox ---------- */
  const galleryItems = document.querySelectorAll(".gallery-item");
  let galleryImages = [];
  let currentIndex = 0;

  function buildGalleryList() {
    galleryImages = [];
    galleryItems.forEach((item, i) => {
      const img = item.querySelector("img");
      if (img) {
        galleryImages.push({
          src: img.src,
          alt: img.alt || "",
          caption:
            item.querySelector(".gallery-title")?.textContent ||
            item.querySelector(".gallery-category")?.textContent ||
            "",
        });
      }
    });
  }

  function openLightbox(index) {
    if (!lightbox || galleryImages.length === 0) return;
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lightbox.setAttribute("aria-hidden", "false");
  }

  function updateLightbox() {
    if (!lightbox) return;
    const item = galleryImages[currentIndex];
    lboxImg.src = item.src;
    lboxImg.alt = item.alt;
    lboxCaption.textContent = item.caption;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    lightbox.setAttribute("aria-hidden", "true");
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener("click", (e) => {
      // Let modifier-clicks open Instagram normally; a plain click opens
      // the full-screen viewer instead of leaving the page.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      buildGalleryList();
      openLightbox(i);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        buildGalleryList();
        openLightbox(i);
      }
    });
  });

  if (lboxClose) lboxClose.addEventListener("click", closeLightbox);
  if (lboxPrev)
    lboxPrev.addEventListener("click", () => {
      currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
      updateLightbox();
    });
  if (lboxNext)
    lboxNext.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % galleryImages.length;
      updateLightbox();
    });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      currentIndex = (currentIndex + 1) % galleryImages.length;
      updateLightbox();
    }
  });

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  function revealOnScroll() {
    const windowHeight = window.innerHeight;
    const elementVisible = 120;
    reveals.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top < windowHeight - elementVisible) {
        el.classList.add("is-visible");
      }
    });
  }
  window.addEventListener("scroll", revealOnScroll, { passive: true });
  revealOnScroll();

  /* ---------- Quiet parallax and magnetic appointment links ---------- */
  const heroPoster = document.getElementById("hero-poster");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (heroPoster && !motionPreference.matches && finePointer.matches) {
    let parallaxQueued = false;
    window.addEventListener("scroll", () => {
      if (parallaxQueued) return;
      parallaxQueued = true;
      window.requestAnimationFrame(() => {
        const shift = Math.min(window.scrollY * 0.12, 52);
        heroPoster.style.setProperty("--hero-parallax", `${shift}px`);
        parallaxQueued = false;
      });
    }, { passive: true });
  }

  if (!motionPreference.matches && finePointer.matches) {
    document.querySelectorAll(".hero-actions .btn, .site-header .nav-cta").forEach((link) => {
      link.addEventListener("pointermove", (event) => {
        const rect = link.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.08;
        link.style.setProperty("--mag-x", `${x.toFixed(1)}px`);
        link.style.setProperty("--mag-y", `${y.toFixed(1)}px`);
      });
      link.addEventListener("pointerleave", () => {
        link.style.setProperty("--mag-x", "0px");
        link.style.setProperty("--mag-y", "0px");
      });
    });
  }

  /* ---------- Mobile visit bar show after scroll ---------- */
  if (mobileVisitBar) {
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 400) {
          mobileVisitBar.classList.add("is-visible");
        } else {
          mobileVisitBar.classList.remove("is-visible");
        }
      },
      { passive: true }
    );
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        e.preventDefault();
        const headerOffset = window.matchMedia("(max-width: 900px)").matches ? 76 : 88;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: offsetPosition, behavior: reducedMotion ? "auto" : "smooth" });
        if (mobilePanel && mobilePanel.classList.contains("is-open") && menuToggle) {
          menuToggle.click();
        }
      }
    });
  });

  /* ---------- Init ---------- */
  function init() {
    const heroPoster = document.getElementById("hero-poster");
    if (heroPoster) heroPoster.classList.add("visible");
    revealOnScroll();
    populateBranches();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
