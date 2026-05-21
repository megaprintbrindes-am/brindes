// Altere apenas este número para trocar o destino de todos os botões.
const WHATSAPP_NUMBER = "5519994890123";

const whatsappMessages = {
  hero: "Olá, Megaprint Brindes! Vim pelo Instagram e quero solicitar um orçamento de brindes personalizados.",
  orcamento: "Olá! Quero solicitar um orçamento de brindes personalizados para minha empresa.",
  "kit-onboarding": "Olá! Tenho interesse no Kit Onboarding e gostaria de receber opções e valores.",
  "kit-evento": "Olá! Tenho interesse no Kit Evento para uma ação da minha empresa.",
  "kit-vip": "Olá! Tenho interesse no Kit Cliente VIP e gostaria de montar uma proposta personalizada.",
  "kit-economico": "Olá! Tenho interesse no Kit Econômico e quero conhecer opções de brindes personalizados.",
  studio: "Olá! Montei uma ideia no Estúdio de Kit do site e quero receber um orçamento personalizado.",
  final: "Olá, Megaprint Brindes! Quero criar brindes personalizados para minha empresa.",
  footer: "Olá! Vim pelo site da Megaprint Brindes e quero falar pelo WhatsApp.",
  floating: "Olá! Vim pelo site e gostaria de um atendimento para brindes personalizados."
};

function buildWhatsappUrl(context) {
  const message = whatsappMessages[context] || whatsappMessages.orcamento;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function setupWhatsappLinks() {
  // Cada CTA informa seu contexto via data-whatsapp; a URL é montada aqui.
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    const context = link.getAttribute("data-whatsapp");
    link.setAttribute("href", buildWhatsappUrl(context));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener");
  });
}

function setupMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    toggle.classList.toggle("is-active", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupRevealAnimations() {
  const animatedItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    animatedItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  animatedItems.forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index % 8, 5) * 65}ms`);
    observer.observe(item);
  });
}

function setupPremiumInteractions() {
  const header = document.querySelector(".site-header");
  const showcase = document.querySelector(".showcase-card");
  const hero = document.querySelector(".hero");
  const stage = document.querySelector(".wow-stage");
  const progress = document.querySelector(".scroll-progress");
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
  const sections = [...document.querySelectorAll("main section[id]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateHeader = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    if (progress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const amount = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      document.documentElement.style.setProperty("--scroll-progress", amount.toFixed(2));
    }

    if (sections.length && navLinks.length) {
      const current = sections
        .filter((section) => section.getBoundingClientRect().top <= 140)
        .pop();

      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("is-active", Boolean(current && href === `#${current.id}`));
      });
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (hero && !reducedMotion) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      hero.style.setProperty("--hero-x", `${x * 100}%`);
      hero.style.setProperty("--hero-y", `${y * 100}%`);
      hero.style.setProperty("--parallax-x", `${x - 0.5}`);
      hero.style.setProperty("--parallax-y", `${y - 0.5}`);
    });
  }

  if (stage && !reducedMotion) {
    const stageCards = stage.querySelectorAll("[data-depth]");

    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty("--stage-x", x.toFixed(3));
      stage.style.setProperty("--stage-y", y.toFixed(3));
      stageCards.forEach((card) => {
        const depth = Number.parseFloat(card.dataset.depth || "0");
        card.style.setProperty("--stage-shift-x", `${x * depth}px`);
        card.style.setProperty("--stage-shift-y", `${y * depth}px`);
      });
    });

    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--stage-x", "0");
      stage.style.setProperty("--stage-y", "0");
      stageCards.forEach((card) => {
        card.style.setProperty("--stage-shift-x", "0px");
        card.style.setProperty("--stage-shift-y", "0px");
      });
    });
  }

  if (!showcase || reducedMotion) return;

  showcase.addEventListener("pointermove", (event) => {
    const rect = showcase.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    showcase.style.setProperty("--tilt-x", `${y * -5}deg`);
    showcase.style.setProperty("--tilt-y", `${x * 5}deg`);
    showcase.style.setProperty("--card-x", `${(x + 0.5) * 100}%`);
    showcase.style.setProperty("--card-y", `${(y + 0.5) * 100}%`);
  });

  showcase.addEventListener("pointerleave", () => {
    showcase.style.setProperty("--tilt-x", "0deg");
    showcase.style.setProperty("--tilt-y", "0deg");
  });
}

function setupHeroSwitcher() {
  const mainImage = document.querySelector("#heroProductImage");
  const caption = document.querySelector("#heroProductCaption");
  const thumbs = document.querySelectorAll(".showcase-thumb");

  if (!mainImage || !caption || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const src = thumb.dataset.src;
      const alt = thumb.dataset.alt || "";
      const nextCaption = thumb.dataset.caption || "";

      if (!src || mainImage.getAttribute("src") === src) return;

      thumbs.forEach((item) => item.classList.remove("is-active"));
      thumb.classList.add("is-active");
      mainImage.classList.add("is-switching");

      window.setTimeout(() => {
        mainImage.setAttribute("src", src);
        mainImage.setAttribute("alt", alt);
        caption.textContent = nextCaption;
        mainImage.classList.remove("is-switching");
      }, 160);
    });
  });
}

function setupInteractiveGlow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".premium-card, .kit-card, .testimonial").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--glow-x", `${x}%`);
      card.style.setProperty("--glow-y", `${y}%`);
    });
  });
}

function setupAnimatedMetrics() {
  const metrics = document.querySelectorAll(".showcase-footer strong, .stage-stats strong");

  if (!metrics.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const item = entry.target;
        const original = item.textContent.trim();
        const value = Number.parseInt(original, 10);
        const suffix = original.replace(String(value), "");

        if (Number.isNaN(value)) return;

        let start = null;
        const duration = 900;

        const animate = (timestamp) => {
          start ??= timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          item.textContent = `${Math.round(value * eased)}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };

        requestAnimationFrame(animate);
        observer.unobserve(item);
      });
    },
    { threshold: 0.6 }
  );

  metrics.forEach((item) => observer.observe(item));
}

function setupKitStudio() {
  const board = document.querySelector(".studio-board");
  const buttons = document.querySelectorAll(".studio-tabs button");
  const images = {
    main: document.querySelector(".studio-product-main img"),
    secondary: document.querySelector(".studio-product-secondary img"),
    tertiary: document.querySelector(".studio-product-tertiary img")
  };
  const badge = document.querySelector(".studio-badge strong");
  const title = document.querySelector("[data-studio-title]");
  const items = document.querySelector("[data-studio-items]");
  const whatsapp = document.querySelector(".studio-whatsapp");

  if (!board || !buttons.length || !images.main || !images.secondary || !images.tertiary || !badge || !title || !items) return;

  const kits = {
    evento: {
      badge: "Kit Evento",
      title: "Impactar visitantes em evento",
      items: "Copos, térmicos e taças personalizadas",
      message: "Olá! Montei uma ideia de Kit Evento no site e quero receber opções de brindes para minha ação.",
      images: ["imgs/heroi.png", "imgs/icasi_saude_2.png", "imgs/taça.png"],
      alts: ["Copos personalizados para evento", "Copo térmico corporativo", "Taças personalizadas"]
    },
    empresa: {
      badge: "Kit Empresa",
      title: "Valorizar equipe e clientes",
      items: "Garrafas, copos corporativos e canecas com marca",
      message: "Olá! Montei uma ideia de Kit Empresa no site e quero uma proposta personalizada.",
      images: ["imgs/icasi_saude_3.png", "imgs/megabrasil.png", "imgs/dairamos.png"],
      alts: ["Kit corporativo Icasi Saúde", "Caneca personalizada Megabrasil", "Copo personalizado Dairamos"]
    },
    presente: {
      badge: "Kit Presente",
      title: "Criar uma entrega memorável",
      items: "Canecas, almofadas e peças com mensagem",
      message: "Olá! Montei uma ideia de Kit Presente no site e quero conhecer valores.",
      images: ["imgs/amor.png", "imgs/namorados.png", "imgs/conjunto.png"],
      alts: ["Caneca e almofada personalizadas", "Caneca personalizada para presente", "Conjunto de canecas"]
    },
    datas: {
      badge: "Kit Datas",
      title: "Celebrar campanhas sazonais",
      items: "Produtos para mães, pais, aniversários e ações especiais",
      message: "Olá! Montei uma ideia de Kit Datas comemorativas no site e quero receber sugestões.",
      images: ["imgs/mae.png", "imgs/pais3.png", "imgs/aniversario2.png"],
      alts: ["Copos personalizados Dia das Mães", "Kit presente Dia dos Pais", "Kit personalizado de aniversário"]
    }
  };

  const updateWhatsapp = (message) => {
    if (!whatsapp) return;
    whatsapp.setAttribute("href", `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const kit = kits[button.dataset.kit];
      if (!kit) return;

      buttons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      board.classList.add("is-switching");

      window.setTimeout(() => {
        [images.main, images.secondary, images.tertiary].forEach((image, index) => {
          image.setAttribute("src", kit.images[index]);
          image.setAttribute("alt", kit.alts[index]);
        });
        badge.textContent = kit.badge;
        title.textContent = kit.title;
        items.textContent = kit.items;
        updateWhatsapp(kit.message);
        board.classList.remove("is-switching");
      }, 180);
    });
  });

  updateWhatsapp(kits.evento.message);
}

function setupGalleryExperience() {
  const filters = document.querySelectorAll(".gallery-filters button");
  const items = [...document.querySelectorAll(".gallery-item")];
  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const lightboxCaption = lightbox?.querySelector("figcaption");
  const closeButton = lightbox?.querySelector(".lightbox-close");
  const prevButton = lightbox?.querySelector(".lightbox-prev");
  const nextButton = lightbox?.querySelector(".lightbox-next");
  let activeItems = items;
  let activeIndex = 0;

  if (!items.length) return;

  const updateActiveItems = () => {
    activeItems = items.filter((item) => !item.classList.contains("is-hidden"));
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "todos";

      filters.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");

      items.forEach((item) => {
        const categories = item.dataset.category || "";
        const shouldShow = filter === "todos" || categories.includes(filter);
        item.classList.toggle("is-hidden", !shouldShow);
      });

      updateActiveItems();
    });
  });

  if (!lightbox || !lightboxImage || !lightboxCaption || !closeButton || !prevButton || !nextButton) return;

  const openLightbox = (item) => {
    updateActiveItems();
    activeIndex = Math.max(activeItems.indexOf(item), 0);
    const image = item.querySelector("img");
    const caption = item.querySelector("figcaption");

    lightboxImage.setAttribute("src", item.dataset.full || image?.getAttribute("src") || "");
    lightboxImage.setAttribute("alt", image?.getAttribute("alt") || "");
    lightboxCaption.textContent = caption?.textContent || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-lightbox");
    closeButton.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("has-lightbox");
  };

  const goToImage = (direction) => {
    if (!activeItems.length) return;
    activeIndex = (activeIndex + direction + activeItems.length) % activeItems.length;
    const item = activeItems[activeIndex];
    const image = item.querySelector("img");
    const caption = item.querySelector("figcaption");

    lightboxImage.style.opacity = "0";

    window.setTimeout(() => {
      lightboxImage.setAttribute("src", item.dataset.full || image?.getAttribute("src") || "");
      lightboxImage.setAttribute("alt", image?.getAttribute("alt") || "");
      lightboxCaption.textContent = caption?.textContent || "";
      lightboxImage.style.opacity = "1";
    }, 120);
  };

  items.forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(item);
      }
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  prevButton.addEventListener("click", () => goToImage(-1));
  nextButton.addEventListener("click", () => goToImage(1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") goToImage(-1);
    if (event.key === "ArrowRight") goToImage(1);
  });
}

function setupCurrentYear() {
  const currentYear = document.querySelector("#currentYear");
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setupWhatsappLinks();
  setupMobileMenu();
  setupRevealAnimations();
  setupPremiumInteractions();
  setupHeroSwitcher();
  setupInteractiveGlow();
  setupAnimatedMetrics();
  setupKitStudio();
  setupGalleryExperience();
  setupCurrentYear();
});
