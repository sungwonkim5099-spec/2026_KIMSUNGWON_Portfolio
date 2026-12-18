(() => {
  const { entry: worksCloseEntry, rememberEntry, isPlainClick } = portfolioNavigation;
  const root = document.documentElement;
  const projectGrid = document.querySelector("[data-project-grid]");
  const body = document.body;
  const projects = window.PORTFOLIO_PROJECTS;
  const projectSequence = window.PORTFOLIO_PROJECT_SEQUENCE;
  const reducedMotion = portfolioMotion.reduced;

  if (worksCloseEntry) root.classList.add("is-works-close-entry");

  const smoothstep = (t) => t * t * (3 - 2 * t);

  const initializeWorksProjectTransition = () => {
    const duration = 1560;
    const overlay = document.createElement("div");
    overlay.className = "project-transition-loader";
    overlay.style.setProperty("--project-transition-loader-duration", `${duration}ms`);
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="project-transition-loader-mark">
        <svg class="project-transition-brush" viewBox="0 0 104 104" aria-hidden="true">
          <mask id="brush-reveal">
            <!-- 굵은 획 앞에 가느다란 붓털이 서로 다른 길이로 닿는다. -->
            <g fill="none" stroke="white" stroke-linecap="round" stroke-dashoffset="360">
              <path d="M47 13.32 A39 39 0 1 1 39 15.23" pathLength="360"
                stroke-width="10" stroke-dasharray="360 380"/>
              <path d="M47.18 14.71 A37.6 37.6 0 1 1 39.47 16.55" pathLength="360"
                stroke-width=".75" stroke-dasharray="370 380"/>
              <path d="M47 13.32 A39 39 0 1 1 39 15.23" pathLength="360"
                stroke-width="1.2" stroke-dasharray="372 380"/>
              <path d="M46.82 11.88 A40.45 40.45 0 1 1 38.52 13.86" pathLength="360"
                stroke-width=".6" stroke-dasharray="369 380"/>
            </g>
          </mask>
          <image href="./assets/works/brush-ring.svg?v=2" width="104" height="104" mask="url(#brush-reveal)"/>
        </svg>
        <img src="./assets/nav-logo.svg" alt="">
      </div>
    `;
    document.body.append(overlay);

    let timer = 0;

    const reset = () => {
      window.clearTimeout(timer);
      timer = 0;
      overlay.classList.remove("is-active");
    };
    window.addEventListener("pagehide", reset);

    return (href, view) => {
      if (timer) return true;

      const destination = new URL(href, window.location.href);
      if (destination.origin !== window.location.origin) return false;
      if (reducedMotion.matches) {
        rememberEntry(destination, view);
        return false;
      }

      overlay.classList.add("is-active");
      timer = window.setTimeout(() => {
        rememberEntry(destination, view);
        window.location.assign(destination.href);
      }, duration);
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
      media.append(image);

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
      ["calmato", "채널의 브랜드 경험을 구독자와의 소통으로 확장한 웹사이트입니다. ", ["UX/UI", "Responsive Web"]],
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
      ["calmato-dashboard", "콘텐츠 제작과 운영을 위한 워크스페이스", "calmato-dashboard-favicon.svg", "Dashboard"],
      ["calmato", "콘텐츠 소개와 브랜드 경험을 확장하는 웹사이트", "calmato-website-favicon.svg", "Website"],
    ];
    for (const [slug, subtitle, icon, title] of calmatoLinks) {
      const project = bySlug.get(slug);
      if (!project) continue;
      const link = createLink(project, "calmato-link", { title, icon: `assets/works/${icon}` });
      link.querySelector(".work-type").textContent = subtitle;
      destinations.append(link);
    }

    // YYYY.MM과 YYYY.MM.DD는 문자열 순서가 날짜 순서와 같다.
    const startDate = ({ duration = "" }) => duration.split(" ", 1)[0];
    const archiveProjects = [...projects].sort((a, b) =>
      Number(a.slug === "unsplash") - Number(b.slug === "unsplash") ||
      startDate(b).localeCompare(startDate(a))
    );
    for (const project of archiveProjects) {
      const link = createLink(project, "archive-link");
      link.dataset.category = project.category;
      const duration = document.createElement("span");
      duration.className = "work-duration";
      duration.textContent = project.duration || "-";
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
    const showResults = () => {
      archive.querySelectorAll(".archive-link:not([hidden])").forEach((link, i) => {
        portfolioMotion.enter(link, { y: 14, duration: 350, delay: Math.min(i, 5) * 25 });
      });
    };
    filters.forEach((button) => {
      button.addEventListener("click", () => {
        if (activeFilter === button.dataset.filter) return;
        filterProjects(button.dataset.filter);
        showResults();
      });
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
      button.addEventListener("click", () => {
        if (archive.dataset.layout === button.dataset.view) return;
        setLayout(button.dataset.view);
        showResults();
      });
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
    initializeChannelWave(main.querySelector(".channel-wave"));
    initializeChannelSlider(main.querySelector(".channel-slider"));
    // 영상 미리보기가 높이를 차지한 다음에 푸터까지 원래 위치를 복원한다.
    if (worksCloseEntry && saved) window.scrollTo({ top: saved.scroll, behavior: "instant" });
    initializeGalleryFade(main.querySelector("#about"));
    // 모바일에서 길어지는 목록은 행별로, 페이지 끝에서 멈추는 푸터는 한 덩어리로 전환한다.
    initializeSectionFades(document.querySelectorAll(`
      .works-content > section:not(#about) > :not(.archive-list, .selected-projects, .album-grid, .sr-only),
      .selected-link, .archive-link, .album-grid > button, .footer-inner
    `));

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

    let width, height, stepX, stepY, radius;
    let panX = saved?.x ?? 0;
    let panY = saved?.y ?? 0;
    let frame = 0;
    let inertia = null;
    const wrap = (position, period) => position - Math.round(position / period) * period;

    const paint = (now) => {
      frame = 0;
      if (inertia) {
        // 놓은 속도에서 시작해 마지막에 속도와 가속도가 함께 0이 되도록 한다.
        const t = Math.min(1, Math.max(0, (now - inertia.start) / inertia.duration));
        const progress = 1 - (1 - t) ** 4;
        panX = inertia.x + inertia.dx * progress;
        panY = inertia.y + inertia.dy * progress;
        if (t < 1) frame = requestAnimationFrame(paint);
        else inertia = null;
      }
      panX = wrap(panX, columns);
      panY = wrap(panY, rows);
      for (const card of cards) {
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
        // 중심에서의 거리를 구면의 호 길이로 쓴다. 같은 축으로 위치와 법선을 함께 회전한다.
        const angle = Math.hypot(dx, dy) / radius;
        card.link.style.transform = `translate3d(-50%, -50%, ${-radius}px)
          rotate3d(${-dy}, ${dx}, 0, ${angle}rad) translateZ(${radius}px)`;
        card.link.style.opacity = Math.max(0, 1 - 1.75 * (1 - Math.cos(angle)));
      }
    };
    const move = (dx, dy) => {
      inertia = null;
      panX += dx / stepX;
      panY += dy / stepY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const resetMotion = () => {
      inertia = null;
      cancelAnimationFrame(frame);
      paint();
    };
    const resize = () => {
      width = projectGrid.clientWidth;
      height = projectGrid.clientHeight;
      radius = Math.max(640, Math.hypot(width, height) * 0.9);
      projectGrid.style.setProperty("--sphere-radius", `${radius}px`);
      const landscape = width > height && height <= 520 && width < 1024;
      const narrow = width < 640 && !landscape;
      const offset = narrow ? 0.49 : (width < 1000 ? 0 : 0.14);
      const spacing = narrow ? width * .51 : Math.max(186, Math.min(width * .32, 286));
      let base = Math.min(Math.max(spacing, width * .254), Math.max(260, height * .59));
      if (narrow) base = Math.min(width * .58, height * .42);
      if (landscape) base = Math.min(base, height * .46);
      // 가장자리의 원근 압축을 고려해 카드가 화면을 완전히 벗어난 뒤 순환시킨다.
      stepX = Math.max(spacing, width * 0.285);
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
        height * 1.23 + Math.max(...cards.map(card => card.height)) + 2,
      );
      stepY = cycle / rows;
      let starts = [0.22, height > width ? 0.2 : 0.33, 0.26, 0.47, 0.21];
      if (narrow) starts = [0.27, 0.36, 0.19, 0.29, 0.16];
      if (landscape) starts = [0.24, 0.38, 0.31, 0.4, 0.28];
      lanes.forEach((lane, column) => {
        if (!lane.length) return;
        const gap = (cycle - totals[column]) / lane.length;
        let top = (starts[column] - 0.5) * height - lane[0].height / 2 + 22;
        for (const card of lane) {
          card.posX = column - 2 + card.shift * (narrow ? .45 : 1) - offset;
          card.posY = (top + card.height / 2) / stepY;
          top += card.height + gap;
        }
      });
      resetMotion();
    };
    resize();
    const center = (card) => {
      panX = -card.posX;
      panY = -card.posY;
      resetMotion();
    };
    if (worksCloseEntry && !saved) {
      const previous = cards.find((card) => card.link.dataset.projectSlug === worksCloseEntry.slug);
      if (previous) center(previous);
    }
    new ResizeObserver(resize).observe(projectGrid);
    reducedMotion.addEventListener("change", resetMotion);
    window.addEventListener("pagehide", () => { inertia = null; });

    let drag = null;
    let blockClick = false;
    const clearDrag = () => {
      drag = null;
      projectGrid.classList.remove("is-dragging");
    };
    projectGrid.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && !event.isPrimary) {
        clearDrag();
        return;
      }
      if (event.button !== 0 || !event.isPrimary) return;
      inertia = null;
      blockClick = false;
      drag = {
        id: event.pointerId, touch: event.pointerType === "touch",
        x: event.clientX, y: event.clientY, time: event.timeStamp, vx: 0, vy: 0,
      };
    });
    // touchmove와 pointermove 중 먼저 도착한 입력으로 한 번만 방향을 결정한다.
    const beginDrag = (point, time) => {
      if (blockClick) return true;
      const dx = point.clientX - drag.x;
      const dy = point.clientY - drag.y;
      if (Math.hypot(dx, dy) < (drag.touch ? 8 : 6)) return false;
      // 뚜렷한 세로 스와이프는 페이지에 맡기되, 잠깐 눌렀다면 어느 방향으로든 회전한다.
      if (drag.touch && Math.abs(dy) > 1.75 * Math.abs(dx) && time - drag.time < 180) {
        clearDrag();
        return false;
      }
      blockClick = true;
      projectGrid.setPointerCapture(drag.id);
      projectGrid.classList.add("is-dragging");
      return true;
    };
    projectGrid.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id || !beginDrag(event, event.timeStamp)) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      // 최근의 방향 전환을 반영하면서 단일 포인터 이벤트의 속도 편차를 줄인다.
      const dt = Math.max(1, event.timeStamp - drag.time);
      const blend = 1 - Math.exp(-dt / 38);
      drag.vx += (dx / dt - drag.vx) * blend;
      drag.vy += (dy / dt - drag.vy) * blend;
      drag.time = event.timeStamp;
      drag.x = event.clientX;
      drag.y = event.clientY;
      move(dx, dy);
    });
    // 포인터 캡처만으로는 브라우저의 스크롤을 막지 못하므로 한 손가락 회전 중에만 취소한다.
    projectGrid.addEventListener("touchmove", (event) => {
      if (!drag?.touch || event.touches.length !== 1 || !event.cancelable) return;
      if (beginDrag(event.touches[0], event.timeStamp)) event.preventDefault();
    }, { passive: false });
    const endDrag = (event) => {
      if (drag?.id !== event.pointerId) return;
      if (blockClick && event.type === "pointerup" && !reducedMotion.matches) {
        // 누른 채 멈췄다 놓으면 그대로 정지하고, 빠르게 던질 때만 속도 상한을 둔다.
        const pause = Math.max(0, event.timeStamp - drag.time - 16);
        const speed = Math.hypot(drag.vx, drag.vy);
        const releaseSpeed = Math.min(speed * Math.max(0, 1 - pause / 90), 3.2, stepX * 0.0085);
        if (releaseSpeed > 0.04) {
          // 빠르게 던질수록 약 4초까지 길어진다. 속도가 세제곱으로 줄어 평균은 처음의 1/4이다.
          const duration = 1350 + 2950 * (1 - Math.exp(-releaseSpeed / 1.1));
          const distance = releaseSpeed * duration / 4;
          inertia = {
            start: performance.now(), duration, x: panX, y: panY,
            dx: (drag.vx / speed) * distance / stepX,
            dy: (drag.vy / speed) * distance / stepY,
          };
          if (!frame) frame = requestAnimationFrame(paint);
        }
      }
      clearDrag();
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

  const initializeGalleryFade = (about) => {
    const gallery = projectGrid.closest(".project-gallery");
    // 바로가기의 기준인 #about과 #intro는 고정하고 안쪽 콘텐츠만 움직인다.
    const introContent = about.querySelectorAll(".profile-bio > *, .profile-tools");
    const mobile = window.matchMedia("(max-width: 833px), (pointer: coarse)");
    // 첫 화면의 1/4부터 3/4까지 갤러리와 About·Tools를 함께 전환한다.
    const fadeStart = 0.25;
    const fadeEnd = 0.75;
    let height;
    let progress, target, previous;
    let frame = 0;
    const readProgress = () => {
      const scrollRatio = window.scrollY / height;
      return Math.min(1, Math.max(0, (scrollRatio - fadeStart) / (fadeEnd - fadeStart)));
    };
    const render = () => {
      const blend = smoothstep(progress);
      gallery.style.opacity = String(1 - blend);
      about.style.opacity = String(blend);
      about.style.pointerEvents = progress <= 0.02 ? "none" : "";
      const lift = reducedMotion.matches ? 0 : Math.min(height * 0.06, 48) * (1 - blend);
      for (const item of introContent) {
        item.style.transform = lift ? `translateY(${lift}px)` : "";
      }
      const hidden = progress >= 0.98;
      if (gallery.inert !== hidden) gallery.inert = hidden;
    };
    const tick = (now) => {
      // 한 번에 구간을 지나가도 페이드 속도를 제한하고, 방향을 바꾸면 현재 밝기에서 이어간다.
      const dt = Math.min(50, Math.max(0, now - previous));
      previous = now;
      const delta = target - progress;
      const duration = mobile.matches ? 820 : 500;
      const step = Math.min(dt / duration, Math.abs(delta) * (1 - Math.exp(-5 * dt / duration)));
      progress = Math.abs(delta) < 0.001 ? target : progress + Math.sign(delta) * step;
      render();
      frame = progress === target ? 0 : requestAnimationFrame(tick);
    };
    const update = () => {
      target = readProgress();
      if (frame || target === progress) return;
      if (reducedMotion.matches) {
        progress = target;
        render();
        return;
      }
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const restore = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      height = projectGrid.clientHeight;
      progress = target = readProgress();
      render();
    };
    // 탭 키로 아직 흐린 버튼에 진입하면 소개 영역을 읽을 수 있는 위치로 옮긴다.
    about.addEventListener("focusin", (event) => {
      if (event.target !== about && progress < 0.5 && event.target.matches(":focus-visible")) {
        about.scrollIntoView({ block: "start" });
      }
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) restore();
    });
    // 모바일 주소창이 접혀도 진행 중인 페이드는 그대로 이어간다.
    window.addEventListener("resize", () => {
      height = projectGrid.clientHeight;
      update();
    });
    reducedMotion.addEventListener("change", restore);
    restore();
  };

  const initializeSectionFades = (targets) => {
    const items = Array.from(targets, (element) => ({ element, position: 0 }));
    let frame = 0;
    let previous = 0;

    const update = () => {
      if (!frame && !reducedMotion.matches) {
        previous = performance.now();
        frame = requestAnimationFrame(render);
      }
    };

    const render = (now) => {
      frame = 0;
      const height = window.innerHeight;
      const scroll = window.scrollY;
      const entry = Math.min(height * 0.28, 260);
      const exit = Math.min(height * 0.2, 140);
      const focused = document.activeElement;
      const keyboard = focused?.matches(":focus-visible");
      // 레이아웃이 바뀐 직후에는 새 위치에 맞추고 스크롤 중에만 부드럽게 따라간다.
      const ease = now === undefined ? 1 : 1 - Math.exp(-Math.max(0, now - previous) / 65);
      previous = now;
      let moving = false;

      for (const item of items) {
        const { element, top, bottom } = item;
        // 아래쪽은 양수, 위쪽은 음수로 두어 방향을 바꿔도 같은 곡선을 되짚는다.
        const lower = Math.max(0, 1 - (height + scroll - top) / entry);
        const upper = Math.max(0, 1 - (bottom - scroll) / exit);
        const show = reducedMotion.matches || (keyboard && element.contains(focused));
        const target = show ? 0 : Math.max(-1, Math.min(1, lower - upper));
        if (ease !== 1 && item.position === target) continue;
        const delta = target - item.position;
        if (ease === 1 || Math.abs(target) === 1 || Math.abs(delta) < 0.001) {
          item.position = target;
        } else {
          item.position += delta * ease;
          moving = true;
        }
        const fade = smoothstep(Math.abs(item.position));
        const shift = Math.sign(item.position) * fade * Math.min(height * 0.06, 48);
        element.style.opacity = fade ? String(1 - fade) : "";
        element.style.transform = shift ? `translateY(${shift}px)` : "";
      }
      if (moving) frame = requestAnimationFrame(render);
    };

    // 필터, 열 수, 언어가 바뀌면 이동 효과를 제외한 문서상의 위치를 다시 잰다.
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const item of items) {
        let top = 0;
        for (let node = item.element; node; node = node.offsetParent) top += node.offsetTop;
        item.top = top;
        item.bottom = top + item.element.offsetHeight;
      }
      render();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.querySelector(".works-content"));
    for (const { element } of items) sizes.observe(element);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    reducedMotion.addEventListener("change", measure);
    measure();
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
