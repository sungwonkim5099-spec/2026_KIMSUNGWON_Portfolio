// 홈과 프로젝트 상세 사이에서 한 번만 복원할 목록 상태를 전달한다.
const portfolioNavigation = (() => {
  const key = "portfolio:navigation";
  const pathOf = (url) => url.pathname.replace(/\/index\.html$/i, "").replace(/\/$/, "");

  const readEntry = () => {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      sessionStorage.removeItem(key);
      const entry = JSON.parse(raw);
      return entry?.path === pathOf(location) && Date.now() - entry.timestamp < 15000 ? entry : null;
    } catch {
      return null;
    }
  };

  const rememberEntry = (destination, view, slug) => {
    try {
      sessionStorage.setItem(key, JSON.stringify({
        path: pathOf(destination), view, slug, timestamp: Date.now(),
      }));
    } catch {
      // 저장소가 차단된 브라우저에서도 링크는 그대로 동작한다.
    }
  };

  const isPlainClick = (event) => !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

  return { entry: readEntry(), rememberEntry, isPlainClick };
})();

// 스크롤로 들어오는 항목과 탭으로 교체되는 콘텐츠의 모션을 한 곳에서 관리한다.
const portfolioMotion = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new Map();
  const enter = (target, { x = 0, y = 10, duration = 320, delay = 0, opacity = 0 } = {}) => {
    if (reduced.matches || !target.animate) return;
    active.get(target)?.cancel();
    const motion = target.animate([
      { opacity, translate: `${x}px ${y}px` },
      // 필터나 사진 전환이 끝나면 현재 스크롤 위치에 맞는 밝기로 이어진다.
      { translate: "0 0" },
    ], { duration, delay, easing: "ease-in-out", fill: "backwards" });
    active.set(target, motion);
    motion.onfinish = motion.oncancel = () => {
      if (active.get(target) === motion) active.delete(target);
    };
  };

  reduced.addEventListener("change", () => {
    if (reduced.matches) active.forEach((motion) => motion.cancel());
  });

  const observer = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    for (const { target, boundingClientRect, isIntersecting } of entries) {
      // 복귀한 화면, 이미 읽고 있는 영역, 직접 조작 중인 항목은 즉시 보여 준다.
      if (!isIntersecting || boundingClientRect.top < innerHeight / 3 ||
          active.has(target) || target.matches(":focus-within")) continue;
      if (target.matches(".project-image-frame")) {
        // 이어진 상세 이미지 사이에 틈이 생기지 않게 밝기만 바꾼다.
        enter(target, { y: 0, opacity: .58, duration: 460 });
      } else {
        const mobile = innerWidth < 834;
        const distance = Math.min(mobile ? 46 : 104, innerHeight * .105);
        enter(target, { y: distance, duration: mobile ? 560 : 920 });
      }
    }
  });

  const observe = (items) => {
    if (observer) items.forEach((item) => observer.observe(item));
  };
  return { enter, observe, reduced };
})();

// 홈과 상세에서 같은 휠 감속 곡선을 사용한다. 터치 스크롤은 브라우저에 맡긴다.
(() => {
  const enabled = matchMedia("(min-width: 834px) and (prefers-reduced-motion: no-preference)");
  const viewer = document.querySelector(".photo-viewer");
  const isHome = document.body.classList.contains("works-page");
  let active = true;
  let lenis;
  let lenisModule;

  if (isHome) {
    const findSection = (hash) => {
      const target = document.getElementById(hash.slice(1));
      return target?.matches(".works-main section, #intro") ? target : null;
    };

    // 홈 안에서는 주소와 방문 기록을 바꾸지 않는다. 새 탭과 링크 복사에는 원래 href를 쓴다.
    document.addEventListener("click", (event) => {
      if (!portfolioNavigation.isPlainClick(event)) return;
      const link = event.target.closest('a[href^="#"]:not([target]):not([download])');
      if (!link) return;
      const section = findSection(link.hash);
      if (!section) return;
      event.preventDefault();

      // 화면 밖에서 비활성화된 갤러리 대신 상단 로고에 키보드 포커스를 둔다.
      const focusTarget = section.id === "gallery" ? document.querySelector(".works-mark") : section;
      focusTarget.focus({ preventScroll: true });
      if (lenis) lenis.scrollTo(section);
      else section.scrollIntoView({ block: "start" });
    });

    // 기존 북마크와 /about/ 등의 리디렉션은 섹션 위치를 잡은 뒤 주소에서 해시만 지운다.
    const openBookmark = () => {
      const section = findSection(location.hash);
      if (!section) return;
      section.scrollIntoView({ behavior: "instant" });
      history.replaceState(history.state, "", location.pathname + location.search);
    };
    document.addEventListener("DOMContentLoaded", openBookmark, { once: true });
    window.addEventListener("hashchange", openBookmark);
  }

  const syncViewer = () => {
    if (viewer?.open) lenis?.stop();
    else lenis?.start();
  };
  const syncScroll = async () => {
    if (!active || !enabled.matches) {
      lenis?.destroy();
      lenis = null;
      return;
    }
    if (lenis) return;
    try {
      // DOMContentLoaded와 pageshow가 연이어 발생해도 같은 로딩 작업을 쓴다.
      lenisModule ??= import("./vendor/lenis-1.3.26/lenis.mjs");
      const { default: Lenis } = await lenisModule;
      if (!active || !enabled.matches || lenis) return;
      lenis = new Lenis({
        // 휠 입력이 이어져도 매번 긴 애니메이션을 시작하지 않고 남은 거리를 따라간다.
        lerp: 0.062,
        smoothWheel: true,
        syncTouch: false,
        // 긴 상세 페이지에서도 마지막 몇 픽셀을 따라가는 동안 다음 이동이 겹치지 않게 한다.
        anchors: !isHome && {
          duration: 1.2,
          easing: (t) => 1 - (1 - t) ** 4,
        },
        autoRaf: true,
        // 캔버스가 이미 처리한 가로 제스처는 페이지로 전달하지 않는다.
        virtualScroll: ({ event }) => !event.defaultPrevented,
      });
      syncViewer();
    } catch (error) {
      lenisModule = null;
      console.warn("스크롤 모듈을 불러올 수 없어 기본 스크롤을 사용합니다.", error);
    }
  };

  viewer?.addEventListener("toggle", syncViewer);
  enabled.addEventListener("change", syncScroll);
  document.addEventListener("DOMContentLoaded", syncScroll, { once: true });
  window.addEventListener("pagehide", () => {
    active = false;
    syncScroll();
  });
  window.addEventListener("pageshow", () => {
    active = true;
    syncScroll();
  });
})();
