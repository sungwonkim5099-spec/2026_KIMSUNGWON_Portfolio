(() => {
  const { entry: detailEntry, rememberEntry, isPlainClick } = portfolioNavigation;
  const homeUrl = new URL("./", document.currentScript.src);
  const body = document.body;
  const projects = window.PORTFOLIO_PROJECTS;
  const projectSequence = window.PORTFOLIO_PROJECT_SEQUENCE;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const currentProjectSlug = body.dataset.project;
  const currentProject = projects.find((project) => project.slug === currentProjectSlug);
  const projectDetailHero = document.querySelector(".project-detail-hero");
  const projectImageStack = document.querySelector(".project-image-stack");

  // 탭이나 페이지로 돌아왔을 때 중단된 표지 영상만 다시 재생한다.
  const initializeProjectCoverMedia = () => {
    const video = projectImageStack?.querySelector(".project-image-frame:first-child > video[autoplay]");
    if (!video) return;
    const resume = () => {
      if (video.paused && !document.hidden) video.play().catch(() => {});
    };
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
  };

  const initializeProjectDetailMetadata = () => {
    if (!projectDetailHero || !currentProject) return;

    const subtitle = projectDetailHero.querySelector(".project-subtitle");
    if (subtitle) {
      const number = document.createElement("span");
      number.className = "project-number";
      number.textContent = currentProject.number;
      subtitle.prepend(number);
    }

    // 이미지 내 목차와 외부 데모 버튼을 원본 순서대로 상단에 연결한다.
    const chapters = projectImageStack?.querySelectorAll("[data-chapter][id], a[data-shortcut]");
    if (chapters?.length) {
      const shortcuts = document.createElement("nav");
      shortcuts.className = "project-shortcuts";
      shortcuts.setAttribute("aria-label", "프로젝트 목차");
      chapters.forEach((chapter) => {
        const link = document.createElement("a");
        if (chapter.dataset.shortcut) {
          link.href = chapter.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = chapter.dataset.shortcut;
        } else {
          link.href = "#" + chapter.id;
          link.textContent = chapter.dataset.chapter;
        }
        shortcuts.append(link);
      });
      projectDetailHero.querySelector(".project-hero-copy").append(shortcuts);
    }

    const projectMeta = projectDetailHero.querySelector(".project-meta");
    const projectType = currentProject.projectOwnership || currentProject.projectType;
    if (projectMeta && projectType) {
      const projectTypeItem = document.createElement("div");
      projectTypeItem.className = "project-meta-item";

      const label = document.createElement("dt");
      label.textContent = "PROJECT TYPE";

      const value = document.createElement("dd");
      value.textContent = projectType;

      projectTypeItem.append(label, value);
      projectMeta.append(projectTypeItem);
    }
  };

  const initializeProjectClose = () => {
    const closeLink = document.createElement("a");
    closeLink.className = "project-close";
    closeLink.href = homeUrl.href;
    closeLink.setAttribute("aria-label", "Close project");
    closeLink.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M4 4 16 16M16 4 4 16" stroke="currentColor" stroke-width="1.85"/>
      </svg>`;
    closeLink.addEventListener("click", (event) => {
      if (!isPlainClick(event) || !currentProject) return;
      rememberEntry(homeUrl, detailEntry?.view, currentProject.slug);
    });
    body.append(closeLink);
  };

  const initializeProjectDetailNavigation = () => {
    if (!projectImageStack || projectSequence.length < 2) return;
    if (document.querySelector("[data-project-adjacent-nav]")) return;

    const currentIndex = projectSequence.findIndex(
      (project) => project.slug === currentProjectSlug,
    );
    if (currentIndex < 0) return;

    const previousProject = projectSequence[
      (currentIndex - 1 + projectSequence.length) % projectSequence.length
    ];
    const nextProject = projectSequence[(currentIndex + 1) % projectSequence.length];

    const createAdjacentLink = (project, direction) => {
      const isPrevious = direction === "previous";
      const link = document.createElement("a");
      link.className = `project-adjacent-link project-adjacent-link--${direction}`;
      link.href = new URL(project.href, homeUrl).href;
      link.setAttribute(
        "aria-label",
        `${isPrevious ? "Previous" : "Next"} project: ${project.title}`,
      );

      const arrow = document.createElement("span");
      arrow.className = "project-adjacent-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = isPrevious ? "←" : "→";

      const content = document.createElement("span");
      content.className = "project-adjacent-content";

      const primary = document.createElement("span");
      primary.className = "project-adjacent-primary";

      const number = document.createElement("span");
      number.className = "project-adjacent-number";
      number.textContent = project.number;

      const name = document.createElement("span");
      name.className = "project-adjacent-name";
      name.textContent = project.title;

      const type = document.createElement("span");
      type.className = "project-adjacent-type";
      type.textContent = project.projectType;

      if (isPrevious) primary.append(number, name);
      else primary.append(name, number);
      content.append(primary, type);

      if (isPrevious) link.append(arrow, content);
      else link.append(content, arrow);
      return link;
    };

    const endRegion = document.createElement("section");
    endRegion.className = "project-adjacent-end";
    endRegion.dataset.projectAdjacentEnd = "";

    const sentinel = document.createElement("span");
    sentinel.className = "project-adjacent-sentinel";
    sentinel.setAttribute("aria-hidden", "true");

    const navigation = document.createElement("nav");
    navigation.className = "project-adjacent-nav project-adjacent-nav--bottom";
    navigation.dataset.projectAdjacentNav = "bottom";
    navigation.setAttribute("aria-label", "Adjacent projects");
    navigation.append(
      createAdjacentLink(previousProject, "previous"),
      createAdjacentLink(nextProject, "next"),
    );

    endRegion.append(sentinel, navigation);
    projectImageStack.insertAdjacentElement("afterend", endRegion);

    const setVisible = (isVisible) => {
      navigation.classList.toggle("is-visible", isVisible);
    };

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(sentinel);
  };

  // 닫기, 전환 버튼과 각 제목 아래의 이미지를 작은 캔버스에 한 번만 그린다.
  const createInkReader = (stack) => {
    const media = [...stack.querySelectorAll("img, video")];
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const linear = Array.from({ length: 256 }, (_, i) => {
      const value = i / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return (elements) => {
      if (!context) return;
      const areas = elements.map((element) => element.getBoundingClientRect());
      const left = Math.min(...areas.map((area) => area.left));
      const right = Math.max(...areas.map((area) => area.right));
      const scale = 0.25;
      const width = Math.max(1, Math.ceil((right - left) * scale));
      const height = Math.ceil(innerHeight * scale);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.fillStyle = "#080808";
      context.fillRect(0, 0, width, height);

      try {
        for (const source of media) {
          if (!source.naturalWidth && !source.videoWidth) continue;
          const rect = source.getBoundingClientRect();
          if (rect.right <= left || rect.left >= right || rect.bottom <= 0 || rect.top >= innerHeight) continue;
          context.drawImage(source, (rect.left - left) * scale, rect.top * scale,
            rect.width * scale, rect.height * scale);
        }
        const { data } = context.getImageData(0, 0, width, height);
        areas.forEach((area, index) => {
          const x0 = Math.floor((area.left - left) * scale);
          const x1 = Math.ceil((area.right - left) * scale);
          const y0 = Math.max(0, Math.floor(area.top * scale));
          const y1 = Math.min(height, Math.ceil(area.bottom * scale));
          if (x1 <= x0 || y1 <= y0) return;
          // 블러로 서로 섞이는 색을 먼저 평균 낸 뒤 그 색의 상대 휘도를 계산한다.
          let red = 0, green = 0, blue = 0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const i = (y * width + x) * 4;
              red += data[i];
              green += data[i + 1];
              blue += data[i + 2];
            }
          }
          const count = (x1 - x0) * (y1 - y0);
          const luminance = 0.2126 * linear[Math.round(red / count)]
            + 0.7152 * linear[Math.round(green / count)]
            + 0.0722 * linear[Math.round(blue / count)];
          const blackContrast = (luminance + 0.05) / 0.05;
          const whiteContrast = 1.05 / (luminance + 0.05);
          const ink = blackContrast > whiteContrast ? "dark" : "light";
          if (elements[index].dataset.ink !== ink) elements[index].dataset.ink = ink;
        });
      } catch {
        // 픽셀 읽기가 제한되는 외부 이미지에 대비한다.
        canvas.width = 1;
        elements.forEach((element) => { element.dataset.ink = "light"; });
      }
    };
  };

  const initializeProjectSwitcher = () => {
    if (!projectImageStack || !currentProject || projectSequence.length < 2) return;

    const main = projectImageStack.closest("main");
    const close = body.querySelector(".project-close");
    const toggle = document.createElement("button");
    toggle.className = "project-switch-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "프로젝트 목록");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "project-switcher");

    const nav = document.createElement("nav");
    nav.id = "project-switcher";
    nav.className = "project-switcher";
    nav.setAttribute("aria-label", "프로젝트 전환");
    nav.inert = true;
    const list = document.createElement("div");
    list.className = "project-switch-list";
    // 메인 인덱스의 순서와 프로젝트 번호는 유지하고 전환 메뉴만 알파벳순으로 표시한다.
    const sorted = [...projectSequence].sort((a, b) => a.title.localeCompare(b.title, "en"));
    const links = sorted.map((project, index) => {
      const link = document.createElement("a");
      link.href = new URL(project.href, homeUrl).href;
      link.style.setProperty("--order", index);
      link.textContent = project.title;
      if (project === currentProject) link.setAttribute("aria-current", "page");
      list.append(link);
      return link;
    });
    nav.append(list);
    body.append(toggle, nav);

    const readInk = createInkReader(projectImageStack);
    let timer = 0;
    const updateInk = () => {
      clearTimeout(timer);
      timer = 0;
      readInk(nav.inert ? [toggle, close] : [toggle, close, ...links]);
    };
    // 긴 스크롤 중에도 배경이 바뀔 때마다 명암을 갱신한다.
    const scheduleInk = () => {
      if (!timer) timer = setTimeout(updateInk, nav.inert ? 90 : 48);
    };
    window.addEventListener("scroll", scheduleInk, { passive: true });
    window.addEventListener("resize", scheduleInk);
    list.addEventListener("scroll", scheduleInk, { passive: true });
    list.addEventListener("transitionend", (event) => {
      if (event.propertyName === "transform" && event.target === links.at(-1)) updateInk();
    });
    projectImageStack.addEventListener("load", scheduleInk, true);
    projectImageStack.addEventListener("loadeddata", scheduleInk, true);
    projectImageStack.addEventListener("timeupdate", (event) => {
      if (nav.inert) return;
      const rect = event.target.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight) scheduleInk();
    }, true);
    updateInk();

    const setOpen = (open, keyboard = false) => {
      if (open === !nav.inert) return;
      // 본문 링크의 포커스만 막고 문서 스크롤과 스크롤바는 그대로 둔다.
      main.inert = open;
      nav.inert = !open;
      toggle.setAttribute("aria-expanded", String(open));
      updateInk();
      if (!open) {
        toggle.focus({ preventScroll: true });
      } else if (keyboard) {
        list.querySelector("[aria-current]")?.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener("click", (event) => setOpen(nav.inert, event.detail === 0));
    // 스와이프를 마친 지점에 링크가 있어도 실제 탭이나 클릭에만 반응한다.
    let press = null;
    nav.addEventListener("pointerdown", (event) => {
      press = { x: event.clientX, y: event.clientY, scroll: window.scrollY };
    });
    nav.addEventListener("click", (event) => {
      if (event.detail && press && (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8
          || Math.abs(window.scrollY - press.scroll) > 8)) {
        event.preventDefault();
        return;
      }
      if (event.target.closest("[aria-current]")) event.preventDefault();
      if (!event.target.closest("a") || event.defaultPrevented) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (nav.inert) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const index = links.indexOf(document.activeElement);
        const next = event.key === "ArrowDown" ? index + 1 : (index <= 0 ? links.length - 1 : index - 1);
        links[next % links.length].focus();
      }
    });
    window.addEventListener("pageshow", () => setOpen(false));

    // 목록이나 하단 화살표로 여러 작업을 오가도 처음 보던 메인 위치를 보존한다.
    body.addEventListener("click", (event) => {
      const link = event.target.closest(".project-switch-list a, .project-adjacent-link");
      if (!link || !isPlainClick(event)) return;
      rememberEntry(new URL(link.href), detailEntry?.view);
    });
  };

  const initializeProjectDetailSmoothScroll = () => {
    if (prefersReducedMotion) return;

    const desktopQuery = window.matchMedia("(min-width: 834px)");
    const lenisVersion = "1.3.26";
    const lenisModuleUrl = `https://unpkg.com/lenis@${lenisVersion}/dist/lenis.mjs`;
    const lenisStylesUrl = `https://unpkg.com/lenis@${lenisVersion}/dist/lenis.css`;
    let lenis = null;
    let lenisModulePromise = null;
    let isPageActive = true;

    const ensureLenisStyles = () => {
      if (document.querySelector("[data-project-lenis-styles]")) return;

      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = lenisStylesUrl;
      stylesheet.dataset.projectLenisStyles = "";
      document.head.append(stylesheet);
    };

    const destroyLenis = () => {
      lenis?.destroy();
      lenis = null;
    };

    const startLenis = async () => {
      if (!isPageActive || !desktopQuery.matches || lenis) return;

      ensureLenisStyles();
      lenisModulePromise ||= import(lenisModuleUrl);

      try {
        const { default: Lenis } = await lenisModulePromise;
        if (!isPageActive || !desktopQuery.matches || lenis) return;

        lenis = new Lenis({
          duration: 2.6,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          gestureOrientation: "vertical",
          smoothWheel: true,
          syncTouch: false,
          anchors: true,
          autoRaf: true,
        });
      } catch (error) {
        console.warn("Project detail smooth scroll could not start.", error);
      }
    };

    const handleBreakpointChange = () => {
      if (desktopQuery.matches) startLenis();
      else destroyLenis();
    };
    const handlePageHide = () => {
      isPageActive = false;
      destroyLenis();
    };
    const handlePageShow = () => {
      isPageActive = true;
      startLenis();
    };

    desktopQuery.addEventListener("change", handleBreakpointChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    startLenis();
  };

  initializeProjectCoverMedia();
  initializeProjectDetailMetadata();
  initializeProjectClose();
  initializeProjectDetailNavigation();
  initializeProjectSwitcher();
  initializeProjectDetailSmoothScroll();
})();
