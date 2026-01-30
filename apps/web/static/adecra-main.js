// Main JavaScript for ADECRA + CEDIM

// DOM Content Loaded
document.addEventListener("DOMContentLoaded", function () {
  // Initialize all components
  initMobileMenu();
  initServiciosDropdown();
  initScrollAnimations();
  initCountdown();
  initCounterAnimations();
  initSmoothScrolling();
  initTabs();
  initSponsorCarousel();
  initCourseCarousel();
  initTestimonialCarousel();
  initAssociatesPage();
  loadComponents();
});

const serviciosDropdownRegistry = new Set();
let serviciosOutsideClickHandlerAttached = false;

function closeServiciosMenu(dropdown) {
  const menu = dropdown.querySelector(".servicios-menu");
  if (menu) {
    menu.classList.add("hidden");
    menu.classList.remove("block");
  }
}

function initServiciosDropdown(root = document) {
  const dropdowns = root.querySelectorAll(".servicios-dropdown");

  dropdowns.forEach((dropdown) => {
    if (dropdown.dataset.serviciosInitialized === "true") {
      return;
    }

    const toggle = dropdown.querySelector(".servicios-toggle");
    const menu = dropdown.querySelector(".servicios-menu");

    if (!toggle || !menu) {
      return;
    }

    dropdown.dataset.serviciosInitialized = "true";
    serviciosDropdownRegistry.add(dropdown);

    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      const isOpen = !menu.classList.contains("hidden");

      serviciosDropdownRegistry.forEach((otherDropdown) => {
        if (otherDropdown === dropdown) {
          return;
        }
        closeServiciosMenu(otherDropdown);
      });

      if (isOpen) {
        menu.classList.add("hidden");
        menu.classList.remove("block");
      } else {
        menu.classList.remove("hidden");
        menu.classList.add("block");
      }
    });
  });

  if (
    !serviciosOutsideClickHandlerAttached &&
    serviciosDropdownRegistry.size > 0
  ) {
    document.addEventListener("click", function (event) {
      serviciosDropdownRegistry.forEach((dropdown) => {
        if (dropdown.contains(event.target)) {
          return;
        }
        closeServiciosMenu(dropdown);
      });
    });
    serviciosOutsideClickHandlerAttached = true;
  }
}

// Mobile menu functionality
function initMobileMenu() {
  const mobileMenuButton = document.getElementById("mobile-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");

  if (mobileMenuButton && mobileMenu) {
    // Toggle mobile menu visibility
    mobileMenuButton.addEventListener("click", function () {
      mobileMenu.classList.toggle("hidden");
    });

    // Main accordion toggles
    document.querySelectorAll(".mobile-accordion-toggle").forEach((button) => {
      button.addEventListener("click", function () {
        const content = this.nextElementSibling;
        const icon = this.querySelector("i");

        // Close all other accordions
        document
          .querySelectorAll(".mobile-accordion-content")
          .forEach((otherContent) => {
            if (
              otherContent !== content &&
              !otherContent.classList.contains("hidden")
            ) {
              otherContent.classList.add("hidden");
              const otherIcon =
                otherContent.previousElementSibling.querySelector("i");
              if (otherIcon) {
                otherIcon.classList.remove("rotate-180");
              }
            }
          });

        // Toggle current accordion
        content.classList.toggle("hidden");
        if (icon) {
          icon.classList.toggle("rotate-180");
        }
      });
    });

    // Sub-accordion toggles
    document
      .querySelectorAll(".mobile-sub-accordion-toggle")
      .forEach((button) => {
        button.addEventListener("click", function (e) {
          e.stopPropagation(); // Prevent parent accordion from closing
          const content = this.nextElementSibling;
          const icon = this.querySelector("i");

          // Toggle sub-accordion
          content.classList.toggle("hidden");
          if (icon) {
            icon.classList.toggle("rotate-90");
          }
        });
      });

    // Close mobile menu when clicking outside
    document.addEventListener("click", function (event) {
      const mobileMenuButton = document.getElementById("mobile-menu-button");
      const mobileMenu = document.getElementById("mobile-menu");

      if (
        mobileMenu &&
        mobileMenuButton &&
        !mobileMenu.contains(event.target) &&
        !mobileMenuButton.contains(event.target)
      ) {
        mobileMenu.classList.add("hidden");
      }
    });
  }
}

// Load menu and footer components
function loadComponents() {
  // Load menu
  fetch("components/menu.html")
    .then((response) => response.text())
    .then((data) => {
      const menuContainer = document.getElementById("menu-container");
      if (menuContainer) {
        menuContainer.innerHTML = data;
        // Re-initialize mobile menu after loading
        initMobileMenu();
        initServiciosDropdown(menuContainer);
        initTabs(menuContainer);
      }
    })
    .catch((error) => console.log("Menu component not found"));

  // Load footer
  fetch("components/footer.html")
    .then((response) => response.text())
    .then((data) => {
      const footerContainer = document.getElementById("footer-container");
      if (footerContainer) {
        footerContainer.innerHTML = data;
        initTabs(footerContainer);
      }
    })
    .catch((error) => console.log("Footer component not found"));

  // Load strategic alliances section
  const alliancesContainer = document.getElementById(
    "strategic-alliances-container"
  );

  if (alliancesContainer) {
    fetch("components/strategic-alliances.html")
      .then((response) => response.text())
      .then((data) => {
        alliancesContainer.innerHTML = data;
        initSponsorCarousel(alliancesContainer);
      })
      .catch((error) => console.log("Strategic alliances component not found"));
  }
}

function initTabs(root = document) {
  const tabRoots = root.querySelectorAll("[data-tabs-root]");

  tabRoots.forEach((tabRoot) => {
    if (tabRoot.dataset.tabsInitialized === "true") {
      return;
    }

    const groupName = tabRoot.dataset.tabsRoot;

    if (!groupName) {
      return;
    }

    const buttons = tabRoot.querySelectorAll(
      `[data-tab-button="${groupName}"]`
    );
    const panels = tabRoot.querySelectorAll(`[data-tab-panel="${groupName}"]`);

    if (!buttons.length || !panels.length) {
      return;
    }

    tabRoot.dataset.tabsInitialized = "true";

    const activeClasses = ["bg-primary-cyan", "text-white", "shadow-md"];
    const inactiveClasses = ["bg-gray-100", "text-gray-600"];
    const inactiveHoverClass = "hover:bg-gray-200";

    const activateTab = (targetButton) => {
      if (!targetButton) {
        return;
      }

      const targetId = targetButton.dataset.tabTarget;

      if (!targetId) {
        return;
      }

      buttons.forEach((button) => {
        const isActive = button === targetButton;

        button.setAttribute("aria-selected", isActive ? "true" : "false");
        button.setAttribute("tabindex", isActive ? "0" : "-1");

        if (isActive) {
          button.classList.add(...activeClasses);
          button.classList.remove(...inactiveClasses);
          button.classList.remove(inactiveHoverClass);
        } else {
          button.classList.remove(...activeClasses);
          button.classList.add(...inactiveClasses);
          if (!button.classList.contains(inactiveHoverClass)) {
            button.classList.add(inactiveHoverClass);
          }
        }
      });

      panels.forEach((panel) => {
        const isActive = panel.id === targetId;
        panel.classList.toggle("hidden", !isActive);
        panel.setAttribute("aria-hidden", isActive ? "false" : "true");
      });
    };

    let defaultButton = Array.from(buttons).find((button) =>
      button.hasAttribute("data-tab-default")
    );

    if (!defaultButton) {
      defaultButton = buttons[0];
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activateTab(button));
    });

    activateTab(defaultButton);
  });
}

function initCourseCarousel(root = document) {
  const wrappers = root.querySelectorAll("[data-course-carousel-wrapper]");

  wrappers.forEach((wrapper) => {
    if (wrapper.dataset.courseCarouselInitialized === "true") {
      return;
    }

    const carousel = wrapper.querySelector("[data-course-carousel]");

    if (!carousel) {
      return;
    }

    const prevBtn = wrapper.querySelector("[data-course-prev]");
    const nextBtn = wrapper.querySelector("[data-course-next]");
    const SCROLL_STEP = () => Math.max(carousel.clientWidth * 0.8, 200);
    const SCROLL_EPSILON = 5;

    wrapper.dataset.courseCarouselInitialized = "true";

    const setButtonState = (button, disabled) => {
      if (!button) {
        return;
      }

      button.disabled = disabled;
      button.setAttribute("aria-disabled", disabled ? "true" : "false");
      button.classList.toggle("opacity-50", disabled);
      button.classList.toggle("pointer-events-none", disabled);
    };

    const updateNavigationState = () => {
      const maxScrollLeft = carousel.scrollWidth - carousel.clientWidth;
      const hasOverflow = maxScrollLeft > SCROLL_EPSILON;

      if (!hasOverflow) {
        setButtonState(prevBtn, true);
        setButtonState(nextBtn, true);
        return;
      }

      const atStart = carousel.scrollLeft <= SCROLL_EPSILON;
      const atEnd = carousel.scrollLeft >= maxScrollLeft - SCROLL_EPSILON;

      setButtonState(prevBtn, atStart);
      setButtonState(nextBtn, atEnd);
    };

    const scrollByStep = (direction) => {
      const step = SCROLL_STEP();
      carousel.scrollBy({
        left: direction * step,
        behavior: "smooth",
      });
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => scrollByStep(-1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => scrollByStep(1));
    }

    carousel.addEventListener("scroll", updateNavigationState, {
      passive: true,
    });

    window.addEventListener("resize", updateNavigationState, {
      passive: true,
    });

    requestAnimationFrame(updateNavigationState);
  });
}

// Scroll animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, observerOptions);

  // Observe all elements with fade-in class
  document.querySelectorAll(".fade-in").forEach((el) => {
    observer.observe(el);
  });
}

// Countdown for congress section
function initCountdown() {
  const daysEl = document.getElementById("countdown-days");
  const hoursEl = document.getElementById("countdown-hours");
  const minutesEl = document.getElementById("countdown-minutes");
  const secondsEl = document.getElementById("countdown-seconds");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    return;
  }

  const countdownHost = daysEl.closest("[data-countdown-date]");
  const targetDateAttr = countdownHost
    ? countdownHost.getAttribute("data-countdown-date")
    : null;
  const fallbackDate = "2025-09-15T00:00:00";
  const targetDate = new Date(targetDateAttr || fallbackDate);

  if (Number.isNaN(targetDate.getTime())) {
    return;
  }

  const updateCountdown = () => {
    const now = Date.now();
    const diff = targetDate.getTime() - now;

    if (diff <= 0) {
      daysEl.textContent = "0";
      hoursEl.textContent = "0";
      minutesEl.textContent = "0";
      secondsEl.textContent = "0";
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = String(days);
    hoursEl.textContent = String(hours);
    minutesEl.textContent = String(minutes);
    secondsEl.textContent = String(seconds);

    return true;
  };

  if (!updateCountdown()) {
    return;
  }

  const intervalId = setInterval(() => {
    if (!updateCountdown()) {
      clearInterval(intervalId);
    }
  }, 1000);
}

// Counter animations
function initCounterAnimations() {
  const counters = getCounterElements().filter(prepareCounterElement);

  if (!counters.length) {
    return;
  }

  const observerOptions = {
    threshold: 0.5,
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  counters.forEach((counter) => {
    counterObserver.observe(counter);
  });
}

function animateCounter(element) {
  const target = parseInt(element.dataset.count, 10);

  if (!Number.isFinite(target)) {
    return;
  }

  const start = parseInt(element.dataset.start, 10) || 0;
  const duration = parseInt(element.dataset.duration, 10) || 2000;
  const startTime = performance.now();

  const step = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const currentValue = Math.round(start + (target - start) * progress);
    element.textContent = formatCounterValue(element, currentValue);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = formatCounterValue(element, target);
    }
  };

  element.textContent = formatCounterValue(element, start);
  requestAnimationFrame(step);
}

function getCounterElements() {
  const selectors = [
    ".stat-number",
    "[data-count]",
    "[data-counter]",
    ".inline-block.bg-gradient-to-r span.text-2xl.font-bold",
  ];

  const elements = [];
  const seen = new Set();

  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        elements.push(el);
      }
    });
  });

  return elements;
}

function prepareCounterElement(element) {
  if (element.dataset.counterReady === "true") {
    return true;
  }

  let targetValue = NaN;

  if (element.hasAttribute("data-count")) {
    const attrValue = element.getAttribute("data-count");
    targetValue = parseInt(String(attrValue).replace(/[^\d]/g, ""), 10);
  }

  if (!Number.isFinite(targetValue)) {
    const parsed = parseCounterText(element.textContent);
    if (!parsed) {
      return false;
    }

    targetValue = parsed.value;

    if (!element.dataset.prefix) {
      element.dataset.prefix = parsed.prefix;
    }

    if (!element.dataset.suffix) {
      element.dataset.suffix = parsed.suffix;
    }
  } else {
    if (!element.dataset.prefix || !element.dataset.suffix) {
      const parsed = parseCounterText(element.textContent);
      if (parsed) {
        if (!element.dataset.prefix) {
          element.dataset.prefix = parsed.prefix;
        }
        if (!element.dataset.suffix) {
          element.dataset.suffix = parsed.suffix;
        }
      }
    }
  }

  if (!Number.isFinite(targetValue)) {
    return false;
  }

  element.dataset.count = String(targetValue);

  if (!element.dataset.start) {
    element.dataset.start = "0";
  }

  if (!element.dataset.locale) {
    element.dataset.locale = document.documentElement.lang || "es-AR";
  }

  element.dataset.counterReady = "true";
  element.textContent = formatCounterValue(
    element,
    parseInt(element.dataset.start, 10) || 0
  );

  return true;
}

function parseCounterText(text) {
  if (!text) {
    return null;
  }

  const trimmed = text.trim();

  if (!trimmed) {
    return null;
  }

  const match = trimmed.match(/^([^\d]*)([\d.,]+)(.*)$/);

  if (!match) {
    return null;
  }

  const numeric = match[2].replace(/[^\d]/g, "");
  const value = parseInt(numeric, 10);

  if (!Number.isFinite(value)) {
    return null;
  }

  return {
    prefix: match[1] || "",
    suffix: match[3] || "",
    value,
  };
}

const numberFormatters = {};

function getNumberFormatter(locale) {
  if (!numberFormatters[locale]) {
    numberFormatters[locale] = new Intl.NumberFormat(locale);
  }

  return numberFormatters[locale];
}

function formatCounterValue(element, value) {
  const locale = element.dataset.locale || "es-AR";
  const prefix = element.dataset.prefix || "";
  const suffix = element.dataset.suffix || "";
  const formatter = getNumberFormatter(locale);

  return `${prefix}${formatter.format(Math.max(0, value))}${suffix}`;
}

// Smooth scrolling for anchor links
function initSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
}

// Utility functions
function showLoading(element) {
  element.innerHTML = '<div class="loading"></div>';
}

function hideLoading(element, content) {
  element.innerHTML = content;
}

// Form validation
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return false;

  const requiredFields = form.querySelectorAll("[required]");
  let isValid = true;

  requiredFields.forEach((field) => {
    if (!field.value.trim()) {
      field.classList.add("border-red-500");
      isValid = false;
    } else {
      field.classList.remove("border-red-500");
    }
  });

  return isValid;
}

// Contact form submission
function submitContactForm(event) {
  event.preventDefault();

  if (!validateForm("contact-form")) {
    alert("Por favor, complete todos los campos requeridos.");
    return;
  }

  const submitButton = event.target.querySelector('button[type="submit"]');
  const originalText = submitButton.innerHTML;

  showLoading(submitButton);

  // Simulate form submission
  setTimeout(() => {
    hideLoading(submitButton, originalText);
    alert("Mensaje enviado correctamente. Nos pondremos en contacto pronto.");
    event.target.reset();
  }, 2000);
}

// Search functionality
function initSearch() {
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = this.value.trim();
      if (query.length > 2) {
        performSearch(query);
      } else {
        if (searchResults) {
          searchResults.innerHTML = "";
        }
      }
    });
  }
}

function performSearch(query) {
  // This would typically make an API call
  // For now, we'll simulate search results
  const mockResults = [
    { title: "Capacitaciones 2024", url: "capacitaciones.html" },
    { title: "Alianzas Estratégicas", url: "alianzas.html" },
    { title: "Servicios para Asociados", url: "servicios.html" },
  ];

  const filteredResults = mockResults.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  displaySearchResults(filteredResults);
}

function displaySearchResults(results) {
  const searchResults = document.getElementById("search-results");
  if (!searchResults) return;

  if (results.length === 0) {
    searchResults.innerHTML =
      '<p class="text-gray-500 p-4">No se encontraron resultados.</p>';
    return;
  }

  const resultsHTML = results
    .map(
      (result) => `
        <a href="${result.url}" class="block p-4 hover:bg-gray-50 border-b">
            <h4 class="font-medium text-gray-900">${result.title}</h4>
        </a>
    `
    )
    .join("");

  searchResults.innerHTML = resultsHTML;
}

// Newsletter subscription
function subscribeNewsletter(email) {
  if (!email || !isValidEmail(email)) {
    alert("Por favor, ingrese un email válido.");
    return;
  }

  // Simulate subscription
  alert("¡Gracias por suscribirse a nuestro newsletter!");
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Interactive associates map (asociados.html)
// Datos de ejemplo: 24 provincias con al menos una institución de muestra
const ASSOCIATES_SAMPLE = {
  ARB: {
    title: "Provincia de Buenos Aires",
    type: "adecra",
    items: [
      "Centro Médico Dr. René Favaloro · San Isidro",
      "Sanatorio del Norte · Bahía Blanca",
      "Clínica Modelo Quilmes · Quilmes",
      "Hospital Privado La Plata · La Plata",
    ],
  },
  ARC: {
    title: "Ciudad de Buenos Aires",
    type: "mixed",
    items: ["Sanatorio Central CABA · Microcentro"],
  },
  ARX: {
    title: "Provincia de Córdoba",
    type: "mixed",
    items: ["Hospital Privado Córdoba · Córdoba Capital"],
  },
  ARS: {
    title: "Provincia de Santa Fe",
    type: "adecra",
    items: ["Sanatorio del Litoral · Rosario"],
  },
  ART: {
    title: "Provincia de Tucumán",
    type: "mixed",
    items: ["Clínica del Noroeste · San Miguel de Tucumán"],
  },
  ARG: {
    title: "Provincia de Santiago del Estero",
    type: "mixed",
    items: ["Sanatorio Santiagueño · Santiago del Estero"],
  },
  ARL: {
    title: "Provincia de La Pampa",
    type: "mixed",
    items: ["Clínica Regional La Pampa · Santa Rosa"],
  },
  ARE: {
    title: "Provincia de Entre Ríos",
    type: "mixed",
    items: ["Sanatorio del Paraná · Paraná"],
  },
  ARW: {
    title: "Provincia de Corrientes",
    type: "mixed",
    items: ["Clínica del Nordeste · Corrientes Capital"],
  },
  ARH: {
    title: "Provincia de Chaco",
    type: "mixed",
    items: ["Hospital Privado del Chaco · Resistencia"],
  },
  ARN: {
    title: "Provincia de Misiones",
    type: "mixed",
    items: ["Sanatorio Misiones · Posadas"],
  },
  ARP: {
    title: "Provincia de Formosa",
    type: "mixed",
    items: ["Clínica Formosa Salud · Formosa"],
  },
  ARY: {
    title: "Provincia de Jujuy",
    type: "mixed",
    items: ["Sanatorio del Norte Jujeño · San Salvador de Jujuy"],
  },
  ARA: {
    title: "Provincia de Salta",
    type: "mixed",
    items: ["Sanatorio del Norte · Salta"],
  },
  ARK: {
    title: "Provincia de Catamarca",
    type: "mixed",
    items: ["Clínica Catamarca · San Fernando del Valle"],
  },
  ARF: {
    title: "Provincia de La Rioja",
    type: "mixed",
    items: ["Sanatorio Riojano · La Rioja"],
  },
  ARJ: {
    title: "Provincia de San Juan",
    type: "mixed",
    items: ["Hospital Privado Cuyo · San Juan"],
  },
  ARD: {
    title: "Provincia de San Luis",
    type: "mixed",
    items: ["Clínica San Luis · San Luis Capital"],
  },
  ARM: {
    title: "Provincia de Mendoza",
    type: "cedim",
    items: ["Centro de Imágenes Andinas · Mendoza Capital"],
  },
  ARQ: {
    title: "Provincia de Neuquén",
    type: "cedim",
    items: ["Centro Médico Patagónico · Neuquén"],
  },
  ARR: {
    title: "Provincia de Río Negro",
    type: "mixed",
    items: ["Sanatorio Andino · Bariloche"],
  },
  ARU: {
    title: "Provincia de Chubut",
    type: "mixed",
    items: ["Clínica del Sur Patagónico · Comodoro Rivadavia"],
  },
  ARZ: {
    title: "Provincia de Santa Cruz",
    type: "mixed",
    items: ["Sanatorio Austral Patagónico · Río Gallegos"],
  },
  ARV: {
    title: "Provincia de Tierra del Fuego",
    type: "mixed",
    items: ["Clínica del Fin del Mundo · Ushuaia"],
  },
};

function initAssociatesPage() {
  const associatesRoots = document.querySelectorAll("[data-associados-root]");

  if (!associatesRoots.length) {
    return;
  }

  const mapContainers = document.querySelectorAll("[data-associados-map]");

  if (!mapContainers.length) {
    return;
  }

  fetch("svg/ar.svg")
    .then((response) => response.text())
    .then((svgText) => {
      mapContainers.forEach((container) => {
        container.innerHTML = svgText;
      });

      setupAssociatesInteractions();
    })
    .catch(() => {
      // Si falla la carga, dejamos el <img> estático (ya presente en el HTML)
    });
}

function setupAssociatesInteractions() {
  const roots = document.querySelectorAll("[data-associados-root]");

  if (!roots.length) {
    return;
  }

  roots.forEach((root) => {
    const svg = root.querySelector(".associates-map svg");
    const type = root.getAttribute("data-associados-type") || "";
    const accordion = root.querySelector("[data-associados-province-buttons]");

    if (!svg || !accordion) {
      return;
    }

    const provincePaths = svg.querySelectorAll("#features path[id]");
    const items = accordion.querySelectorAll(
      "[data-associados-accordion-item]"
    );

    const selectProvince = (provinceId) => {
      provincePaths.forEach((path) => {
        path.classList.toggle("is-active", path.id === provinceId);
      });

      items.forEach((item) => {
        const button = item.querySelector("button[data-province]");
        const panel = item.querySelector("[data-associados-details-panel]");
        const isActive = button && button.dataset.province === provinceId;

        if (!button || !panel) {
          return;
        }

        button.classList.toggle("is-active", isActive);
        button.classList.toggle("is-dimmed", !isActive);
        button.setAttribute("aria-expanded", isActive ? "true" : "false");

        if (isActive) {
          item.classList.add("is-expanded");
          panel.hidden = false;
          renderProvinceDetails(panel, provinceId, type);
        } else {
          item.classList.remove("is-expanded");
          panel.hidden = true;
          panel.innerHTML = "";
        }
      });
    };

    items.forEach((item) => {
      const button = item.querySelector("button[data-province]");

      if (!button) {
        return;
      }

      button.addEventListener("click", () => {
        const provinceId = button.dataset.province;
        const isAlreadyActive = button.classList.contains("is-active");
        selectProvince(isAlreadyActive ? null : provinceId);
      });
    });

    provincePaths.forEach((path) => {
      path.addEventListener("click", () => {
        selectProvince(path.id);
      });
    });

    const firstItem = items[0];
    if (firstItem) {
      const firstButton = firstItem.querySelector("button[data-province]");
      if (firstButton) {
        selectProvince(firstButton.dataset.province);
      }
    }
  });
}

function renderProvinceDetails(panel, provinceId, sectionType) {
  if (!panel) {
    return;
  }

  const data = ASSOCIATES_SAMPLE[provinceId];

  if (!data) {
    panel.innerHTML =
      '<p class="text-sm text-gray-500">Próximamente se publicará el detalle de instituciones para esta provincia.</p>';
    return;
  }

  const badgeLabel =
    sectionType === "cedim"
      ? "CEDIM"
      : sectionType === "adecra"
      ? "ADECRA"
      : "ADECRA + CEDIM";

  const itemsHtml = data.items
    .map(
      (item) => `
        <li>
          <span class="associates-details-dot"></span>
          <span>${item}</span>
        </li>
      `
    )
    .join("");

  panel.innerHTML = `
    <header>
      <span class="associates-details-badge">${badgeLabel}</span>
      <h4>${data.title}</h4>
      <p>Instituciones asociadas de ejemplo para esta provincia.</p>
    </header>
    <ul class="associates-details-list">
      ${itemsHtml}
    </ul>
  `;
}

function initSponsorCarousel(root = document) {
  const wrappers = root.querySelectorAll("[data-sponsor-carousel-wrapper]");

  wrappers.forEach((wrapper) => {
    if (wrapper.dataset.sponsorCarouselInitialized === "true") {
      return;
    }

    const carousel = wrapper.querySelector("[data-sponsor-carousel]");

    if (!carousel) {
      return;
    }

    const prevBtn = wrapper.querySelector("[data-sponsor-prev]");
    const nextBtn = wrapper.querySelector("[data-sponsor-next]");
    const SCROLL_EPSILON = 5;

    wrapper.dataset.sponsorCarouselInitialized = "true";

    const getScrollStep = () => Math.max(carousel.clientWidth * 0.8, 200);

    const setButtonState = (button, disabled) => {
      if (!button) {
        return;
      }

      button.disabled = disabled;
      button.setAttribute("aria-disabled", disabled ? "true" : "false");
      button.classList.toggle("opacity-50", disabled);
      button.classList.toggle("pointer-events-none", disabled);
    };

    const updateNavigationState = () => {
      const maxScrollLeft = carousel.scrollWidth - carousel.clientWidth;
      const hasOverflow = maxScrollLeft > SCROLL_EPSILON;

      if (!hasOverflow) {
        setButtonState(prevBtn, true);
        setButtonState(nextBtn, true);
        return;
      }

      const atStart = carousel.scrollLeft <= SCROLL_EPSILON;
      const atEnd = carousel.scrollLeft >= maxScrollLeft - SCROLL_EPSILON;

      setButtonState(prevBtn, atStart);
      setButtonState(nextBtn, atEnd);
    };

    const scrollByStep = (direction) => {
      const step = getScrollStep();
      carousel.scrollBy({
        left: direction * step,
        behavior: "smooth",
      });
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => scrollByStep(-1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => scrollByStep(1));
    }

    carousel.addEventListener("scroll", updateNavigationState, {
      passive: true,
    });

    window.addEventListener("resize", updateNavigationState, {
      passive: true,
    });

    requestAnimationFrame(updateNavigationState);
  });
}

// Carousel functionality for testimonials
function initTestimonialCarousel() {
  const carousel = document.querySelector(".testimonial-carousel");
  if (!carousel) return;

  const items = carousel.querySelectorAll(".testimonial-item");
  let currentIndex = 0;

  function showSlide(index) {
    items.forEach((item, i) => {
      item.style.display = i === index ? "block" : "none";
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % items.length;
    showSlide(currentIndex);
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    showSlide(currentIndex);
  }

  // Auto-advance carousel
  setInterval(nextSlide, 5000);

  // Initialize
  showSlide(0);

  // Add navigation buttons if they exist
  const nextBtn = document.querySelector(".carousel-next");
  const prevBtn = document.querySelector(".carousel-prev");

  if (nextBtn) nextBtn.addEventListener("click", nextSlide);
  if (prevBtn) prevBtn.addEventListener("click", prevSlide);
}

// Initialize carousel when DOM is loaded
//document.addEventListener("DOMContentLoaded", initCarousel);

/**
 * MEGA MENU FIX FOR DESKTOP
 * Simple JavaScript fallback for CSS hover issue
 */
function initMegaMenuHover() {
  const groups = document.querySelectorAll('.group');
  groups.forEach(group => {
    const megaMenu = group.querySelector('.absolute.top-full');
    if (megaMenu) {
      group.addEventListener('mouseenter', () => {
        megaMenu.style.opacity = '1';
        megaMenu.style.visibility = 'visible';
      });
      group.addEventListener('mouseleave', () => {
        megaMenu.style.opacity = '';
        megaMenu.style.visibility = '';
      });
    }
  });
}

// Re-run after components load
const originalLoadComponents = loadComponents;
loadComponents = function() {
  originalLoadComponents();
  // Wait a bit for fetch to finish
  setTimeout(initMegaMenuHover, 500);
};
