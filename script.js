/* ============================================================
   ICBLL-2026 — Clean Static JavaScript Engine
   Handles: Language toggling, countdown, mobile menu, sticky bar.
============================================================ */

(function () {
  "use strict";

  const LANG_KEY = "icbllc_lang";

  /* ── Language Control ───────────────────────────────────── */
  function initLangToggle() {
    document.getElementById("lang-en")?.addEventListener("click", () => {
      localStorage.setItem(LANG_KEY, "en");
      updateLangControls("en");
    });
    document.getElementById("lang-bn")?.addEventListener("click", () => {
      localStorage.setItem(LANG_KEY, "bn");
      updateLangControls("bn");
    });
  }

  function updateLangControls(lang) {
    const html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("data-lang", lang);
    
    // Toggle body class for CSS visibility
    document.body.classList.toggle("lang-en-active", lang === "en");

    const enBtn = document.getElementById("lang-en");
    const bnBtn = document.getElementById("lang-bn");
    if (!enBtn || !bnBtn) return;
    const isEn = lang === "en";
    enBtn.setAttribute("aria-pressed", String(isEn));
    bnBtn.setAttribute("aria-pressed", String(!isEn));
    enBtn.classList.toggle("is-active", isEn);
    bnBtn.classList.toggle("is-active", !isEn);
  }

  function getInitialLang() {
    // 1. Check URL query param (?lang=en or ?lang=bn)
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang === 'en' || urlLang === 'bn') {
      localStorage.setItem(LANG_KEY, urlLang);
      return urlLang;
    }
    
    // 2. Check URL hash (#en or #bn)
    const hashLang = window.location.hash.substring(1);
    if (hashLang === 'en' || hashLang === 'bn') {
      localStorage.setItem(LANG_KEY, hashLang);
      return hashLang;
    }

    // 3. Fallback to LocalStorage
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === "en" || stored === "bn") return stored;
    } catch (_) {}
    
    // 4. Default to Bengali
    return "bn";
  }

  /* ── Mobile Menu ────────────────────────────────────────── */
  function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const nav    = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("hidden");
      nav.classList.toggle("hidden");
      toggle.setAttribute("aria-expanded", String(!open));
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => nav.classList.add("hidden"))
    );
  }

  /* ── Countdown Timer ────────────────────────────────────── */
  function toBn(numStr) {
    const lang = document.documentElement.getAttribute("data-lang") || "bn";
    if (lang === "bn") {
      return String(numStr).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    }
    return String(numStr);
  }

  function initCountdown() {
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");
    if (!dEl || !hEl || !mEl || !sEl) return;

    const target = new Date("2026-11-27T08:00:00+06:00").getTime();

    function update() {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        dEl.textContent = toBn("00");
        hEl.textContent = toBn("00");
        mEl.textContent = toBn("00");
        sEl.textContent = toBn("00");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      dEl.textContent = toBn(String(days).padStart(2, "0"));
      hEl.textContent = toBn(String(hours).padStart(2, "0"));
      mEl.textContent = toBn(String(mins).padStart(2, "0"));
      sEl.textContent = toBn(String(secs).padStart(2, "0"));
    }
    update();
    setInterval(update, 1000);
  }

  /* ── Scroll Reveal ──────────────────────────────────────── */
  function initScrollReveal() {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  }

  /* ── Sticky Deadline Bar ────────────────────────────────── */
  function initStickyBar() {
    const bar   = document.getElementById("deadline-sticky-bar");
    const close = document.getElementById("deadline-bar-close");
    if (!bar) return;

    const DEADLINE = new Date("2027-01-14T23:59:59+06:00").getTime();
    if (Date.now() > DEADLINE) return;
    if (sessionStorage.getItem("icbllc_bar_dismissed") === "1") return;

    setTimeout(() => bar.classList.add("visible"), 2200);

    close?.addEventListener("click", () => {
      bar.classList.remove("visible");
      sessionStorage.setItem("icbllc_bar_dismissed", "1");
    });
  }

  /* ── Nav Scroll Effect ──────────────────────────────────── */
  function initNavScroll() {
    const nav = document.getElementById("site-header");
    if (!nav) return;
    const handler = () => {
      if (window.scrollY > 20) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    };
    window.addEventListener("scroll", handler, { passive: true });
    handler();
  }

  /* ── Active Nav Highlight ───────────────────────────────── */
  function initActiveNav() {
    const sections = document.querySelectorAll("section[id], header[id]");
    const navLinks = document.querySelectorAll("#site-header .nav-link[href^='#']");
    if (!sections.length || !navLinks.length) return;

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navLinks.forEach((a) => {
              const match = a.getAttribute("href") === "#" + e.target.id;
              a.classList.toggle("active", match);
            });
          }
        }),
      { rootMargin: "-40% 0px -40% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ── Speaker Bio Modal ──────────────────────────────────── */
  const SPEAKERS_DATA = [
    {
      name_bn: "প্রফেসর ড. সৈয়দ আজিজুল হক",
      name_en: "Prof. Dr. Syed Azizul Huq",
      aff_bn: "মুখ্য আলোচক · অধ্যাপক (অবসরপ্রাপ্ত), বাংলা বিভাগ, ঢাকা বিশ্ববিদ্যালয়",
      aff_en: "Conference Theme Speaker · Professor (Retired), Dept. of Bangla, University of Dhaka",
      img: "assets/images/speakers/speaker_1_v2.jpg",
      topic_bn: "মুসলিম সাহিত্য সমাজ ও নজরুল : মুক্তচিন্তার পথযাত্রী",
      topic_en: "Muslim Sahitya Samaj & Nazrul: Wayfarers of Free Thought",
      bio_bn: "উদ্বোধনী অধিবেশনের মূল বিষয়বক্তা। বাংলা প্রবন্ধ, সাহিত্য সমালোচনা এবং কাজী নজরুল ইসলাম ও মুসলিম সাহিত্য সমাজের বুদ্ধির মুক্তি আন্দোলন বিষয়ে দীর্ঘ গবেষণা অভিজ্ঞতাসম্পন্ন বিশিষ্ট শিক্ষাবিদ।",
      bio_en: "Conference Theme Speaker at the Inaugural Ceremony. Distinguished scholar specializing in Bangla literary criticism, Kazi Nazrul Islam, and the intellectual emancipation movement of Muslim Sahitya Samaj."
    },
    {
      name_bn: "প্রফেসর ড. বরুণকুমার চক্রবর্তী",
      name_en: "Prof. Dr. Barunkumar Chakraborty",
      aff_bn: "বিশেষ অতিথি ও মূল বক্তা · ইমেরিটাস অধ্যাপক, রবীন্দ্রভারতী বিশ্ববিদ্যালয়, কলকাতা, ভারত",
      aff_en: "Guest of Honour & Keynote Speaker · Professor Emeritus, Rabindra Bharati University, Kolkata, India",
      img: "assets/images/speakers/speaker_3_v2.png",
      topic_bn: "শতবর্ষে মুসলিম সাহিত্য সমাজ ও সিলেটে নজরুল: মুক্তচিন্তা ও দ্রোহের উত্তরাধিকার",
      topic_en: "The Centenary of the Muslim Sahitya Samaj and Nazrul in Sylhet: The Legacy of Intellectual Freedom and Resistance",
      bio_bn: "বাঙালির লোকসংস্কৃতি ও বাংলা সাহিত্যের প্রথিতযশা গবেষক। রবীন্দ্রভারতী বিশ্ববিদ্যালয়ের ইমেরিটাস অধ্যাপক এবং কল্যাণী বিশ্ববিদ্যালয়ের লোকসংস্কৃতি বিভাগের সাবেক অধ্যাপক ও প্রধান।",
      bio_en: "Renowned authority on Bengali folklore and literature. Professor Emeritus at Rabindra Bharati University and former Head of the Department of Folklore, University of Kalyani, India."
    },
    {
      name_bn: "প্রফেসর ড. মোহাম্মদ আজম",
      name_en: "Prof. Dr. Mohammad Azam",
      aff_bn: "মূল প্রবন্ধ উপস্থাপক · অধ্যাপক, বাংলা বিভাগ, ঢাকা বিশ্ববিদ্যালয় ও মহাপরিচালক, বাংলা একাডেমি",
      aff_en: "Keynote Speaker · Professor, Dept. of Bangla, University of Dhaka & Director General, Bangla Academy",
      img: "assets/images/speakers/speaker_2.png",
      topic_bn: "মুসলিম সাহিত্য সমাজ ও নজরুল : অন্বয় আর দূরন্বয়ের সন্ধানে",
      topic_en: "Muslim Sahitya Samaj & Nazrul: In Search of Affinities and Divergences",
      bio_bn: "বাংলাদেশের খ্যাতিমান গবেষক, প্রাবন্ধিক ও চিন্তক। ঢাকা বিশ্ববিদ্যালয়ের বাংলা বিভাগের অধ্যাপক এবং বাংলা একাডেমির বর্তমান মহাপরিচালক।",
      bio_en: "Eminent Bangladeshi researcher, essayist, and critic. Professor in the Department of Bangla at the University of Dhaka and Director General of Bangla Academy."
    },
    {
      name_bn: "প্রফেসর ড. সুমিতা চক্রবর্তী",
      name_en: "Prof. Dr. Sumita Chakraborty",
      aff_bn: "মূল প্রবন্ধ উপস্থাপক · অধ্যাপক (অবসরপ্রাপ্ত), বাংলা বিভাগ, বর্ধমান বিশ্ববিদ্যালয়, ভারত",
      aff_en: "Keynote Speaker · Professor (Retired), Dept. of Bengali, University of Burdwan, India",
      img: "assets/images/speakers/speaker_5_v2.png",
      topic_bn: "মুসলিম সাহিত্য সমাজ, মুক্তচিন্তা, সিলেট ও নজরুল ইসলাম",
      topic_en: "Muslim Sahitya Samaj, Free Thought, Sylhet and Nazrul Islam",
      bio_bn: "বাংলা কবিতা, আধুনিক সাহিত্য ও সাংস্কৃতিক ইতিহাস বিষয়ে খ্যাতনামা গবেষক এবং ভারতের বর্ধমান বিশ্ববিদ্যালয়ের বাংলা বিভাগের অবসরপ্রাপ্ত অধ্যাপক।",
      bio_en: "Distinguished scholar of modern Bengali poetry and literary history, and retired Professor of Bengali at the University of Burdwan, India."
    },
    {
      name_bn: "প্রফেসর ড. বেলা দাস",
      name_en: "Prof. Dr. Bela Das",
      aff_bn: "মূল প্রবন্ধ উপস্থাপক · অধ্যাপক, বাংলা বিভাগ, আসাম বিশ্ববিদ্যালয়, শিলচর, ভারত",
      aff_en: "Keynote Speaker · Professor, Dept. of Bengali, Assam University, Silchar, India",
      img: "assets/images/speakers/speaker_4.png",
      topic_bn: "সামাজিক ও সাংস্কৃতিক ঐক্য : নজরুল চিন্তার উত্তরাধিকার (সিলেটে নজরুল ও অসাম্প্রদায়িক চেতনা)",
      topic_en: "Social & Cultural Unity: The Legacy of Nazrul's Thought",
      bio_bn: "আসাম বিশ্ববিদ্যালয়, শিলচরের বাংলা বিভাগের অধ্যাপক। নজরুল-চিন্তা, উত্তর-পূর্ব ভারতের বাংলা সাহিত্য ও প্রান্তিক মানুষের জীবনসংগ্রাম বিষয়ে বিশিষ্ট গবেষক।",
      bio_en: "Professor in the Department of Bengali at Assam University, Silchar, specializing in Nazrul studies, regional Bangla literature, and subaltern perspectives."
    },
    {
      name_bn: "খিলখিল কাজী",
      name_en: "Khilkhil Kazi",
      aff_bn: "বিশেষ অতিথি · প্রখ্যাত সংগীতশিল্পী, সাংস্কৃতিক সংগঠক ও নজরুল-নাতনি",
      aff_en: "Guest of Honour · Renowned Artist, Cultural Organiser & Granddaughter of National Poet Kazi Nazrul Islam",
      img: "assets/images/speakers/speaker_6.png",
      topic_bn: "নজরুলের জীবনদর্শন ও সংগীতের উত্তরাধিকার",
      topic_en: "The Legacy of Kazi Nazrul Islam's Music and Philosophy",
      bio_bn: "জাতীয় কবি কাজী নজরুল ইসলামের পৌত্রী, বিশিষ্ট নজরুল-সংগীতশিল্পী ও সাংস্কৃতিক সংগঠক। উদ্বোধনী অধিবেশনে বিশেষ অতিথি হিসেবে বক্তব্য প্রদান করেন।",
      bio_en: "Granddaughter of National Poet Kazi Nazrul Islam, celebrated Nazrul Sangeet artist, and cultural organiser who graced the Inaugural Ceremony as Guest of Honour."
    }
  ];

  function initSpeakerModal() {
    const modal = document.getElementById("speaker-bio-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    if (!modal) return;

    function openSpeaker(id) {
      const sp = SPEAKERS_DATA[id];
      if (!sp) return;
      const isEn = document.documentElement.getAttribute("data-lang") === "en";
      document.getElementById("modal-speaker-name").textContent = isEn ? sp.name_en : sp.name_bn;
      document.getElementById("modal-speaker-affiliation").textContent = isEn ? sp.aff_en : sp.aff_bn;
      document.getElementById("modal-speaker-topic").textContent = isEn ? sp.topic_en : sp.topic_bn;
      document.getElementById("modal-speaker-bio").textContent = isEn ? sp.bio_en : sp.bio_bn;
      const avatarEl = document.getElementById("modal-speaker-avatar");
      if (avatarEl && sp.img) {
        avatarEl.innerHTML = `<img src="${sp.img}" alt="${sp.name_en}" class="w-full h-full object-cover">`;
      }
      modal.classList.add("open");
    }

    document.querySelectorAll(".speaker-profile-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openSpeaker(Number(btn.dataset.speakerId));
      });
    });

    document.querySelectorAll("#speakers-grid article[data-speaker]").forEach((card) => {
      card.addEventListener("click", () => {
        openSpeaker(Number(card.dataset.speaker));
      });
    });

    closeBtn?.addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") modal.classList.remove("open");
    });
  }

  /* ── Smart Image Lazy Loader (IntersectionObserver) ─────── */
  function initLazyLoader() {
    const lazyImgs = Array.from(document.querySelectorAll("img[data-src]"));
    if (!lazyImgs.length) return;

    function loadImg(img) {
      const realSrc = img.getAttribute("data-src");
      if (!realSrc) return;
      img.removeAttribute("data-src");
      img.addEventListener(
        "load",
        () => img.classList.add("lazy-loaded"),
        { once: true }
      );
      img.addEventListener(
        "error",
        () => img.classList.add("lazy-loaded"),
        { once: true }
      );
      img.src = realSrc;
      if (img.complete) img.classList.add("lazy-loaded");
    }

    if (!("IntersectionObserver" in window)) {
      lazyImgs.forEach(loadImg);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          loadImg(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "280px 0px", threshold: 0.01 }
    );

    lazyImgs.forEach((img) => observer.observe(img));
  }

  /* ── Bootstrap ──────────────────────────────────────────── */
  function init() {
    initMobileMenu();
    initCountdown();
    initStickyBar();
    initNavScroll();
    initActiveNav();
    initScrollReveal();
    initSpeakerModal();
    initLazyLoader();
    
    // Set initial language from storage
    const currentLang = getInitialLang();
    updateLangControls(currentLang);
    initLangToggle();
    
    // Initialize icons
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
