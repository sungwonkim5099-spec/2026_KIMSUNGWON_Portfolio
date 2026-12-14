(() => {
  const footer = document.querySelector(".works-footer");
  const detail = document.body.classList.contains("project-page");
  const base = detail ? "../" : "./";
  // 상세 페이지의 프로젝트 이동은 오른쪽 메뉴에서만 제공한다.
  const catalog = detail ? "" : `
      <nav class="footer-projects" aria-labelledby="footer-projects-title">
        <h2 id="footer-projects-title">Projects</h2>
        <div class="footer-catalog">
          <div>
            <div data-footer-projects></div>
            <button type="button" data-more-projects aria-expanded="false" aria-controls="extra-projects">
              <span>More</span> <span aria-hidden="true">→</span>
            </button>
          </div>
          <div id="extra-projects" inert></div>
        </div>
      </nav>`;

  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-profile">
        <a href="${detail ? base : "#gallery"}" aria-label="${detail ? "포트폴리오 홈" : "맨 위로"}">
          <img src="${base}assets/footer-mark.svg" width="28" height="36" alt="">
        </a>
        <p>Kim Sung Won<br>Designer</p>
      </div>${catalog}
      <div class="footer-reach">
        <h2>Contact</h2>
        <a href="mailto:harry5099@naver.com">harry5099@naver.com</a>
        <a href="tel:+821050991469">+82 10 5099 1469</a>
      </div>
      <div class="footer-elsewhere">
        <h2>Elsewhere</h2>
        <a href="https://youtube.com/channel/UCyv16-9W5sOhQr-svxCJ1qQ" target="_blank" rel="noreferrer">YouTube <span aria-hidden="true">↗</span></a>
        <a href="https://unsplash.com/ko/@comod0" target="_blank" rel="noreferrer">Unsplash <span aria-hidden="true">↗</span></a>
      </div>
      <div class="footer-bottom">
        <small>© 2026 Kim Sung Won</small>
        <a class="back-to-top" href="${detail ? "#top" : "#gallery"}">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </div>`;
})();
