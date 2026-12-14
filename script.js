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
