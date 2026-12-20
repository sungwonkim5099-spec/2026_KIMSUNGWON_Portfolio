(() => {
  // About의 생년월일은 "YYYY-MM-DD", 숙련도는 null 대신 0~100 사이의 숫자를 입력하세요.
  // 날짜가 비어 있으면 공개되지 않습니다. null은 미입력이고 0은 실제 0%입니다.
  const birthDate = "1999-05-28";
  // 아이콘 출처: codex.svg와 github.svg는 ChatGPT 앱, code.svg는 Devicon v2.16.0 (assets/works/devicon-LICENSE.txt)
  const toolGroups = [
    {
      title: "UI & Visual Design",
      tools: [
        { name: "Illustrator", use: "Vector Art",    level: null, adobe: "Ai" },
        { name: "Photoshop",   use: "Retouching",    level: null, adobe: "Ps" },
        { name: "Lightroom",   use: "Color Grading", level: null, adobe: "Lr" },
        { name: "Figma",       use: "UI Design",     level: null, icon: "figma" },
      ],
    },
    {
      title: "Media Production",
      tools: [
        { name: "Premiere Pro",   use: "Video Editing",      level: null, adobe: "Pr" },
        { name: "After Effects",  use: "Motion Graphics",    level: null, adobe: "Ae" },
        { name: "Audition",       use: "Audio Editing",      level: null, adobe: "Au" },
        { name: "YouTube Studio", use: "Channel Management", level: null, icon: "youtube-studio" },
      ],
    },
    {
      title: "AI & Development",
      tools: [
        { name: "Midjourney", use: "Image Generation", level: null, icon: "midjourney" },
        { name: "Codex",      use: "AI Prototyping",   level: null, icon: "codex" },
        { name: "VS Code",    use: "Code Editing",     level: null, icon: "code" },
        { name: "GitHub",     use: "Version Control",  level: null, icon: "github" },
      ],
    },
  ];

  const about = document.querySelector("#about");
  const email = document.querySelector('.footer-reach a[href^="mailto:"]');
  for (const meta of about.querySelectorAll(".profile-meta")) {
    meta.append(email.cloneNode(true));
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
      <span class="tool-icon" aria-hidden="true">${adobe || `<img src="./assets/works/${icon}.svg" loading="lazy" alt="">`}</span>
      <span class="tool-meter" aria-hidden="true">
        <span class="tool-name">${name}</span>
        <span class="tool-detail">
          ${value === null ? "" : '<span class="tool-track"></span>'}
          ${detail}
        </span>
      </span>`;
    // 터치에서도 게이지가 유지되도록 하고 다시 누르거나 포커스를 옮기면 닫는다.
    const close = () => button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.focus({ preventScroll: true });
      button.setAttribute("aria-expanded", String(!open));
    });
    button.addEventListener("blur", close);
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
    button.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") close();
    });
    return button;
  };

  const toolList = about.querySelector("[data-tools]");
  for (const { title, tools } of toolGroups) {
    const group = document.createElement("div");
    group.className = "tool-group";
    const heading = document.createElement("h4");
    heading.textContent = title;
    const row = document.createElement("div");
    row.className = "tool-row";
    row.append(...tools.map(toolButton));
    group.append(heading, row);
    toolList.append(group);
  }

  // 언어 전환이나 열 배치 변경으로 소개 높이가 달라져도 바로가기의 중심을 유지한다.
  const measureIntro = () => about.style.setProperty("--intro-height", about.offsetHeight + "px");
  measureIntro();
  new ResizeObserver(measureIntro).observe(about);
})();
