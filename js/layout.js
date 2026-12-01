// =====================================================
// 공통 레이아웃: 헤더 · 다음 페이지 안내 · 푸터 · 맨 위로 버튼
// 각 페이지의 <body data-page="..."> 값으로 현재 페이지를 판단합니다.
// =====================================================
(function () {
  const page = document.body.dataset.page;

  const NAV = [
    { id: 'curriculum', href: 'curriculum.html', label: '커리큘럼' },
    { id: 'instructor', href: 'instructor.html', label: '강사 소개' },
    { id: 'reviews', href: 'reviews.html', label: '수강 후기' },
    { id: 'pricing', href: 'pricing.html', label: '수강료·FAQ' },
  ];

  // 페이지 하단 "다음 단계" 안내 (홈 → 커리큘럼 → 강사 → 후기 → 수강료 → 신청)
  const NEXT = {
    home: { href: 'curriculum.html', eyebrow: 'NEXT', title: '어떤 내용을 배우는지 궁금하다면?', btn: '커리큘럼 자세히 보기' },
    curriculum: { href: 'instructor.html', eyebrow: 'NEXT', title: '누가 가르치는지 만나보세요', btn: '강사 소개 보기' },
    instructor: { href: 'reviews.html', eyebrow: 'NEXT', title: '먼저 수강한 분들의 이야기', btn: '수강 후기 보기' },
    reviews: { href: 'pricing.html', eyebrow: 'NEXT', title: '나에게 맞는 요금제를 골라보세요', btn: '수강료 보기' },
    pricing: { href: 'apply.html', eyebrow: 'START', title: '첫 1주는 무료로 들어보세요', btn: '무료 체험 신청하기' },
  };

  const navLinks = NAV.map(n =>
    `<a href="${n.href}"${n.id === page ? ' class="active" aria-current="page"' : ''}>${n.label}</a>`
  ).join('');

  const headerHTML = `
    <header class="header${page === 'home' ? '' : ' header--solid'}" id="header">
      <div class="container header__inner">
        <a href="index.html" class="logo">Speak<span>Up</span></a>
        <nav class="nav" id="nav">
          ${navLinks}
          <a href="apply.html" class="btn btn--small">무료 체험</a>
        </nav>
        <button class="menu-toggle" id="menuToggle" aria-label="메뉴 열기">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>`;

  const next = NEXT[page];
  const nextHTML = next ? `
    <section class="next-band">
      <div class="container next-band__inner">
        <div>
          <p class="label">${next.eyebrow}</p>
          <h2>${next.title}</h2>
        </div>
        <a href="${next.href}" class="btn btn--light">${next.btn} →</a>
      </div>
    </section>` : '';

  const footerHTML = `
    <footer class="footer">
      <div class="container footer__inner">
        <div class="footer__brand">
          <a href="index.html" class="logo logo--light">Speak<span>Up</span></a>
          <p>매일 20분, 말이 트이는 실전 영어 회화</p>
        </div>
        <nav class="footer__nav">
          <a href="index.html">홈</a>
          ${NAV.map(n => `<a href="${n.href}">${n.label}</a>`).join('')}
          <a href="apply.html">무료 체험 신청</a>
        </nav>
      </div>
      <div class="container footer__bottom">
        <p>문의 hello@speakup.example · 평일 10:00–18:00</p>
        <p class="copyright">© 2026 SpeakUp English. All rights reserved.</p>
      </div>
    </footer>
    <button class="to-top" id="toTop" aria-label="맨 위로">↑</button>`;

  document.getElementById('site-header').outerHTML = headerHTML;
  document.getElementById('site-footer').outerHTML = nextHTML + footerHTML;
})();
