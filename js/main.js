// =====================================================
// 기능 모음: 각 함수는 해당 요소가 있는 페이지에서만 실행됩니다.
// 순서: data.js → layout.js → main.js
// =====================================================
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const won = n => '₩' + n.toLocaleString();
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

// ===== 헤더 스크롤 효과 & 맨 위로 =====
function initHeader() {
  const header = $('#header');
  const toTop = $('#toTop');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
    toTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll);
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ===== 모바일 메뉴 =====
function initMobileMenu() {
  const toggle = $('#menuToggle');
  const nav = $('#nav');
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('open');
    nav.classList.toggle('open');
  });
}

// ===== 통계 숫자 카운트업 =====
function initStats() {
  const els = $$('[data-stat]');
  if (!els.length) return;

  const countUp = el => {
    const target = DATA.stats[el.dataset.stat];
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / 1500, 1);
      const v = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString() + (p === 1 && target >= 1000 ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } });
  });
  els.forEach(el => io.observe(el));
}

// ===== 홈: 레벨 미리보기 카드 =====
function renderLevelCards() {
  const wrap = $('#levelCards');
  if (!wrap) return;
  wrap.innerHTML = DATA.levels.map(l => `
    <a href="curriculum.html#${l.id}" class="level-card reveal">
      <div class="level-card__icon">${l.icon}</div>
      <p class="level-card__en">${l.en}</p>
      <h3>${l.name}</h3>
      <p>${l.summary}</p>
      <ul class="level-card__meta">
        <li>🎯 ${l.goal}</li>
        <li>🎬 강의 ${l.lectures}개</li>
      </ul>
      <span class="level-card__link">커리큘럼 보기 →</span>
    </a>`).join('');
}

// ===== 홈: 후기 슬라이더 =====
function initSlider() {
  const track = $('#sliderTrack');
  if (!track) return;

  track.innerHTML = DATA.reviews.filter(r => r.featured).map(r => `
    <blockquote class="review">
      <div class="stars">${stars(r.rating)}</div>
      <p>"${r.text}"</p>
      <cite>— ${r.name} 님, ${r.job} (${r.level}반)</cite>
    </blockquote>`).join('');

  const slides = track.children;
  const dotsWrap = $('#sliderDots');
  let current = 0;
  let timer;

  for (let i = 0; i < slides.length; i++) {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `${i + 1}번째 후기`);
    dot.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
  }

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    [...dotsWrap.children].forEach((d, idx) => d.classList.toggle('active', idx === current));
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  $('#prevBtn').addEventListener('click', () => { goTo(current - 1); restart(); });
  $('#nextBtn').addEventListener('click', () => { goTo(current + 1); restart(); });

  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 50) { goTo(current + (diff < 0 ? 1 : -1)); restart(); }
  });

  goTo(0);
  restart();
}

// ===== 커리큘럼: 레벨별 패널 + 탭 =====
function initCurriculum() {
  const tabsWrap = $('#levelTabs');
  if (!tabsWrap) return;
  const panelsWrap = $('#levelPanels');

  tabsWrap.innerHTML = DATA.levels.map(l =>
    `<button class="tab" data-tab="${l.id}" role="tab">${l.icon} ${l.name}</button>`).join('');

  panelsWrap.innerHTML = DATA.levels.map(l => `
    <div class="tab-panel" id="panel-${l.id}" role="tabpanel">
      <div class="overview">
        <div class="overview__item"><span>추천 대상</span><strong>${l.target}</strong></div>
        <div class="overview__item"><span>학습 목표</span><strong>${l.goal}</strong></div>
        <div class="overview__item"><span>강의 구성</span><strong>12주 · 강의 ${l.lectures}개</strong></div>
        <div class="overview__item"><span>학습 시간</span><strong>하루 20분 · 주 5일</strong></div>
      </div>

      <h3 class="sub-title">주차별 상세 커리큘럼</h3>
      <div class="accordion">
        ${l.weeks.map(w => `
          <div class="accordion__item">
            <button class="accordion__header">
              <span class="week-head"><span class="week">${w.week}</span><span><b>${w.title}</b><small>${w.desc}</small></span></span>
              <span class="accordion__icon">+</span>
            </button>
            <div class="accordion__body">
              <ol class="lecture-list">
                ${w.lectures.map((t, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${t}</li>`).join('')}
              </ol>
            </div>
          </div>`).join('')}
      </div>

      <h3 class="sub-title">수료하면 이렇게 달라져요</h3>
      <ul class="outcomes">
        ${l.outcomes.map(o => `<li>${o}</li>`).join('')}
      </ul>
    </div>`).join('');

  const activate = id => {
    $$('.tab', tabsWrap).forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    $$('.tab-panel', panelsWrap).forEach(p => p.classList.toggle('active', p.id === `panel-${id}`));
  };

  tabsWrap.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    activate(tab.dataset.tab);
    try { history.replaceState(null, '', `#${tab.dataset.tab}`); } catch (_) { /* file:// 일부 브라우저 */ }
  });

  // 주소의 #beginner / #intermediate / #advanced 로 탭 열기
  const fromHash = () => {
    const id = location.hash.slice(1);
    if (DATA.levels.some(l => l.id === id)) {
      activate(id);
      return true;
    }
    return false;
  };
  if (fromHash()) {
    setTimeout(() => $('#levels').scrollIntoView({ behavior: 'smooth' }), 100);
  } else {
    activate(DATA.levels[0].id);
  }
  window.addEventListener('hashchange', fromHash);
  window.showLevel = id => { activate(id); $('#levels').scrollIntoView({ behavior: 'smooth' }); };
}

// ===== 커리큘럼: 레벨 진단 =====
function initQuiz() {
  const form = $('#quizForm');
  if (!form) return;

  $('#quizList').innerHTML = DATA.quiz.map((q, i) => `
    <label class="quiz__item">
      <input type="checkbox" name="q${i}" />
      <span class="quiz__check"></span>
      <span>${q}</span>
    </label>`).join('');

  const result = $('#quizResult');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const count = $$('input:checked', form).length;
    const level = count <= 2 ? DATA.levels[0] : count <= 5 ? DATA.levels[1] : DATA.levels[2];
    result.innerHTML = `
      <div class="quiz__result-icon">${level.icon}</div>
      <p>${DATA.quiz.length}개 중 <b>${count}개</b>에 체크하셨어요.</p>
      <h3>추천 과정은 <span class="highlight">${level.name}</span>입니다</h3>
      <p class="muted">${level.summary}</p>
      <button type="button" class="btn" id="quizGo">${level.name} 커리큘럼 보기</button>`;
    result.classList.add('show');
    $('#quizGo').addEventListener('click', () => window.showLevel(level.id));
  });

  form.addEventListener('reset', () => result.classList.remove('show'));
}

// ===== 강사: 타임라인 & 튜터 =====
function renderInstructor() {
  const timeline = $('#timeline');
  if (timeline) {
    timeline.innerHTML = DATA.timeline.map(t => `
      <li class="timeline__item reveal">
        <span class="timeline__year">${t.year}</span>
        <div><h4>${t.title}</h4><p>${t.text}</p></div>
      </li>`).join('');
  }

  const tutors = $('#tutors');
  if (tutors) {
    tutors.innerHTML = DATA.tutors.map(t => `
      <article class="tutor reveal">
        <div class="tutor__avatar">${t.initial}</div>
        <h4>${t.name}</h4>
        <p class="tutor__role">${t.role}</p>
        <p>${t.intro}</p>
      </article>`).join('');
  }
}

// ===== 후기: 평점 요약 · 사례 · 목록 =====
function initReviewsPage() {
  const summary = $('#ratingSummary');
  if (!summary) return;

  // 평점 요약
  const total = DATA.reviews.length;
  const avg = DATA.reviews.reduce((s, r) => s + r.rating, 0) / total;
  const bars = [5, 4, 3, 2, 1].map(n => {
    const c = DATA.reviews.filter(r => r.rating === n).length;
    const pct = Math.round((c / total) * 100);
    return `<li><span>${n}점</span><div class="bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></li>`;
  }).join('');
  summary.innerHTML = `
    <div class="rating__score">
      <strong>${avg.toFixed(1)}</strong>
      <div class="stars">${stars(Math.round(avg))}</div>
      <p>후기 ${total}개 기준</p>
    </div>
    <ul class="rating__bars">${bars}</ul>`;

  // 수강 전후 사례
  $('#stories').innerHTML = DATA.stories.map(s => `
    <article class="story reveal">
      <header><div class="story__avatar">${s.name[0]}</div><div><b>${s.name}</b><small>${s.job} · ${s.level}반</small></div></header>
      <div class="story__block story__block--before"><span>BEFORE</span><p>${s.before}</p></div>
      <div class="story__arrow">↓ 12주 후</div>
      <div class="story__block story__block--after"><span>AFTER</span><p>${s.after}</p></div>
    </article>`).join('');

  // 필터 + 더 보기
  const grid = $('#reviewGrid');
  const moreBtn = $('#moreReviews');
  const PAGE_SIZE = 6;
  let shown = PAGE_SIZE;
  const filter = { level: '전체', goal: '전체' };

  const render = () => {
    const list = DATA.reviews.filter(r =>
      (filter.level === '전체' || r.level === filter.level) &&
      (filter.goal === '전체' || r.goal === filter.goal));
    grid.innerHTML = list.length
      ? list.slice(0, shown).map(r => `
          <article class="review-card">
            <div class="stars">${stars(r.rating)}</div>
            <p>"${r.text}"</p>
            <footer><b>${r.name} 님</b> · ${r.job}<span class="tags"><em>${r.level}반</em><em>${r.goal}</em></span></footer>
          </article>`).join('')
      : '<p class="empty">조건에 맞는 후기가 없어요.</p>';
    moreBtn.hidden = list.length <= shown;
    $('#reviewCount').textContent = list.length;
  };

  $$('.chips').forEach(group => {
    group.addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', group).forEach(c => c.classList.toggle('active', c === chip));
      filter[group.dataset.filter] = chip.dataset.value;
      shown = PAGE_SIZE;
      render();
    });
  });
  moreBtn.addEventListener('click', () => { shown += PAGE_SIZE; render(); });
  render();
}

// ===== 수강료: 요금제 카드 & 비교표 =====
function renderPricing() {
  const plans = $('#plans');
  if (plans) {
    plans.innerHTML = DATA.plans.map(p => {
      const off = Math.round((1 - p.price / p.original) * 100);
      return `
        <div class="plan${p.popular ? ' plan--popular' : ''} reveal">
          ${p.popular ? '<span class="plan__tag">BEST</span>' : ''}
          <h3>${p.name}</h3>
          <p class="plan__desc">${p.desc}</p>
          <p class="plan__price"><del>${won(p.original)}</del><strong>${won(p.price)}</strong><em>${off}% 할인</em></p>
          <p class="plan__period">${p.period}</p>
          <ul>${p.features.map(f => `<li${f.on ? '' : ' class="disabled"'}>${f.text}</li>`).join('')}</ul>
          <a href="apply.html?plan=${p.id}" class="btn ${p.popular ? '' : 'btn--outline'} btn--block">이 요금제로 체험하기</a>
        </div>`;
    }).join('');
  }

  const table = $('#compareTable');
  if (table) {
    const cell = v => v === true ? '<span class="yes">●</span>' : v === false ? '<span class="no">—</span>' : v;
    table.innerHTML = `
      <thead><tr><th>항목</th>${DATA.plans.map(p => `<th${p.popular ? ' class="hl"' : ''}>${p.name}</th>`).join('')}</tr></thead>
      <tbody>
        ${DATA.compare.map(row => `
          <tr><th>${row.label}</th>${row.values.map((v, i) => `<td${DATA.plans[i].popular ? ' class="hl"' : ''}>${cell(v)}</td>`).join('')}</tr>`).join('')}
        <tr class="price-row"><th>수강료</th>${DATA.plans.map(p => `<td${p.popular ? ' class="hl"' : ''}><b>${won(p.price)}</b></td>`).join('')}</tr>
      </tbody>`;
  }
}

// ===== FAQ: 분류 탭 + 검색 =====
function initFaq() {
  const list = $('#faqList');
  if (!list) return;

  const cats = ['전체', ...new Set(DATA.faq.map(f => f.category))];
  const catWrap = $('#faqCats');
  catWrap.innerHTML = cats.map((c, i) => `<button class="chip${i === 0 ? ' active' : ''}" data-value="${c}">${c}</button>`).join('');

  let cat = '전체';
  let keyword = '';

  const render = () => {
    const items = DATA.faq.filter(f =>
      (cat === '전체' || f.category === cat) &&
      (f.q + f.a).toLowerCase().includes(keyword.toLowerCase()));
    list.innerHTML = items.length
      ? items.map(faqItem).join('')
      : '<p class="empty">검색 결과가 없어요. 다른 단어로 찾아보세요.</p>';
  };

  catWrap.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    $$('.chip', catWrap).forEach(c => c.classList.toggle('active', c === chip));
    cat = chip.dataset.value;
    render();
  });
  $('#faqSearch').addEventListener('input', e => { keyword = e.target.value.trim(); render(); });
  render();
}

function faqItem(f) {
  return `
    <div class="accordion__item">
      <button class="accordion__header"><span><em class="faq-cat">${f.category}</em>${f.q}</span><span class="accordion__icon">+</span></button>
      <div class="accordion__body"><p>${f.a}</p></div>
    </div>`;
}

// ===== 아코디언 (동적으로 그려진 항목에도 동작하도록 이벤트 위임) =====
function initAccordion() {
  document.addEventListener('click', e => {
    const head = e.target.closest('.accordion__header');
    if (!head) return;
    const item = head.parentElement;
    const group = item.parentElement;
    const isOpen = item.classList.contains('open');

    $$('.accordion__item.open', group).forEach(it => {
      it.classList.remove('open');
      $('.accordion__body', it).style.maxHeight = null;
    });
    if (!isOpen) {
      item.classList.add('open');
      const body = $('.accordion__body', item);
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  });
}

// ===== 신청 페이지 =====
function initApply() {
  const form = $('#applyForm');
  if (!form) return;

  const planSelect = $('#plan');
  const levelSelect = $('#level');
  planSelect.innerHTML = DATA.plans.map(p => `<option value="${p.id}">${p.name} (${won(p.price)})</option>`).join('');

  // 주소에서 요금제·레벨 읽기 (예: apply.html?plan=premium&level=advanced)
  const params = new URLSearchParams(location.search);
  const planParam = params.get('plan');
  planSelect.value = DATA.plans.some(p => p.id === planParam) ? planParam : 'standard';
  const levelParam = DATA.levels.find(l => l.id === params.get('level'));
  if (levelParam) levelSelect.value = levelParam.name;

  // 선택 요약 카드
  const updateSummary = () => {
    const p = DATA.plans.find(x => x.id === planSelect.value);
    $('#summaryPlan').textContent = p.name;
    $('#summaryPeriod').textContent = p.period;
    $('#summaryOriginal').textContent = won(p.original);
    $('#summaryPrice').textContent = won(p.price);
    $('#summaryFeatures').innerHTML = p.features.filter(f => f.on).map(f => `<li>${f.text}</li>`).join('');
    $('#summaryLevel').textContent = levelSelect.value || '선택 전';
  };
  planSelect.addEventListener('change', updateSummary);
  levelSelect.addEventListener('change', updateSummary);
  updateSummary();

  // 신청 관련 FAQ
  const miniFaq = $('#applyFaq');
  if (miniFaq) miniFaq.innerHTML = DATA.faq.filter(f => f.category === '신청').map(faqItem).join('');

  // 검증
  const setError = (input, msg) => {
    const err = input.closest('.form__row').querySelector('.error');
    input.classList.toggle('invalid', !!msg);
    err.textContent = msg;
    return !msg;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name');
    const email = $('#email');
    const agree = $('#agree');
    const times = $$('input[name="time"]:checked', form);

    const ok = [
      setError(name, name.value.trim().length < 2 ? '이름을 2자 이상 입력해 주세요.' : ''),
      setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : '올바른 이메일 주소를 입력해 주세요.'),
      setError(levelSelect, levelSelect.value ? '' : '희망 레벨을 선택해 주세요.'),
      setError($('#timeGroup'), times.length ? '' : '학습 가능한 시간대를 하나 이상 골라 주세요.'),
      setError(agree, agree.checked ? '' : '개인정보 수집에 동의해 주세요.'),
    ].every(Boolean);

    if (!ok) {
      $('.invalid', form)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const plan = DATA.plans.find(p => p.id === planSelect.value);
    $('#modalText').textContent =
      `${name.value.trim()}님, ${levelSelect.value} · ${plan.name} 과정 무료 체험 안내를 ${email.value.trim()}(으)로 보내드릴게요.`;
    openModal();
    form.reset();
    planSelect.value = plan.id;
    updateSummary();
  });

  // 모달
  const modal = $('#modal');
  function openModal() { modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false'); }
  function closeModal() { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); }
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

// ===== 스크롤 등장 효과 (모든 렌더링 후 마지막에 실행) =====
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

// ===== 실행 =====
initHeader();
initMobileMenu();
initAccordion();
renderLevelCards();
initSlider();
initCurriculum();
initQuiz();
renderInstructor();
initReviewsPage();
renderPricing();
initFaq();
initApply();
initStats();
initReveal();
