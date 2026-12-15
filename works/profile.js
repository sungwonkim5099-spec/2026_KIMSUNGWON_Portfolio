(() => {
  // About의 생년월일은 "YYYY-MM-DD", 숙련도는 null 대신 0~100 사이의 숫자를 입력하세요.
  // 날짜가 비어 있으면 공개되지 않습니다. null은 미입력이고 0은 실제 0%입니다.
  const birthDate = "1999-05-28";
  // 아이콘 출처: openai.svg는 Simple Icons v13, code.svg는 Devicon v2.16.0 (assets/works/devicon-LICENSE.txt)
  const tools = [
    { name: "Illustrator",   use: "Vector art", level: null, adobe: "Ai" },
    { name: "Photoshop",     use: "Retouching", level: null, adobe: "Ps" },
    { name: "Premiere Pro",  use: "Video",      level: null, adobe: "Pr" },
    { name: "After Effects", use: "Motion",     level: null, adobe: "Ae" },
    { name: "Lightroom",     use: "Color",      level: null, adobe: "Lr" },
    { name: "Audition",      use: "Audio",      level: null, adobe: "Au" },
    { name: "Figma",         use: "UI design",  level: null, icon: "figma" },
    { name: "ChatGPT",       use: "AI chat",    level: null, icon: "openai" },
    { name: "Midjourney",    use: "AI images",  level: null, icon: "midjourney" },
    { name: "VS Code",       use: "Coding",     level: null, icon: "code" },
  ];

  const about = document.querySelector("#about");
  const email = document.querySelector('.footer-reach a[href^="mailto:"]');
  for (const role of about.querySelectorAll(".profile-role")) {
    role.append(email.cloneNode(true));
  }
  const birthday = new Date(birthDate + "T00:00:00Z");
  if (Number.isFinite(birthday.getTime()) && birthday.toISOString().slice(0, 10) === birthDate) {
    for (const date of about.querySelectorAll("[data-birth]")) {
      const time = date.querySelector("time");
      time.dateTime = birthDate;
      time.textContent = birthDate.replaceAll("-", ".");
      date.hidden = false;
    }
  }

  const languages = about.querySelectorAll("[data-language]");
  languages.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      languages.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      for (const copy of about.querySelectorAll(".profile-copy")) {
        copy.hidden = copy.lang !== button.dataset.language;
        if (!copy.hidden) portfolioMotion.enter(copy);
      }
    });
  });

  const toolButton = ({ name, use, level, adobe, icon }) => {
    const value = Number.isFinite(level) ? Math.max(0, Math.min(100, level)) : null;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tool";
    button.dataset.icon = adobe || icon;
    button.setAttribute("aria-expanded", "false");
    // 숙련도를 입력하기 전에는 빈 게이지 대신 도구의 용도를 보여 준다.
    const detail = value === null ? use : value + "%";
    button.setAttribute("aria-label", name + ", " + detail);
    if (value !== null) button.style.setProperty("--level", detail);
    button.innerHTML = `
      <span class="tool-icon" aria-hidden="true">${adobe || `<img src="./assets/works/${icon}.svg" alt="">`}</span>
      <span class="tool-name">${name}</span>
      <span class="tool-meter" aria-hidden="true">
        ${value === null ? "" : '<span class="tool-track"></span>'}
        <span>${detail}</span>
      </span>`;
    // 터치에서도 게이지가 유지되도록 하고 다시 누르거나 포커스를 옮기면 닫는다.
    const close = () => button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.focus({ preventScroll: true });
      button.setAttribute("aria-expanded", String(!open));
    });
    button.addEventListener("blur", close);
    button.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") close();
    });
    return button;
  };

  for (const [title, group] of [
    ["Adobe Creative Cloud", tools.filter((tool) => tool.adobe)],
    ["Design, AI & Development", tools.filter((tool) => !tool.adobe)],
  ]) {
    const heading = document.createElement("h4");
    heading.textContent = title;
    const row = document.createElement("div");
    row.className = "tool-row";
    row.append(...group.map(toolButton));
    about.querySelector("[data-tools]").append(heading, row);
  }

  // 언어 전환이나 열 배치 변경으로 소개 높이가 달라져도 바로가기의 중심을 유지한다.
  const measureIntro = () => about.style.setProperty("--intro-height", about.offsetHeight + "px");
  measureIntro();
  new ResizeObserver(measureIntro).observe(about);
})();
