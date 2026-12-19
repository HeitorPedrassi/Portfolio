/* ========================================
   ONDA DECORATIVA - CANVAS 2D
======================================== */

(function () {

  const canvas = document.getElementById("waveCanvas");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  /* ========================================
     CONFIGURACOES
  ======================================== */

  const config = {

    width: 520,
    height: 250,

    columns: 157,
    rows: 41,

    spacing: 5,

    speed: 0.35,
    amplitude: 16,
    peakHeight: 107,

    pulse: 0.15,

    particleOpacity: 0.79,
    particleSize: 0.65,

    lineWidth: 1.2,
    glowIntensity: 19,

    fps: 30

  };

  const particles = [];

  let animationTime = 0;
  let lastFrame = null;
  let animationId = null;

  const frameInterval = 1000 / config.fps;

  /* ========================================
     RESOLUCAO DO CANVAS
  ======================================== */

  function resize() {

    const rect = canvas.getBoundingClientRect();

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = Math.max(
      1,
      Math.round(rect.width * dpr)
    );

    canvas.height = Math.max(
      1,
      Math.round(rect.height * dpr)
    );

    render(animationTime);

  }

  /* ========================================
     FORMATO DA ONDA
  ======================================== */

  function baseWave(x) {

    return 165

      - 35 * Math.exp(
        -Math.pow((x - 140) / 65, 2)
      )

      - config.peakHeight * Math.exp(
        -Math.pow((x - 425) / 100, 2)
      );

  }

  function movement(x, time) {

    return Math.sin(
      x * 0.023 - time
    ) * config.amplitude

    + Math.sin(
      x * 0.011 + time * 0.7
    ) * config.amplitude * 0.5;

  }

  function wave(x, time) {

    return baseWave(x) + movement(x, time);

  }

  /* ========================================
     CRIACAO DAS PARTICULAS
  ======================================== */

  for (let row = 0; row < config.rows; row++) {

    for (let col = 0; col < config.columns; col++) {

      const x = col * config.width /
        (config.columns - 1);

      const fade = Math.sin(
        Math.PI * col / (config.columns - 1)
      );

      const depth = 1 - row / config.rows;

      const intensity = 0.5 + 0.5 * Math.exp(
        -Math.pow(
          (col - config.columns * 0.77) /
          (config.columns * 0.23),
          2
        )
      );

      particles.push({

        x: x,

        baseY: baseWave(x),

        row: row,

        phase: col * 0.13 + row * 0.24,

        opacity:
          fade *
          depth *
          intensity *
          config.particleOpacity,

        radius:
          config.particleSize +
          0.35 * Math.exp(-row / 4)

      });

    }

  }

  /* ========================================
     RENDERIZACAO
  ======================================== */

  function render(time) {

    ctx.setTransform(

      canvas.width / config.width,
      0,
      0,
      canvas.height / config.height,
      0,
      0

    );

    ctx.clearRect(
      0,
      0,
      config.width,
      config.height
    );

    /* ----------------------------------------
       PARTICULAS
    ---------------------------------------- */

    ctx.fillStyle = "#28d5ed";

    for (const particle of particles) {

      const y = particle.baseY

        + movement(particle.x, time)

        + particle.row * config.spacing

        + Math.sin(
          particle.phase + time
        ) * particle.row * 1.3;

      // Ignora particulas fora da area visivel

      if (y < 0 || y > config.height) continue;

      ctx.globalAlpha = particle.opacity;

      ctx.beginPath();

      ctx.arc(
        particle.x,
        y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

    ctx.globalAlpha = 1;

    /* ----------------------------------------
       GRADIENTE DA LINHA PRINCIPAL
    ---------------------------------------- */

    const gradient = ctx.createLinearGradient(
      0, 0,
      config.width, 0
    );

    gradient.addColorStop(
      0,
      "rgba(24,196,207,0)"
    );

    gradient.addColorStop(
      0.25,
      "rgba(24,196,207,0.2)"
    );

    gradient.addColorStop(
      0.70,
      "rgba(86,240,255,0.9)"
    );

    gradient.addColorStop(
      1,
      "rgba(24,196,207,0)"
    );

    /* ----------------------------------------
       LINHA PRINCIPAL
    ---------------------------------------- */

    ctx.beginPath();

    for (let x = 0; x <= config.width; x += 2) {

      const y = wave(x, time);

      if (x === 0) {

        ctx.moveTo(x, y);

      } else {

        ctx.lineTo(x, y);

      }

    }

    /* ----------------------------------------
       ILUMINACAO
    ---------------------------------------- */

    const glow = config.glowIntensity * (
      1 + Math.sin(time * 0.6) * config.pulse
    );

    ctx.strokeStyle = gradient;

    ctx.lineCap = "round";

    ctx.shadowColor = "#18c4cf";
    ctx.shadowBlur = glow;

    ctx.lineWidth = config.lineWidth;

    ctx.stroke();

    // Reforca a nitidez da linha

    ctx.shadowBlur = 0;

    ctx.stroke();

  }

  /* ========================================
     CONTROLE DA ANIMACAO
  ======================================== */

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function animate(timestamp) {

    animationId = null;

    if (lastFrame === null) {

      lastFrame = timestamp;

    }

    const elapsed = timestamp - lastFrame;

    if (elapsed >= frameInterval) {

      animationTime += Math.min(
        elapsed / 1000,
        0.1
      ) * config.speed;

      lastFrame = timestamp -
        (elapsed % frameInterval);

      render(animationTime);

    }

    animationId = requestAnimationFrame(animate);

  }

  /* ========================================
     CONTROLE DE VISIBILIDADE
  ======================================== */

  function updateAnimation() {

    const visible =
      canvas.clientWidth > 0 &&
      canvas.clientHeight > 0;

    const shouldAnimate =
      visible &&
      !document.hidden &&
      !reducedMotion.matches;

    if (shouldAnimate && animationId === null) {

      lastFrame = null;

      animationId = requestAnimationFrame(animate);

    } else if (!shouldAnimate) {

      if (animationId !== null) {

        cancelAnimationFrame(animationId);

      }

      animationId = null;
      lastFrame = null;

    }

  }

  const resizeObserver = new ResizeObserver(() => {

    resize();
    updateAnimation();

  });

  resizeObserver.observe(canvas);

  document.addEventListener(
    "visibilitychange",
    updateAnimation
  );

  reducedMotion.addEventListener(
    "change",
    updateAnimation
  );

  resize();
  updateAnimation();

})();


/* ========================================
   MENU - SINCRONIZACAO COM A ROLAGEM
======================================== */

(function () {

  const content = document.querySelector(".conteudo");

  const links = document.querySelectorAll(
    ".sidebar-nav a[href^='#']"
  );

  if (!content || !links.length) return;

  // Identifica as seções vinculadas ao menu

  const sections = Array.from(links)
    .map(link => ({

      link: link,

      section: document.getElementById(
        link.getAttribute("href").substring(1)
      )

    }))
    .filter(item => item.section);

  if (!sections.length) return;

  // Identifica o layout atual

  const desktop = window.matchMedia(
    "(min-width: 1024px)"
  );

  let updating = false;

  // Destaca o item correspondente

  function setActive(activeLink) {

    links.forEach(link => {

      const active = link === activeLink;

      link.classList.toggle("active", active);

      if (active) {

        link.setAttribute("aria-current", "location");

      } else {

        link.removeAttribute("aria-current");

      }

    });

  }

  // Identifica a seção atual

  function updateActiveSection() {

    const scrollContainer = desktop.matches
      ? content
      : document.scrollingElement;

    const containerTop = desktop.matches
      ? content.getBoundingClientRect().top
      : 0;

    const activationPoint = containerTop + 120;

    let current = sections[0];

    for (const item of sections) {

      const position =
        item.section.getBoundingClientRect().top;

      if (position <= activationPoint) {

        current = item;

      }

    }

    // Garante a seleção da última seção
    // quando chegamos ao final da página

    const maxScroll =
      scrollContainer.scrollHeight -
      scrollContainer.clientHeight;

    const reachedBottom =
      maxScroll > 2 &&
      scrollContainer.scrollTop >= maxScroll - 2;

    if (reachedBottom) {

      current = sections[sections.length - 1];

    }

    setActive(current.link);

  }

  // Evita atualizações desnecessárias

  function scheduleUpdate() {

    if (updating) return;

    updating = true;

    requestAnimationFrame(() => {

      updateActiveSection();

      updating = false;

    });

  }

  // Rolagem desktop

  content.addEventListener(
    "scroll",
    scheduleUpdate,
    { passive: true }
  );

  // Rolagem mobile

  window.addEventListener(
    "scroll",
    scheduleUpdate,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    scheduleUpdate
  );

  window.addEventListener(
    "load",
    scheduleUpdate
  );

  // Seleção inicial

  updateActiveSection();

})();

/* ========================================
   ANIMAÇÃO DA EXPERIÊNCIA PROFISSIONAL
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  const timeline = document.querySelector(".career-timeline");

  if (!timeline) return;

  if (!("IntersectionObserver" in window)) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const careerObserver = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("animate");

        careerObserver.unobserve(entry.target);

      }

    });

  }, {

    threshold: 0.15

  });

  careerObserver.observe(timeline);

});

/* ========================================
   PROJETOS - LISTA EXPANSIVEL
======================================== */

(function () {

  const projectsList = document.querySelector(
    ".projects-list"
  );

  if (!projectsList) return;

  function setProjectState(project, open) {

    const header = project.querySelector(
      ".project-header"
    );

    const body = project.querySelector(
      ".project-body"
    );

    if (!header || !body) return;

    project.classList.toggle("active", open);

    header.setAttribute(
      "aria-expanded",
      String(open)
    );

    body.inert = !open;

  }

  projectsList.addEventListener("click", event => {

    const header = event.target.closest(
      ".project-header"
    );

    if (!header) return;

    const selectedProject = header.closest(
      ".project-item"
    );

    if (!selectedProject) return;

    const shouldOpen = !selectedProject.classList.contains(
      "active"
    );

    const projects = projectsList.querySelectorAll(
      ".project-item"
    );

    projects.forEach(project => {

      setProjectState(
        project,
        project === selectedProject && shouldOpen
      );

    });

  });

})();

/* ========================================
   UI LAB - GALERIA DE COMPONENTES
======================================== */

(function () {

  const lab = document.getElementById("ui-lab");

  if (!lab) return;

  const items = lab.querySelectorAll(".lab-item");

  const preview = lab.querySelector(".lab-preview-content");

  const image = document.getElementById("lab-image");
  const title = document.getElementById("lab-title");
  const description = document.getElementById("lab-description");
  const tags = document.getElementById("lab-tags");

  const placeholder = document.getElementById(
    "lab-image-placeholder"
  );

  function selectComponent(item) {

    if (item.classList.contains("active")) return;

    // Atualiza o item selecionado

    items.forEach(button => {

      const active = button === item;

      button.classList.toggle("active", active);

      button.setAttribute("aria-pressed", String(active));

    });

    // Atualiza as informacoes

    title.textContent = item.dataset.title;

    description.textContent = item.dataset.description;

    image.hidden = true;
    placeholder.hidden = false;
    placeholder.textContent = "Carregando imagem...";

    image.alt = item.dataset.title;
    image.src = item.dataset.image;

    // Gera as etiquetas de tecnologias

    tags.replaceChildren();

    const technologies = (item.dataset.tech || "")
      .split(",")
      .map(tech => tech.trim())
      .filter(Boolean);

    technologies.forEach(tech => {

      const span = document.createElement("span");

      span.textContent = tech;

      tags.appendChild(span);

    });

    // Reinicia a animacao

    preview.classList.remove("reveal");

    void preview.offsetWidth;

    preview.classList.add("reveal");

  }

  // Carregamento das imagens

  image.addEventListener("load", () => {

    image.hidden = false;
    placeholder.hidden = true;

  });

  image.addEventListener("error", () => {

    image.hidden = true;
    placeholder.hidden = false;

    placeholder.textContent = "Imagem indisponível";

  });

  // Selecao por clique

  items.forEach(item => {

    item.addEventListener("click", () => {

      selectComponent(item);

    });

  });

  // Exibe o primeiro componente inicialmente

  if (items.length > 0) {

    selectComponent(items[0]);

  }

})();