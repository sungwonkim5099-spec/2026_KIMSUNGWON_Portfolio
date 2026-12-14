(() => {
  const grid = document.querySelector("[data-album]");
  const viewer = document.querySelector(".photo-viewer");
  if (!grid || !viewer) return;

  // @comod0의 공개 사진 ID와 캡션. 같은 ID로 썸네일과 확대 사진을 함께 관리한다.
  const photos = [
    ["ZGxV_bTrffs", "Golden Lights", "", "tree"],
    ["rLjCgtAgbXo", "Under the Tree", "", "tree"],
    ["zZ2wR3iOp7U", "December Night", "", "tree"],
    ["8CJvB_2g6tE", "Across the Han", "Seoul, South Korea", "river"],
    ["EkWvuJgIMRM", "River Reflections", "Seoul, South Korea", "river"],
    ["uI5k3CKFEcY", "Night Crossing", "Seoul, South Korea", "river"],
    ["VYXAFiDFPcU", "Holiday Windows", "", "windows"],
    ["lE8YXKTjErs", "City of Lights", "", "windows"],
    ["EDUiFTTDhuU", "The Christmas Bear", "", "windows"],
    ["slVTdGl4kdI", "After Hours", "", "windows"],
    ["rU4E6F7yMrc", "Coffee Bar"],
    ["Jbtj20_mQX4", "Evergreen I", "", "tree"],
    ["jNylByivC3U", "Evergreen II", "", "tree"],
    ["dzbztlRQe_0", "Red Ornaments", "", "tree"],
    ["OOWWkBwPHbc", "Christmas Stairs", "", "tree"],
    ["9lgWtLsO8BE", "Autumn Glow"],
    ["HiKtbIMlrHA", "A Light in the Hanok", "", "hanok"],
    ["o8-KE7FoYgU", "A Quiet Alley", "Seoul, South Korea", "hanok"],
    ["OB2t0Aw8NWA", "Layered Rooftops", "", "hanok"],
    ["nOgfDSqWOiM", "Midnight Traffic"],
    ["qLdwTdrpw7k", "Big Ben", "London, UK · 2024.03"],
    ["KPV_a6VpUW8", "Disneyland Tokyo", "Tokyo, Japan · 2024.10"],
    ["-IUoLmKwxiM", "Shinjuku Gyoen 01", "Tokyo, Japan · 2026.04", "garden"],
    ["cyvfj8GICHc", "Shinjuku Gyoen 02", "Tokyo, Japan · 2026.04", "garden"],
    ["ic5ii8OKu8Y", "Tokyo Tower in the Rain", "Tokyo, Japan · 2026.08"],
    ["q15usnWEDzU", "After the Rain", "Tokyo, Japan · 2026.08"],
    ["Z51vlqU62WI", "Trumpet Vine", "Seoul, South Korea · 2026.07"],
    ["TMoq1a7OKVY", "Golden Hour in Seoul", "Seoul, South Korea · 2026.03"],
    ["x2IVopZtN6k", "Above Osaka", "Osaka, Japan · 2025.03"],
    ["OTky_3AUL2Q", "Between Buildings"],
  ].map(([id, title, detail, series = id]) => ({
    title, detail, series,
    preview: `./assets/works/unsplash/${id}-thumb.webp`,
    src: `./assets/works/unsplash/${id}.webp`,
    url: `https://unsplash.com/photos/${id}`,
  }));

  // 10장씩 세 번에 걸쳐 전부 보여 준다. 다음 회차 첫 묶음은 직전 묶음과 겹치지 않는다.
  const batchSize = 10;
  const shuffle = (items) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  let order = shuffle(photos);
  let offset = 0;

  // 캔버스 두 장과 인덱스 한 장은 현재 앨범과 서로 겹치지 않게 배정한다.
  const covers = new Map();
  const assignCovers = (targets) => {
    const used = new Set([...order.slice(offset, offset + batchSize), ...covers.values()]);
    // 연사나 같은 장소의 사진이 나란히 보이지 않도록 표지마다 다른 시리즈를 고른다.
    const series = new Set();
    for (const [image, item] of covers) {
      if (item && !targets.includes(image)) series.add(item.series);
    }
    const available = shuffle(photos.filter((item) => !used.has(item)));
    for (const image of targets) {
      const item = available.find((candidate) => !series.has(candidate.series));
      if (!item) break;
      series.add(item.series);
      covers.set(image, item);
      image.src = item.preview;
    }
  };

  const photo = viewer.querySelector(".photo-full");
  const title = viewer.querySelector("#photo-title");
  const detail = viewer.querySelector(".photo-detail");
  const link = viewer.querySelector("figcaption a");
  let current = 0;

  const showPhoto = (index) => {
    current = (index + order.length) % order.length;
    const item = order[current];
    title.textContent = item.title;
    detail.textContent = item.detail || "@comod0";
    link.href = item.url;
    photo.alt = item.title;
    photo.src = item.preview;
    // 확대했을 때만 확대 사진을 로드하고, 빠르게 넘겼을 때 이전 사진이 나타나지 않게 한다.
    const original = new Image();
    original.onload = () => {
      if (viewer.open && item === order[current]) photo.src = item.src;
    };
    original.src = item.src;
  };

  const renderBatch = () => {
    const buttons = order.slice(offset, offset + batchSize).map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", [item.title, item.detail].filter(Boolean).join(" · "));
      const thumbnail = document.createElement("img");
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      thumbnail.decoding = "async";
      thumbnail.src = item.preview;
      button.append(thumbnail);
      button.addEventListener("click", () => {
        showPhoto(offset + index);
        viewer.showModal();
      });
      return button;
    });
    grid.replaceChildren(...buttons);
    document.querySelector("[data-album-status]").textContent =
      `사진 ${photos.length}장 중 ${offset + 1}–${offset + buttons.length}번째 사진`;
  };

  document.querySelector("[data-refresh-album]").addEventListener("click", () => {
    const previous = order.slice(offset, offset + batchSize);
    offset += batchSize;
    if (offset >= order.length) {
      const next = shuffle(order.filter((item) => !previous.includes(item))).slice(0, batchSize);
      order = next.concat(shuffle(order.filter((item) => !next.includes(item))));
      offset = 0;
    }
    renderBatch();
    assignCovers([...covers.keys()]);
  });

  // 상세에서 복귀할 때 스크롤 위치를 계산하기 전에 앨범 높이를 먼저 확보한다.
  renderBatch();
  document.addEventListener("DOMContentLoaded", () => {
    for (const cover of document.querySelectorAll("[data-photo-cover]")) {
      covers.set(cover, null);
      cover.addEventListener("canvaswrap", () => assignCovers([cover]));
    }
    assignCovers([...covers.keys()]);
  }, { once: true });

  viewer.querySelector(".photo-close").addEventListener("click", () => viewer.close());
  viewer.querySelector(".photo-prev").addEventListener("click", () => showPhoto(current - 1));
  viewer.querySelector(".photo-next").addEventListener("click", () => showPhoto(current + 1));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => photo.removeAttribute("src"));
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(current - 1);
    if (event.key === "ArrowRight") showPhoto(current + 1);
  });

  let touch = null;
  photo.addEventListener("touchstart", (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photo.addEventListener("touchend", (event) => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.25)) showPhoto(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
