(() => {
  const { entry: worksCloseEntry, rememberEntry, isPlainClick } = portfolioNavigation;
  const root = document.documentElement;
  const projectGrid = document.querySelector("[data-project-grid]");
  const body = document.body;
  const projects = window.PORTFOLIO_PROJECTS;
  const projectSequence = window.PORTFOLIO_PROJECT_SEQUENCE;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (worksCloseEntry) root.classList.add("is-works-close-entry");

  const initializeWorksProjectTransition = () => {
    if (prefersReducedMotion) {
      return (href, view) => {
        rememberEntry(new URL(href, location.href), view);
        return false;
      };
    }

    const overlay = document.createElement("div");
    overlay.className = "project-transition-loader";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="project-transition-loader-mark">
        <svg class="project-transition-loader-ring" viewBox="0 0 72 72" aria-hidden="true">
          <circle cx="36" cy="36" r="32"></circle>
        </svg>
        <img src="./assets/nav-logo.svg" alt="">
      </div>
    `;
    document.body.append(overlay);

    const ring = overlay.querySelector("circle");
    let isRunning = false;
    let fallbackTimer = 0;

    const reset = () => {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = 0;
      isRunning = false;
      overlay.classList.remove("is-active");
      document.body.classList.remove("is-project-transitioning");
    };
    window.addEventListener("pageshow", reset);

    return (href, view) => {
      if (isRunning) return true;

      const destination = new URL(href, window.location.href);
      if (destination.origin !== window.location.origin) return false;

      isRunning = true;
      document.body.classList.add("is-project-transitioning");

      let hasNavigated = false;
      const navigate = () => {
        if (hasNavigated) return;
        hasNavigated = true;
        window.clearTimeout(fallbackTimer);
        ring?.removeEventListener("animationend", handleAnimationEnd);
        rememberEntry(destination, view);
        window.location.assign(destination.href);
      };
      const handleAnimationEnd = (event) => {
        if (event.target !== ring || event.animationName !== "projectTransitionLineDraw") return;

        navigate();
      };

      ring?.addEventListener("animationend", handleAnimationEnd);
      overlay.classList.add("is-active");

      const durationToken = getComputedStyle(overlay)
        .getPropertyValue("--project-transition-loader-duration")
        .trim();
      const duration = Number.parseFloat(durationToken) || 820;
      fallbackTimer = window.setTimeout(navigate, duration + 180);
      return true;
    };
  };

  const initializeWorks = () => {
    if (!projectGrid || !projects.length) return;

    const main = projectGrid.closest(".works-main");
    const bySlug = new Map(projects.map((project) => [project.slug, project]));
    // 새로고침은 기본 목록으로 시작하고, 상세에서 돌아올 때만 사용하던 보기를 복원한다.
    const backNavigation = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
    const saved = worksCloseEntry?.view ?? (backNavigation ? history.state?.worksView : null);
    const selected = main.querySelector("[data-selected-projects]");
    const destinations = main.querySelector("[data-calmato-links]");
    const archive = main.querySelector("[data-project-index]");
    const filters = [...main.querySelectorAll("[data-filter]")];
    const startTransition = initializeWorksProjectTransition();

    const createLink = (project, className, { alternate = false, title = project.title, icon } = {}) => {
      const link = document.createElement("a");
      link.className = className;
      const section = project.section;
      link.href = section || project.href;
      link.dataset.projectSlug = project.slug;
      if (project.external && !section) {
        link.target = "_blank";
        link.rel = "noreferrer";
      }

      const media = document.createElement("span");
      media.className = "work-media";
      const image = document.createElement("img");
      const preview = icon || project.image;
      image.alt = "";
      image.draggable = false;
      image.decoding = "async";
      const isCover = className === "project-card" && !alternate && project.slug === "calmato-youtube";
      image.loading = isCover ? "eager" : "lazy";
      if (isCover) image.fetchPriority = "high";
      if (project.albumCover) {
        // 앨범이 현재 사진 묶음과 겹치지 않는 썸네일을 배정한다.
        image.dataset.photoCover = "";
      } else {
        const source = alternate && project.alternate ? project.alternate : preview;
        image.src = source;
      }
      if (alternate && project.alternateMark) {
        media.dataset.mark = project.alternateMark;
        const mark = document.createElement("span");
        mark.className = "canvas-wordmark";
        mark.append(image);
        media.append(mark);
      } else {
        media.append(image);
      }

      const caption = document.createElement("span");
      caption.className = "work-caption";
      const name = document.createElement("span");
      name.className = "work-title";
      name.textContent = title;
      const type = document.createElement("span");
      type.className = "work-type";
      type.textContent = project.description;
      caption.append(name, type);
      link.append(media, caption);
      return link;
    };

    const highlights = [
      ["calmato", "음악과 영상을 감상하고 듣고 싶은 곡을 신청하는 공간입니다.", ["UX/UI", "Responsive Web"]],
      ["beerby", "원하는 맥주를 찾고 가까운 매장에서 픽업하는 과정을 설계했습니다.", ["UX/UI", "Mobile App"]],
      ["ace", "제 이름과 에이스 카드에서 출발한 개인 브랜드입니다.", ["Brand Identity", "Personal"]],
    ];
    for (const [slug, description, tags] of highlights) {
      const project = bySlug.get(slug);
      if (!project) continue;
      const link = createLink(project, "selected-link", { alternate: slug === "calmato" });
      link.querySelector(".work-type").textContent = description;
      link.style.setProperty("--cover", `url("${link.querySelector("img").src}")`);
      const labels = document.createElement("span");
      labels.className = "work-tags";
      for (const tag of tags) {
        const label = document.createElement("span");
        label.textContent = tag;
        labels.append(label);
      }
      link.append(labels);
      selected.append(link);
    }

    // Marion이 없는 기기에서는 같은 글꼴로 만든 제목 벡터를 사용한다.
    document.fonts?.load('400 48px "Marion"', "Calmato").catch(() => {
      main.querySelector("#calmato-works-title").classList.add("use-wordmark");
    });

    const calmatoLinks = [
      ["calmato-dashboard", "Calmato Dashboard", "제작 일정과 신청곡을 관리하는 내부 도구", "calmato-dashboard-favicon.svg"],
      ["calmato", "Calmato Website", "구독자와 소통하는 브랜드 웹사이트", "calmato-website-favicon.svg"],
    ];
    for (const [slug, title, subtitle, icon] of calmatoLinks) {
      const project = bySlug.get(slug);
      if (!project) continue;
      const link = createLink(project, "calmato-link", { title, icon: `assets/works/${icon}` });
      link.querySelector(".work-type").textContent = subtitle;
      destinations.append(link);
    }

    for (const project of projects) {
      const link = createLink(project, "archive-link");
      link.dataset.category = project.category;
      const duration = document.createElement("span");
      duration.className = "work-duration";
      duration.textContent = project.duration || "—";
      link.querySelector(".work-caption").append(duration);
      archive.append(link);
    }

    let activeFilter = "all";
    const filterProjects = (category) => {
      activeFilter = category;
      for (const button of filters) {
        button.setAttribute("aria-pressed", String(button.dataset.filter === category));
      }
      for (const row of archive.children) {
        row.hidden = category !== "all" && row.dataset.category !== category;
      }
    };
    filters.forEach((button) => {
      button.addEventListener("click", () => filterProjects(button.dataset.filter));
    });
    if (saved?.filter && filters.some((button) => button.dataset.filter === saved.filter)) {
      filterProjects(saved.filter);
    }

    const options = main.querySelectorAll("[data-view]");
    const setLayout = (layout) => {
      archive.dataset.layout = layout;
      for (const button of options) {
        button.setAttribute("aria-pressed", String(button.dataset.view === layout));
      }
    };
    options.forEach((button) => {
      button.addEventListener("click", () => setLayout(button.dataset.view));
    });
    if (saved?.layout === "grid") setLayout("grid");

    const footer = document.querySelector("[data-footer-projects]");
    const extra = document.querySelector("#extra-projects");
    const more = document.querySelector("[data-more-projects]");
    projectSequence.forEach((project, index) => {
      const link = document.createElement("a");
      link.href = project.href;
      link.dataset.projectSlug = project.slug;
      link.textContent = project.title;
      (index < 4 ? footer : extra).append(link);
    });
    more.hidden = !extra.childElementCount;
    const expandProjects = (open) => {
      extra.inert = !open;
      more.setAttribute("aria-expanded", String(open));
      more.firstElementChild.textContent = open ? "Less" : "More";
    };
    more.addEventListener("click", () => expandProjects(extra.inert));
    if (saved?.language === "en") main.querySelector('[data-language="en"]')?.click();
    if (saved?.expanded) expandProjects(true);

    const canvas = initializeWorksCanvas(saved, createLink);
    if (worksCloseEntry && saved) window.scrollTo({ top: saved.scroll, behavior: "instant" });
    initializeChannelWave(main.querySelector(".channel-wave"));
    initializeChannelSlider(main.querySelector(".channel-slider"));
    initializeGalleryScroll();
    if (!prefersReducedMotion) initializeSectionReveals();

    // 상세 페이지 복귀나 섹션 바로가기에는 첫 방문 안내를 다시 띄우지 않는다.
    const hint = main.querySelector(".gallery-hint");
    if (!worksCloseEntry && !saved && (!location.hash || location.hash === "#gallery")) {
      hint.classList.add("is-visible");
      const controller = new AbortController();
      const dismiss = () => {
        controller.abort();
        hint.remove();
      };
      const options = { passive: true, signal: controller.signal };
      for (const event of ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "pagehide"]) {
        window.addEventListener(event, dismiss, options);
      }
      hint.addEventListener("animationend", dismiss, options);
    } else {
      hint.remove();
    }

    body.addEventListener("click", (event) => {
      const link = event.target.closest("a[data-project-slug]");
      if (!link || !isPlainClick(event)) return;
      const project = bySlug.get(link.dataset.projectSlug);
      if (!project || project.external || project.sequence === false) return;

      const view = {
        ...canvas.position(), scroll: window.scrollY,
        filter: activeFilter, layout: archive.dataset.layout, expanded: !extra.inert,
        language: main.querySelector('[data-language][aria-pressed="true"]')?.dataset.language,
      };
      history.replaceState({ ...history.state, worksView: view }, "");
      if (startTransition(link.href, view)) {
        event.preventDefault();
      }
    });
  };

  const initializeWorksCanvas = (saved, createLink) => {
    // One copy per project in each half. The second set starts two columns over.
    const columns = 5;
    const halfRows = Math.max(2, Math.ceil(projects.length / columns));
    const rows = halfRows * 2;
    // 첫 배치와 한 번 더 등장하는 배치의 너비, 가로세로 비율, 가로 오프셋
    const layout = [
      ["철거병단",          [0.57, 1, 0.04],     [0.72, 4/3, -0.04]],
      ["ace",              [0.67, 3/4, -0.04],  [0.49, 4/3, 0.09]],
      ["calmato-youtube",  [0.78, 1.5, 0.02],   [0.58, 4/3, -0.04]],
      ["beerby",           [0.56, 1, -0.06],    [0.68, 3/4, -0.03]],
      ["unsplash",         [0.55, 3/4, -0.08],  [0.74, 1, 0.06]],
      ["brand-new-day",    [0.7, 4/3, -0.07],   [0.62, 1.6, -0.08]],
      ["calmato-dashboard",[0.54, 4/3, 0.09],   [0.78, 4/3, 0.05]],
      ["onthetrip",        [0.6, 1.55, -0.08],  [0.5, 1, 0.08]],
      ["zippo",            [0.73, 4/3, 0.07],   [0.6, 1.52, -0.09]],
      ["calmato",          [0.7, 4/3, 0.02],    [0.62, 1.38, -0.06]],
    ];
    const order = new Map(layout.map(([slug], index) => [slug, index]));
    const ordered = [...projects].sort((a, b) =>
      (order.get(a.slug) ?? layout.length) - (order.get(b.slug) ?? layout.length)
    );
    const cards = [];
    const lanes = Array.from({ length: columns }, () => []);
    for (const alternate of [false, true]) {
      ordered.forEach((project, index) => {
        const slot = order.get(project.slug);
        const [scale, ratio, shift] = layout[slot]?.[alternate ? 2 : 1] || [0.65, 4/3, 0];
        const link = createLink(project, "project-card", { alternate });
        link.draggable = false;
        if (alternate) {
          link.tabIndex = -1;
          link.setAttribute("aria-hidden", "true");
        }
        const column = (index + (alternate ? 2 : 0)) % columns;
        const cover = link.querySelector("[data-photo-cover]");
        const card = { link, scale, shift, cover };
        cards.push(card);
        lanes[column].push(card);
        link.style.setProperty("--media-ratio", ratio);
        projectGrid.append(link);
      });
    }

    let width, height, stepX, stepY;
    let panX = saved?.x ?? 0;
    let panY = saved?.y ?? 0;
    let frame = 0;
    const wrap = (position, period) => position - Math.round(position / period) * period;

    // Wrap only beyond the clipping edge, without cloning nodes or loading more images.
    const paint = () => {
      frame = 0;
      panX = wrap(panX, columns);
      panY = wrap(panY, rows);
      for (const card of cards) {
        // 중앙의 원래 좌표를 기준으로 양옆의 간격과 깊이만 곡면에 투영한다.
        const column = wrap(card.posX + panX, columns);
        const row = wrap(card.posY + panY, rows);
        // 한 프레임에 화면 끝을 건너뛰는 키보드 이동도 같은 순환으로 처리한다.
        if (card.cover) {
          if (card.lastColumn !== undefined && (
            Math.abs(column - card.lastColumn) > columns / 2 ||
            Math.abs(row - card.lastRow) > rows / 2
          )) {
            card.cover.dispatchEvent(new Event("canvaswrap"));
          }
          card.lastColumn = column;
          card.lastRow = row;
        }
        const dx = column * stepX;
        const dy = row * stepY;
        const side = Math.min(1.1, Math.abs(dx) / (width / 2));
        const depth = side * side;
        const x = width / 2 + dx * (1 - 0.055 * depth);
        const y = height / 2 + dy * (1 - 0.06 * depth);
        const turn = Math.sign(dx) * 36 * depth;
        const scale = 1 - 0.13 * depth;
        card.link.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)
          perspective(${Math.max(width * 0.75, 560)}px) rotateY(${turn}deg) scale(${scale})`;
        card.link.style.opacity = 1 - depth * 0.23;
      }
    };
    const move = (dx, dy) => {
      panX += dx / stepX;
      panY += dy / stepY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const resize = () => {
      width = projectGrid.clientWidth;
      height = projectGrid.clientHeight;
      const narrow = width < 640;
      const offset = narrow ? 0.44 : (width < 1000 ? 0 : 0.14);
      stepX = Math.max(186, Math.min(width * (narrow ? 0.48 : 0.32), 286), width * 0.254);
      const base = Math.min(stepX, Math.max(260, height * 0.59));
      for (const card of cards) {
        card.link.style.width = `${Math.max(110, base * card.scale)}px`;
      }

      // 이미지와 캡션의 실제 높이를 더한 다음 열마다 남는 간격을 나눠 준다.
      // 모든 열은 같은 길이로 순환하고, 화면 밖에 있을 때만 반대쪽으로 넘어간다.
      for (const card of cards) card.height = card.link.offsetHeight;
      const totals = lanes.map(lane => lane.reduce((sum, card) => sum + card.height, 0));
      const minGap = Math.max(36, base * 0.2);
      const cycle = Math.max(
        ...totals.map((total, i) => total + lanes[i].length * minGap),
        height / 0.92 + Math.max(...cards.map(card => card.height)) + 2,
      );
      stepY = cycle / rows;
      const starts = narrow
        ? [0.27, 0.36, 0.19, 0.33, 0.16]
        : [0.22, height > width ? 0.2 : 0.33, 0.26, 0.47, 0.21];
      lanes.forEach((lane, column) => {
        if (!lane.length) return;
        const gap = (cycle - totals[column]) / lane.length;
        let top = (starts[column] - 0.5) * height - lane[0].height / 2 + 22;
        for (const card of lane) {
          card.posX = column - 2 + card.shift - offset;
          card.posY = (top + card.height / 2) / stepY;
          top += card.height + gap;
        }
      });
      if (frame) cancelAnimationFrame(frame);
      paint();
    };
    resize();
    const center = (card) => {
      panX = -card.posX;
      panY = -card.posY;
      paint();
    };
    if (worksCloseEntry && !saved) {
      const previous = cards.find((card) => card.link.dataset.projectSlug === worksCloseEntry.slug);
      if (previous) center(previous);
    }
    new ResizeObserver(resize).observe(projectGrid);

    let drag = null;
    let blockClick = false;
    projectGrid.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      blockClick = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    projectGrid.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!blockClick) {
        if (Math.hypot(dx, dy) < 6) return;
        if (event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) return;
        blockClick = true;
        projectGrid.setPointerCapture(event.pointerId);
        projectGrid.classList.add("is-dragging");
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
      move(dx, dy);
    });
    const endDrag = (event) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      projectGrid.classList.remove("is-dragging");
    };
    projectGrid.addEventListener("pointerup", endDrag);
    projectGrid.addEventListener("pointercancel", endDrag);
    projectGrid.addEventListener("lostpointercapture", (event) => {
      if (event.target === projectGrid) endDrag(event);
    });
    projectGrid.addEventListener("click", (event) => {
      if (blockClick && event.detail > 0) event.preventDefault();
    }, true);
    projectGrid.addEventListener("wheel", (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
      move(-event.deltaX * unit, 0);
    }, { passive: false });

    projectGrid.addEventListener("focusin", (event) => {
      if (!event.target.matches(":focus-visible")) return;
      const card = cards.find((item) => item.link === event.target);
      if (card) center(card);
    });
    projectGrid.addEventListener("keydown", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const directions = {
        ArrowLeft: [stepX, 0], ArrowRight: [-stepX, 0],
        ArrowUp: [0, stepY], ArrowDown: [0, -stepY],
      };
      if (!Object.hasOwn(directions, event.key)) return;
      event.preventDefault();
      projectGrid.focus({ preventScroll: true });
      move(...directions[event.key]);
    });

    return { position: () => ({ x: panX, y: panY }) };
  };

  const initializeSectionReveals = () => {
    if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
    // 제목과 콘텐츠가 아래에서 진입할 때만 실행한다. 복귀한 위치의 콘텐츠는 바로 보인다.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, boundingClientRect, isIntersecting } of entries) {
        if (!isIntersecting || boundingClientRect.top < innerHeight / 3 || target.matches(":focus-within")) continue;
        if (target.getAnimations().some((motion) => motion.id === "section-in")) continue;
        const distance = Math.min(104, Math.max(60, innerHeight * .105));
        target.animate(
          [{ opacity: 0, translate: `0 ${distance}px` }, { opacity: 1, translate: "0 0" }],
          { id: "section-in", duration: 920, easing: "ease-in-out" },
        );
      }
    });
    const blocks = ".works-content > section > :not(.archive-list), .archive-link, .footer-inner";
    document.querySelectorAll(blocks).forEach((block) => observer.observe(block));
  };

  const initializeGalleryScroll = () => {
    const about = document.querySelector("#about");
    const caption = document.querySelector(".gallery-caption");
    let aboutTop;
    let lastOffset = -1;
    const updateDepth = () => {
      const offset = Math.max(0, Math.min(aboutTop, window.scrollY));
      if (offset === lastOffset) return;
      lastOffset = offset;
      if (!prefersReducedMotion) projectGrid.style.translate = `0 ${offset * 0.35}px`;

      // About이 화면의 1/6에서 1/3까지 올라오는 동안 제목과 안내를 함께 지운다.
      const fade = Math.max(0, Math.min(1, 6 * offset / aboutTop - 1));
      caption.style.opacity = String(1 - fade * fade * (3 - 2 * fade));
      caption.inert = fade === 1;
    };
    const measure = () => {
      aboutTop = Math.round(about.getBoundingClientRect().top + window.scrollY);
      lastOffset = -1;
      updateDepth();
    };
    window.addEventListener("scroll", updateDepth, { passive: true });
    window.addEventListener("pageshow", measure);
    window.addEventListener("resize", measure);
    measure();
    if (prefersReducedMotion) return;

    // About에 들어올 때만 정렬한다. 이미 정렬된 화면에서는 양쪽으로 자유롭게 나간다.
    const shouldSnap = (from, to) =>
      (from < aboutTop - 1 && to > from && to >= aboutTop / 3) ||
      (from > aboutTop + 1 && to < from && to <= aboutTop + window.innerHeight / 3);
    let frame = 0;
    let target = 0;
    let current = 0;
    let previousTime = 0;
    let snap = null;
    let lastWheel = 0;
    let nativeStart = null;
    let settleTimer;
    const cancel = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      snap = null;
      nativeStart = null;
      clearTimeout(settleTimer);
    };
    // 기존 휠의 속도를 시작 기울기로 넘겨 정렬 중간에 멈칫하지 않게 한다.
    const snapToAbout = () => {
      const distance = aboutTop - current;
      if (Math.abs(distance) <= 1) return;
      const duration = 440 + 600 * Math.sqrt(Math.min(1, Math.abs(distance) / aboutTop));
      const velocity = frame ? (target - current) / 145 : 0;
      const slope = Math.max(0, Math.min(2.4, velocity * duration / distance));
      snap = { from: current, start: performance.now(), direction: Math.sign(distance), duration, slope };
      target = aboutTop;
      if (!frame) frame = requestAnimationFrame(advance);
    };
    const advance = (now) => {
      const elapsed = Math.max(1, now - previousTime);
      previousTime = now;
      if (snap) {
        const t = Math.max(0, Math.min(1, (now - snap.start) / snap.duration));
        const progress = t * t * (3 - 2 * t) + snap.slope * t * (1 - t) ** 2;
        current = snap.from + (target - snap.from) * progress;
      } else {
        current += (target - current) * (1 - Math.exp(-elapsed / 145));
      }
      const finished = Math.abs(target - current) < 0.6;
      window.scrollTo({ top: finished ? target : current, behavior: "instant" });
      frame = finished ? 0 : requestAnimationFrame(advance);
    };
    window.addEventListener("wheel", (event) => {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
        event.metaKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        document.querySelector("dialog[open]") || body.classList.contains("is-project-transitioning")) return;
      if (nativeStart !== null) cancel();
      const now = performance.now();
      const direction = Math.sign(event.deltaY);
      // 트랙패드의 남은 관성이 한 번의 제스처로 다음 섹션까지 넘기지 않도록 한다.
      const momentum = now - lastWheel < 170 && Math.abs(event.deltaY) < 4;
      lastWheel = now;
      if (snap && direction === snap.direction && (frame || momentum)) {
        event.preventDefault();
        return;
      }
      if (snap) cancel();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      if (!frame) {
        current = target = window.scrollY;
        previousTime = now;
      }
      const limit = root.scrollHeight - root.clientHeight;
      const next = Math.max(0, Math.min(limit, target + event.deltaY * unit));
      if (shouldSnap(target, next)) {
        event.preventDefault();
        snapToAbout();
        return;
      }
      target = next;
      if (!frame && current === target) return;
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(advance);
    }, { passive: false });
    for (const event of ["pointerdown", "keydown", "pagehide", "popstate", "hashchange"]) {
      window.addEventListener(event, cancel, { passive: true });
    }
    // 모바일 주소창이 접히면서 발생하는 resize는 진행 중인 스와이프를 취소하지 않는다.
    window.addEventListener("resize", () => { if (frame) cancel(); });

    // 첫 화면의 두 About 링크도 휠과 같은 속도로 이동한다.
    document.querySelectorAll('a[href="#about"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        if (!isPlainClick(event) || window.scrollY >= aboutTop - 1) return;
        event.preventDefault();
        cancel();
        if (location.hash !== "#about") history.pushState(null, "", "#about");
        about.focus({ preventScroll: true });
        current = window.scrollY;
        snapToAbout();
      });
    });

    // 터치와 키보드는 기본 스크롤이 끝날 때만 보정한다.
    let touching = false;
    const settle = () => {
      if (touching || nativeStart === null) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        const from = nativeStart;
        nativeStart = null;
        if (shouldSnap(from, window.scrollY) && Math.abs(window.scrollY - aboutTop) < aboutTop) {
          current = window.scrollY;
          snapToAbout();
        }
      }, 70);
    };
    window.addEventListener("keydown", (event) => {
      if (!event.defaultPrevented && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " "].includes(event.key)) {
        nativeStart = window.scrollY;
        settle();
      }
    });
    window.addEventListener("touchstart", (event) => {
      touching = true;
      nativeStart = event.touches.length === 1 ? window.scrollY : null;
    }, { passive: true });
    const endTouch = () => {
      touching = false;
      settle();
    };
    window.addEventListener("touchend", endTouch, { passive: true });
    window.addEventListener("touchcancel", endTouch, { passive: true });
    window.addEventListener("scroll", settle, { passive: true });
  };

  const initializeChannelWave = (wave) => {
    const heights = [3, 7, 5, 11, 9, 22, 30, 19, 12, 18, 30, 45, 58, 35, 24, 32, 48, 54, 38, 24, 19, 27, 20, 14, 16, 11, 5, 8, 3];
    heights.forEach((height, i) => {
      const bar = document.createElementNS(wave.namespaceURI, "line");
      const x = 2 + i * 6;
      bar.setAttribute("x1", x);
      bar.setAttribute("x2", x);
      bar.setAttribute("y1", 32 - height / 2);
      bar.setAttribute("y2", 32 + height / 2);
      bar.style.setProperty("--phase", `-${(heights.length - i) * 110 + (i % 3) * 45}ms`);
      wave.append(bar);
    });
    if (!("IntersectionObserver" in window)) {
      wave.classList.add("is-playing");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      wave.classList.toggle("is-playing", entry.isIntersecting);
    });
    observer.observe(wave);
  };

  const initializeChannelSlider = (slider) => {
    const track = slider.querySelector("[data-calmato-video-grid]");
    const cards = [...track.querySelectorAll("[data-calmato-video-card]")];
    if (!cards.length) return;
    const controls = slider.querySelector(".calmato-video-controls");
    const count = slider.querySelector(".channel-count");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pageSize = () => Number(getComputedStyle(slider).getPropertyValue("--videos-per-page")) || 1;
    const number = (n) => String(n).padStart(2, "0");
    let size = pageSize();
    let page = 0;
    let playing = null;

    // 하나의 플레이어만 유지한다. 다른 영상이나 다음 목록을 열면 이전 소리도 멈춘다.
    const stopVideo = () => {
      if (!playing) return;
      playing.querySelector("iframe").remove();
      playing = null;
    };

    for (const card of cards) {
      const link = card.querySelector("a");
      const id = new URL(link.href).pathname.slice(1);
      const title = link.textContent;
      link.setAttribute("aria-label", `${title} · YouTube에서 열기`);

      const preview = document.createElement("button");
      preview.type = "button";
      preview.className = "channel-preview";
      preview.setAttribute("aria-label", `${title} 재생`);
      const poster = new Image();
      poster.alt = "";
      poster.loading = "lazy";
      poster.draggable = false;
      poster.addEventListener("error", () => {
        if (poster.src.endsWith("maxresdefault.jpg")) {
          poster.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
        } else {
          poster.remove();
        }
      });
      poster.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
      preview.append(poster);
      card.prepend(preview);

      preview.addEventListener("click", () => {
        stopVideo();
        const player = document.createElement("iframe");
        player.title = `Calmato · ${title}`;
        player.referrerPolicy = "strict-origin-when-cross-origin";
        player.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
        player.allowFullscreen = true;
        player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
        preview.before(player);
        playing = card;
        player.focus({ preventScroll: true });
      });
    }

    const show = (index, direction = 0) => {
      const total = Math.ceil(cards.length / size);
      page = (index + total) % total;
      const start = page * size;
      const visible = cards.slice(start, start + size);
      const restoreFocus = track.contains(document.activeElement);
      if (!visible.includes(playing)) stopVideo();
      // 중간에 빈 그리드가 레이아웃에 반영되지 않게 읽기와 쓰기를 분리한다.
      track.getAnimations({ subtree: true }).forEach((motion) => motion.cancel());
      for (const card of cards) card.hidden = !visible.includes(card);
      controls.hidden = total <= 1;
      count.textContent = `${number(page + 1)} / ${number(total)}`;
      if (restoreFocus && direction) visible[0].querySelector("button").focus({ preventScroll: true });
      if (!direction || reducedMotion.matches) return;
      visible.forEach((card, i) => {
        card.animate([
          { opacity: 0, transform: `translateX(${direction * 12}%)` },
          { opacity: 1, transform: "translateX(0)" },
        ], {
          duration: 520, delay: i * 45, fill: "backwards",
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
      });
    };

    show(0);
    const move = (step) => show(page + step, step);
    controls.querySelectorAll("[data-slide-step]").forEach((button) => {
      button.addEventListener("click", () => move(Number(button.dataset.slideStep)));
    });
    slider.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    });

    // 터치와 마우스 모두 가로로 넘길 수 있게 하고 드래그가 재생 클릭이 되지 않게 한다.
    let drag = null;
    let swiped = false;
    track.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      swiped = false;
      drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
      event.target.setPointerCapture(event.pointerId);
    });
    track.addEventListener("pointerup", (event) => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag = null;
      swiped = Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.3);
      if (swiped) move(dx < 0 ? 1 : -1);
    });
    track.addEventListener("lostpointercapture", () => { drag = null; });
    track.addEventListener("click", (event) => {
      if (!swiped || !event.detail) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    new ResizeObserver(() => {
      const nextSize = pageSize();
      if (nextSize === size) return;
      const keep = playing || track.querySelector("article:focus-within") || cards[page * size];
      size = nextSize;
      show(Math.floor(cards.indexOf(keep) / size));
    }).observe(track);
  };

  initializeWorks();
})();
