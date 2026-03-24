const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.18,
  }
);

document.querySelectorAll(".reveal").forEach((element) => {
  observer.observe(element);
});

const resumeLink = document.querySelector("#resume-link");

if (resumeLink) {
  resumeLink.addEventListener("click", async (event) => {
    event.preventDefault();

    window.open(resumeLink.href, "_blank", "noopener,noreferrer");

    try {
      const response = await fetch(resumeLink.href);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const downloadLink = document.createElement("a");

      downloadLink.href = blobUrl;
      downloadLink.download = "Eswar_Karthikeyan_Resume_International.pdf";
      downloadLink.style.display = "none";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Resume download failed", error);
    }
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cards = document.querySelectorAll(".magnetic-card");
const orbs = document.querySelectorAll(".page-orb");
const topbarShell = document.querySelector(".topbar-shell");
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const trackedSections = document.querySelectorAll("main section[id], header section[id]");
const sectionHeadings = document.querySelectorAll(".section-heading");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");
let pointerRatioX = 0.5;
let pointerRatioY = 0.5;
let sectionCorrectionTimer;

const getNavOffset = () => {
  if (!topbarShell) {
    return 16;
  }

  return Math.ceil(topbarShell.getBoundingClientRect().height + 8);
};

const scrollToSection = (id, shouldUpdateHash = true) => {
  const target = document.getElementById(id);

  if (!target) {
    return;
  }

  const top = target.getBoundingClientRect().top + window.scrollY - getNavOffset();
  const safeTop = Math.max(0, top);

  window.scrollTo(0, safeTop);

  window.clearTimeout(sectionCorrectionTimer);
  sectionCorrectionTimer = window.setTimeout(() => {
    const correctedTop = target.getBoundingClientRect().top + window.scrollY - getNavOffset();
    window.scrollTo(0, Math.max(0, correctedTop));
  }, 120);

  if (shouldUpdateHash) {
    history.pushState(null, "", `#${id}`);
  }
};

const activateTab = (targetId) => {
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tabTarget === targetId;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  tabPanels.forEach((panel) => {
    panel.hidden = panel.id !== targetId;
    panel.classList.toggle("is-active", panel.id === targetId);
  });
};

const updateOrbs = () => {
  if (reduceMotion) {
    return;
  }

  const scrollFactor = window.scrollY * 0.03;

  orbs.forEach((orb, index) => {
    const xShift = (pointerRatioX - 0.5) * (index === 0 ? -28 : 28);
    const yShift = (pointerRatioY - 0.5) * (index === 0 ? -18 : 18) + (index === 0 ? -scrollFactor : scrollFactor);
    orb.style.transform = `translate(${xShift}px, ${yShift}px)`;
  });
};

const updateScrollEffects = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollRatio = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

  document.body.style.setProperty("--grid-shift", `${(-window.scrollY * 0.08).toFixed(2)}px`);
  document.body.style.setProperty("--grid-opacity", (0.24 + scrollRatio * 0.18).toFixed(3));

  let activeId = "";
  let smallestOffset = Number.POSITIVE_INFINITY;

  trackedSections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const distance = Math.abs(rect.top - window.innerHeight * 0.24);

    if (rect.top < window.innerHeight * 0.55 && rect.bottom > window.innerHeight * 0.2 && distance < smallestOffset) {
      smallestOffset = distance;
      activeId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
  });

  if (reduceMotion) {
    return;
  }

  updateOrbs();

  sectionHeadings.forEach((heading) => {
    const rect = heading.getBoundingClientRect();
    const offset = (window.innerHeight * 0.5 - rect.top) * 0.045;
    const clamped = Math.max(-14, Math.min(14, offset));
    const opacity = rect.top < window.innerHeight ? 1 : 0.92;

    heading.style.transform = `translateY(${clamped}px)`;
    heading.style.opacity = opacity;
  });
};

if (!reduceMotion) {
  cards.forEach((card, index) => {
    if (index % 2 === 0) {
      card.classList.add("reveal-stagger");
    }

    card.addEventListener("mouseenter", () => {
      card.classList.add("pop-in");
    });

    card.addEventListener("animationend", () => {
      card.classList.remove("pop-in");
    });
  });

  window.addEventListener("pointermove", (event) => {
    pointerRatioX = event.clientX / window.innerWidth;
    pointerRatioY = event.clientY / window.innerHeight;
    updateOrbs();
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    if (!href || !href.startsWith("#")) {
      return;
    }

    event.preventDefault();
    scrollToSection(href.slice(1));
  });
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activateTab(button.dataset.tabTarget);
  });
});

window.addEventListener("hashchange", () => {
  const id = window.location.hash.replace("#", "");

  if (id) {
    scrollToSection(id, false);
  }
});

window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects);
window.addEventListener("load", () => {
  if (window.location.hash) {
    scrollToSection(window.location.hash.replace("#", ""), false);
  }
});
updateScrollEffects();

if (window.location.hash) {
  requestAnimationFrame(() => {
    scrollToSection(window.location.hash.replace("#", ""), false);
  });
}

if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    if (window.location.hash) {
      scrollToSection(window.location.hash.replace("#", ""), false);
    }
  });
}

const initialTabButton = document.querySelector(".tab-button.is-active");

if (initialTabButton) {
  activateTab(initialTabButton.dataset.tabTarget);
}

