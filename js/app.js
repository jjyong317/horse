/* =========================================================
   ÉTERNEL — App (Vanilla JS, 해시 라우팅 SPA)
   ========================================================= */
(function () {
  const { perfumes, carouselOrder, quiz, SIZES } = window.ETERNEL_DATA;
  const ICON = 'assets/icons/';
  const byId = (id) => perfumes.find((p) => p.id === id) || perfumes[0];
  const won = (n) => '₩ ' + n.toLocaleString('ko-KR');
  const priceOf = (ml) => (SIZES.find((s) => s.ml === ml) || SIZES[1]).price;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- Store (localStorage / sessionStorage) ---------------- */
  const store = {
    get cart() {
      const raw = localStorage.getItem('eternel.cart');
      if (raw === null) return [{ id: 'blue-eternity', ml: 50, qty: 1 }, { id: 'golden-hour', ml: 30, qty: 1 }]; // Figma 시안과 동일한 초기 상태
      try { return JSON.parse(raw); } catch { return []; }
    },
    set cart(v) { localStorage.setItem('eternel.cart', JSON.stringify(v)); },
    get answers() { try { return JSON.parse(sessionStorage.getItem('eternel.quiz')) || {}; } catch { return {}; } },
    set answers(v) { sessionStorage.setItem('eternel.quiz', JSON.stringify(v)); },
    get order() { try { return JSON.parse(sessionStorage.getItem('eternel.order')); } catch { return null; } },
    set order(v) { sessionStorage.setItem('eternel.order', JSON.stringify(v)); },
    checkout: { wrap: 'gift', pay: 'card', memo: '' },
  };
  const cartTotal = (cart) => cart.reduce((sum, it) => sum + priceOf(it.ml) * it.qty, 0);
  function addToCart(id, ml) {
    const cart = store.cart;
    const hit = cart.find((it) => it.id === id && it.ml === ml);
    if (hit) hit.qty += 1; else cart.push({ id, ml, qty: 1 });
    store.cart = cart;
  }

  /* ---------------- Shared components ---------------- */
  function statusBar(theme) {
    const v = theme === 'dark' ? '' : '-cream';
    return `<div class="status-bar" aria-hidden="true"><span>09:41</span><span class="icons">
      <img src="${ICON}status-signal${v}.svg" alt=""><img src="${ICON}status-wifi${v}.svg" alt=""><img src="${ICON}status-battery${v}.svg" alt=""></span></div>`;
  }

  /* 헤더 — variant: 'menu'(컬렉션, 라이트) | 'back' */
  function header({ variant = 'back', theme = 'light', back = '#/collection' } = {}) {
    const dark = theme === 'dark';
    const left = variant === 'menu'
      ? `<button class="btn-icon btn-menu" data-action="menu" aria-label="메뉴 열기"><img src="${ICON}menu.svg" alt=""></button>`
      : `<a class="btn-icon" href="${back}" data-action="back" aria-label="뒤로"><img src="${ICON}${dark ? 'back-light' : 'back-dark'}.svg" alt=""></a>`;
    const person = variant === 'menu' ? 'spectrum-dark' : dark ? 'spectrum-light' : 'spectrum-dark2';
    const bag = variant === 'menu' ? 'bag-dark-lg' : dark ? 'bag-light' : 'bag-dark';
    return `<header class="header">
      ${left}
      <a class="logo" href="#/collection">ÉTERNEL</a>
      <nav class="actions">
        <a href="#/quiz/1" aria-label="나에게 맞는 향 찾기"><img src="${ICON}${person}.svg" alt=""></a>
        <a class="bag" href="#/cart" aria-label="장바구니"><img src="${ICON}${bag}.svg" alt=""></a>
      </nav>
    </header>`;
  }

  /* 향수 카드 (기준 156×234, 축소는 부모에서 scale) */
  function perfumeCard(p) {
    return `<div class="p-card" style="--band:${p.bandHex}">
      <img class="img" src="${p.img}" alt="${esc(p.name)} 향수">
      <div class="band"></div><div class="grad"></div>
      <div class="txt"><p class="no">N° ${p.no}</p><p class="name">${p.name}</p><p class="kr">${p.kr}</p></div>
      <div class="orn"><img class="l" src="${ICON}card-line.svg" alt=""><img class="d" src="${ICON}card-diamond.svg" alt=""><img class="l" src="${ICON}card-line.svg" alt=""></div>
    </div>`;
  }

  const option = (o, selected, action, i) => `
    <button class="option ${selected ? 'is-selected' : ''}" data-action="${action}" data-i="${i}" role="radio" aria-checked="${selected}">
      <span class="txt"><span class="t-body-m">${o.v}</span><span class="t-caption">${o.d}</span></span>
      <span class="radio"></span>
    </button>`;

  const infoRow = (k, v) => `<div class="info-row"><span class="k">${k}</span><span class="v">${v}</span></div>`;

  function particles(n, box) {
    let html = '';
    for (let i = 0; i < n; i++) {
      const s = 2 + (i % 4);
      html += `<i style="left:${(Math.random() * box.w).toFixed(1)}px;top:${(Math.random() * box.h).toFixed(1)}px;width:${s}px;height:${s}px;--delay:${(Math.random() * 5).toFixed(2)}s;--dur:${(4 + Math.random() * 4).toFixed(2)}s"></i>`;
    }
    return `<div class="particles">${html}</div>`;
  }

  function screen(cls, theme, inner, style = '') {
    return `<div class="screen ${cls} theme-${theme}" style="${style}">${statusBar(theme)}${inner}</div>`;
  }

  /* ================= Screens ================= */
  const state = { center: carouselOrder.indexOf('blue-eternity'), time: 'night' };

  /* 1. Collection */
  function viewCollection() {
    const slots = carouselOrder.map((id, i) => `<div class="slot" data-action="card" data-i="${i}" role="button" tabindex="0" aria-label="${byId(id).name}">${perfumeCard(byId(id))}</div>`).join('');
    const dots = carouselOrder.map((_, i) => `<button data-action="dot" data-i="${i}" aria-label="${i + 1}번째 향"></button>`).join('');
    const grid = ['silent-forest', 'golden-hour', 'nocturnal-rose', 'white-silence'].map((id) => {
      const p = byId(id);
      return `<a class="c-item" href="#/product/${p.id}"><img src="${p.img}" alt="${p.name}"><div><p class="t-body-m">${p.name}</p><p class="t-caption">${p.tagline}</p></div></a>`;
    }).join('');
    return screen('screen-collection', 'light', `
      ${header({ variant: 'menu' })}
      <section class="col-hero">
        <div class="atmos">
          <div class="fog" style="width:1026px;height:1026px;left:calc(50% - 513px);top:-160px"></div>
          <div class="fog" style="width:783px;height:783px;left:calc(50% - 391px);top:-40px"></div>
          <div class="fog" style="width:567px;height:567px;left:calc(50% - 283px);top:70px"></div>
          ${particles(28, { w: 402, h: 560 })}
        </div>
        <h1 class="title" style="margin:0">Our Collection</h1>
        <p class="subtitle">당신이 머물고 싶은 풍경을 발견하세요.</p>
        <div class="stage" data-stage>${slots}</div>
        <div class="pagination">
          <button class="arrow prev" data-action="prev" aria-label="이전 향"></button>
          <div class="dots">${dots}</div>
          <button class="arrow next" data-action="next" aria-label="다음 향"></button>
        </div>
      </section>
      <section class="col-grid">${grid}</section>`, '--t-status-bg:#fff');
  }

  function layoutCarousel(root) {
    const n = carouselOrder.length;
    const POS = { 0: [0, 0, 0, 1, 5], 1: [69, 6, 7, .85, 4], 2: [128, 18, 12, .7, 3] };
    root.querySelectorAll('.slot').forEach((el, i) => {
      const k = ((i - state.center + n + 2) % n) - 2;
      const [dx, dy, r, s, z] = POS[Math.abs(k)];
      const sign = Math.sign(k) || 1;
      el.style.setProperty('--dx', sign * dx + 'px');
      el.style.setProperty('--dy', dy + 'px');
      el.style.setProperty('--rot', sign * r + 'deg');
      el.style.setProperty('--s', s);
      el.style.setProperty('--z', z);
      el.classList.toggle('is-center', k === 0);
    });
    const p = byId(carouselOrder[state.center]);
    root.querySelector('.pagination').style.setProperty('--pg', p.pager);
    root.querySelectorAll('.dots button').forEach((b, i) => b.classList.toggle('on', i === state.center));
  }

  function bindCollection(root) {
    layoutCarousel(root);
    const n = carouselOrder.length;
    const go = (d) => { state.center = (state.center + d + n) % n; layoutCarousel(root); };
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]'); if (!t) return;
      const a = t.dataset.action;
      if (a === 'prev') go(-1);
      if (a === 'next') go(1);
      if (a === 'dot') { state.center = +t.dataset.i; layoutCarousel(root); }
      if (a === 'card') {
        const i = +t.dataset.i;
        if (i !== state.center) { state.center = i; layoutCarousel(root); return; }
        bloom(root, carouselOrder[i]);
      }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'Enter' && e.target.classList.contains('slot')) e.target.click();
    });
    // 스와이프
    const stage = root.querySelector('[data-stage]');
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); stage.dataset.swiped = '1'; setTimeout(() => delete stage.dataset.swiped, 50); }
    });
    stage.addEventListener('click', (e) => { if (stage.dataset.swiped) e.stopPropagation(); }, true);
  }

  /* 불룸 전환 → 스토리 */
  function bloom(root, id) {
    const scr = root.querySelector('.screen');
    const p = byId(id);
    scr.style.setProperty('--t-bg', p.bandHex);
    scr.classList.add('is-blooming');
    const c = root.querySelector('.slot.is-center'); // 인라인 변수가 CSS보다 우선하므로 직접 지정
    c.style.setProperty('--s', 2.186);
    c.style.setProperty('--dy', '75px');
    c.style.setProperty('--z', 10);
    viewport().scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => { location.hash = `#/story/${id}`; }, 1150);
  }

  /* 2. Story (새벽 · 낮 · 밤) */
  const TIMES = [
    { key: 'dawn', label: '0분', left: 10, bg: 'var(--time-dawn)' },
    { key: 'day', label: '1시간', left: 161, bg: 'var(--time-day)' },
    { key: 'night', label: '5시간', left: 310, bg: null },
  ];
  function viewStory(id) {
    const p = byId(id);
    const hasTimes = !!p.times;
    const t = hasTimes ? state.time : 'night';
    const bg = (TIMES.find((x) => x.key === t).bg) || p.bandHex;
    const imgs = hasTimes
      ? TIMES.map((x) => `<img src="${p.times[x.key]}" data-time="${x.key}" class="${x.key === t ? 'on' : ''}" alt="${p.name} — ${x.label}">`).join('')
      : `<img src="${p.img}" class="on" alt="${p.name}">`;
    const stops = TIMES.map((x) => `<button class="stop ${x.key === t ? 'on' : ''}" style="left:${x.left}px" data-action="time" data-time="${x.key}" aria-label="${x.label}"><span class="ring"></span><span class="dot"></span><span class="label">${x.label}</span></button>`).join('');
    return screen('screen-story enter', 'dark', `
      ${header({ variant: 'back', theme: 'dark', back: '#/collection' })}
      <div class="story-hero">${imgs}<div class="grad"></div></div>
      ${particles(24, { w: 402, h: 560 })}
      <div class="story-body">
        <p class="no reveal" style="--i:0">N° ${p.no}</p>
        <p class="name reveal" style="--i:1">${p.name}</p>
        <p class="kr reveal" style="--i:1">${p.kr}</p>
        <img class="ornament reveal" style="--i:2" src="${ICON}ornament-story.svg" alt="">
        <p class="journey reveal" style="--i:3">The Journey of Scent</p>
        <p class="desc reveal" style="--i:3">시간의 흐름에 따라 변화하는 향기를 경험하세요.</p>
        ${hasTimes ? `<div class="timeline reveal" style="--i:4" role="radiogroup" aria-label="시간 흐름"><span class="line"></span>${stops}</div>` : ''}
        <a class="btn-ghost reveal" style="--i:5" href="#/product/${p.id}">자세히 보기 <img src="${ICON}arrow-long.svg" alt=""></a>
      </div>`, `--t-bg:${bg};--scent:${p.bandHex}`);
  }
  function bindStory(root, id) {
    const p = byId(id);
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action="time"]'); if (!t) return;
      state.time = t.dataset.time;
      const scr = root.querySelector('.screen');
      scr.classList.remove('enter');
      const bg = TIMES.find((x) => x.key === state.time).bg || p.bandHex;
      scr.style.setProperty('--t-bg', bg);
      root.querySelectorAll('.story-hero img').forEach((im) => im.classList.toggle('on', im.dataset.time === state.time));
      root.querySelectorAll('.timeline .stop').forEach((s) => s.classList.toggle('on', s.dataset.time === state.time));
    });
  }

  /* 3. Product detail */
  function viewProduct(id) {
    const p = byId(id);
    const ml = 50;
    const rows = [['TOP', '0–30분', p.notes.top], ['MIDDLE', '30분–2시간', p.notes.middle], ['BASE', '2시간 이후', p.notes.base]];
    return screen('screen-product has-bottom-bar', 'dark', `
      ${header({ variant: 'back', theme: 'dark', back: `#/story/${p.id}` })}
      <div class="hero"><img src="${p.img}" alt="${p.name}"><div class="grad"></div></div>
      <div class="content fade-in">
        <section class="p-info">
          <p class="cap">N° ${p.no} · EAU DE PARFUM</p>
          <h1 class="name" style="margin:0">${p.name}</h1>
          <p class="kr">${p.kr}</p>
          <img class="ornament" src="${ICON}ornament-light.svg" alt="">
          <div class="desc">${p.desc.map((l) => `<p>${l}</p>`).join('')}</div>
          <div class="price"><b data-price>${won(priceOf(ml))}</b><span data-ml>/ ${ml}ml</span></div>
        </section>
        <section class="section notes">
          <div class="section-title"><span class="t-title">향 노트</span><span class="t-caption-l muted">시간에 따라 변하는 향</span></div>
          <div class="note-rows">${rows.map(([s, time, tags]) => `
            <div class="note-row"><div class="stage-lbl"><span class="t-body-m">${s}</span><span class="t-caption-l">${time}</span></div>
            <div class="tags">${tags.map((n) => `<span class="note-tag">${n}</span>`).join('')}</div></div>`).join('')}
          </div>
        </section>
        <section class="section sizes">
          <div class="section-title"><span class="t-title">용량 선택</span></div>
          <div class="opts" role="radiogroup">${SIZES.map((s) => `
            <button class="size-opt ${s.ml === ml ? 'is-selected' : ''}" data-action="size" data-ml="${s.ml}" role="radio" aria-checked="${s.ml === ml}">
              <span class="t-body-m">${s.ml}ml</span><span class="t-caption">${won(s.price)}</span></button>`).join('')}
          </div>
        </section>
        <section class="section facts">
          <div class="section-title"><span class="t-title">향 정보</span></div>
          <div class="info-list">${p.facts.map(([k, v]) => infoRow(k, v)).join('')}</div>
        </section>
      </div>
      <div class="bottom-bar bordered">
        <button class="btn btn-outline" data-action="gift">선물하기</button>
        <button class="btn btn-primary" data-action="add">장바구니 담기 · <span data-cta>${won(priceOf(ml))}</span></button>
      </div>`, `--scent:${p.bandHex}`);
  }
  function bindProduct(root, id) {
    let ml = 50;
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]'); if (!t) return;
      const a = t.dataset.action;
      if (a === 'size') {
        ml = +t.dataset.ml;
        root.querySelectorAll('.size-opt').forEach((b) => { const on = +b.dataset.ml === ml; b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on); });
        root.querySelector('[data-price]').textContent = won(priceOf(ml));
        root.querySelector('[data-ml]').textContent = `/ ${ml}ml`;
        root.querySelector('[data-cta]').textContent = won(priceOf(ml));
      }
      if (a === 'add') { addToCart(id, ml); toast('장바구니에 담았어요.'); location.hash = '#/cart'; }
      if (a === 'gift') { addToCart(id, ml); store.checkout.wrap = 'gift'; location.hash = '#/checkout'; }
    });
  }

  /* 4. Cart */
  function viewCart() {
    const cart = store.cart;
    if (!cart.length) {
      return screen('screen-cart', 'light', `${header({ back: '#/collection' })}
        <div class="content"><div class="page-title"><h1 class="t-display" style="margin:0">장바구니</h1></div>
        <div class="empty"><p class="t-body">장바구니가 비어 있어요.</p><a class="btn btn-primary" style="flex:none;width:200px" href="#/collection">컬렉션 둘러보기</a></div></div>`);
    }
    const total = cartTotal(cart);
    const lead = byId(cart[0].id);
    const pairing = perfumes.filter((p) => !cart.some((c) => c.id === p.id)).slice(0, 3);
    return screen('screen-cart has-bottom-bar', 'light', `
      ${header({ back: '#/collection' })}
      <div class="content fade-in">
        <div class="page-title"><h1 class="t-display" style="margin:0">장바구니</h1><span class="t-caption-l">${cart.length}개 상품</span></div>
        <section class="cart-list">${cart.map((it, i) => {
          const p = byId(it.id);
          return `<article class="cart-item">
            <a href="#/product/${p.id}"><img class="thumb" src="${p.img}" alt="${p.name}"></a>
            <div class="info">
              <div class="top"><span class="t-body-m">${p.name}</span><button class="del" data-action="del" data-i="${i}">삭제</button></div>
              <span class="t-caption-l muted">${p.kr} · ${it.ml}ml</span>
              <div class="spacer"></div>
              <div class="bottom">
                <div class="stepper"><button data-action="dec" data-i="${i}" aria-label="수량 빼기">−</button><span>${it.qty}</span><button data-action="inc" data-i="${i}" aria-label="수량 더하기">+</button></div>
                <span class="t-body-m">${won(priceOf(it.ml) * it.qty)}</span>
              </div>
            </div></article>`;
        }).join('')}</section>
        ${pairing.length ? `<section class="section pairing">
          <div class="section-title"><span class="t-title">함께 어울리는 향</span><span class="t-caption-l muted">${lead.phonetic}와 레이어링</span></div>
          <div class="mini-cards">${pairing.map((p) => `<a class="mini-card-slot" href="#/product/${p.id}" aria-label="${p.name}">${perfumeCard(p)}</a>`).join('')}</div>
        </section>` : ''}
        <section class="section summary">
          <span class="t-title">결제 정보</span>
          <div class="info-list">${infoRow('상품 금액', won(total))}${infoRow('배송비', '무료')}${infoRow('기프트 포장', '무료')}</div>
          <div class="total-row"><span class="t-body-m">총 결제 금액</span><span class="v">${won(total)}</span></div>
        </section>
      </div>
      <div class="bottom-bar bordered"><a class="btn btn-primary" href="#/checkout">${won(total)} 결제하기</a></div>`);
  }
  function bindCart(root) {
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]'); if (!t) return;
      const cart = store.cart; const i = +t.dataset.i;
      if (t.dataset.action === 'inc') cart[i].qty += 1;
      else if (t.dataset.action === 'dec') cart[i].qty = Math.max(1, cart[i].qty - 1);
      else if (t.dataset.action === 'del') cart.splice(i, 1);
      else return;
      store.cart = cart; render(false);
    });
  }

  /* 5. Quiz */
  function viewQuiz(step) {
    const q = quiz[step - 1];
    const ans = store.answers[q.key];
    const body = q.type === 'tiles'
      ? `<div class="tiles" role="radiogroup">${q.options.map((o, i) => `
          <button class="tile ${ans === o.v ? 'is-selected' : ''}" data-action="pick" data-i="${i}" role="radio" aria-checked="${ans === o.v}">
            <img class="pic" src="${o.img}" alt="${o.v}">
            <span class="row"><span><span class="t-body-m" style="display:block">${o.v}</span><span class="t-caption muted">${o.d}</span></span><span class="radio"></span></span>
          </button>`).join('')}</div>`
      : `<div class="option-list" role="radiogroup">${q.options.map((o, i) => option(o, ans === o.v, 'pick', i)).join('')}</div>`;
    const last = step === quiz.length;
    return screen('screen-quiz has-bottom-bar', 'light', `
      ${header({ back: step > 1 ? `#/quiz/${step - 1}` : '#/collection' })}
      <div class="content fade-in">
        <div class="progress">${quiz.map((_, i) => `<i class="${i < step ? 'done' : ''}"></i>`).join('')}</div>
        <p class="quiz-step">질문 ${step} / ${quiz.length}</p>
        <h1 class="quiz-q">${q.q.join('<br>')}</h1>
        <p class="quiz-sub">${q.sub}</p>
        <div class="spacer-12"></div>
        ${body}
      </div>
      <div class="bottom-bar"><button class="btn btn-primary" data-action="next" ${ans ? '' : 'disabled'}>${last ? '결과 보기' : '다음'}</button></div>`);
  }
  function bindQuiz(root, step) {
    const q = quiz[step - 1];
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]'); if (!t) return;
      if (t.dataset.action === 'pick') {
        const a = store.answers; a[q.key] = q.options[+t.dataset.i].v; store.answers = a;
        root.querySelectorAll('[data-action="pick"]').forEach((b) => { const on = b === t; b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on); });
        root.querySelector('[data-action="next"]').disabled = false;
      }
      if (t.dataset.action === 'next') location.hash = step < quiz.length ? `#/quiz/${step + 1}` : '#/quiz/result';
    });
  }

  /* 6. Result */
  function computeResult() {
    const a = store.answers; const score = {};
    const weight = { time: 1, scene: 2, trail: 1 };
    quiz.forEach((q) => {
      const o = q.options.find((x) => x.v === a[q.key]);
      if (o) score[o.p] = (score[o.p] || 0) + weight[q.key];
    });
    const sceneP = (quiz[1].options.find((x) => x.v === a.scene) || {}).p;
    let best = sceneP || 'blue-eternity', bestScore = score[best] || 0;
    Object.entries(score).forEach(([id, s]) => { if (s > bestScore) { best = id; bestScore = s; } });
    return { p: byId(best), match: Math.min(98, 68 + bestScore * 6) };
  }
  function viewResult() {
    const a = store.answers;
    if (!quiz.every((q) => a[q.key])) { location.hash = '#/quiz/1'; return ''; }
    const { p, match } = computeResult();
    return screen('screen-result has-bottom-bar', 'dark', `
      ${header({ variant: 'back', theme: 'dark', back: '#/quiz/3' })}
      <div class="content fade-in">
        <p class="t-caption-l muted">당신에게 어울리는 향</p>
        <h1 class="t-display">${p.name}</h1>
        <p class="t-body" style="color:var(--t-text)">${p.kr} · 일치도 ${match}%</p>
        <div class="spacer-16"></div>
        ${perfumeCard(p)}
        <div class="spacer-16"></div>
        <div class="info-list">${quiz.map((q) => infoRow(q.label, a[q.key])).join('')}</div>
      </div>
      <div class="bottom-bar">
        <button class="btn btn-outline" data-action="retry">다시 하기</button>
        <a class="btn btn-primary" href="#/product/${p.id}">향 자세히 보기</a>
      </div>`, `--scent:${p.bandHex}`);
  }
  function bindResult(root) {
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="retry"]')) { store.answers = {}; location.hash = '#/quiz/1'; }
    });
  }

  /* 7. Checkout */
  const WRAPS = [{ k: 'basic', v: '기본 포장', d: '친환경 종이 박스' }, { k: 'gift', v: '기프트 포장', d: '리본과 메시지 카드 · 무료' }];
  const PAYS = [{ k: 'card', v: '신용 · 체크카드', d: '일시불 · 무이자 할부' }, { k: 'kakao', v: '카카오페이', d: '간편 결제' }, { k: 'naver', v: '네이버페이', d: '간편 결제' }, { k: 'toss', v: '토스페이', d: '간편 결제' }];
  function viewCheckout() {
    const cart = store.cart;
    if (!cart.length) { location.hash = '#/cart'; return ''; }
    const total = cartTotal(cart); const c = store.checkout;
    return screen('screen-checkout has-bottom-bar', 'light', `
      ${header({ back: '#/cart' })}
      <div class="content fade-in">
        <div class="page-title"><h1 class="t-display" style="margin:0">결제</h1><span class="t-caption-l">${cart.length}개 상품</span></div>
        <section class="section stack-14">
          <div class="section-title"><span class="t-title">배송지</span><button class="link" data-action="addr">변경</button></div>
          <div class="addr"><b>김에테르 · 010-1234-5678</b><span class="muted">서울특별시 성동구 성수이로 00, 3층</span></div>
          <div class="field"><label for="memo">배송 요청사항</label><input id="memo" data-memo placeholder="문 앞에 놓아 주세요" value="${esc(c.memo)}"></div>
        </section>
        <section class="section">
          <div class="section-title"><span class="t-title">주문 상품</span></div>
          ${cart.map((it) => { const p = byId(it.id); return `<div class="order-row"><img src="${p.img}" alt="${p.name}">
            <div class="info"><span class="t-body-m">${p.name}</span><span class="t-caption-l muted">${it.ml}ml · ${it.qty}개</span></div>
            <span class="t-body-m">${won(priceOf(it.ml) * it.qty)}</span></div>`; }).join('')}
        </section>
        <section class="section stack-14">
          <div class="section-title"><span class="t-title">포장</span></div>
          <div class="option-list" role="radiogroup">${WRAPS.map((o, i) => option(o, c.wrap === o.k, 'wrap', i)).join('')}</div>
        </section>
        <section class="section stack-14">
          <div class="section-title"><span class="t-title">결제 수단</span></div>
          <div class="option-list" role="radiogroup">${PAYS.map((o, i) => option(o, c.pay === o.k, 'pay', i)).join('')}</div>
        </section>
        <section class="section summary">
          <div class="section-title"><span class="t-title">결제 금액</span></div>
          <div class="info-list">${infoRow('상품 금액', won(total))}${infoRow('배송비', '무료')}${infoRow('기프트 포장', c.wrap === 'gift' ? '무료' : '선택 안 함')}</div>
          <div class="total-row"><span class="t-body-m">총 결제 금액</span><span class="v">${won(total)}</span></div>
        </section>
        <p class="section agree">주문 내용을 확인했으며, 결제 진행에 동의합니다.</p>
      </div>
      <div class="bottom-bar bordered"><button class="btn btn-primary" data-action="pay-now">${won(total)} 결제하기</button></div>`);
  }
  function bindCheckout(root) {
    root.querySelector('[data-memo]')?.addEventListener('input', (e) => { store.checkout.memo = e.target.value; });
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]'); if (!t) return;
      const a = t.dataset.action;
      if (a === 'wrap') { store.checkout.wrap = WRAPS[+t.dataset.i].k; render(false); }
      if (a === 'pay') { store.checkout.pay = PAYS[+t.dataset.i].k; render(false); }
      if (a === 'addr') toast('배송지 변경은 준비 중이에요.');
      if (a === 'pay-now') {
        const cart = store.cart; const now = new Date();
        const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const arrive = new Date(now.getTime() + 3 * 864e5);
        store.order = {
          no: `ET-${ymd}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
          total: cartTotal(cart), items: cart.map((c) => c.id),
          arrive: `${arrive.getMonth() + 1}월 ${arrive.getDate()}일 (${'일월화수목금토'[arrive.getDay()]})`,
        };
        store.cart = [];
        location.hash = '#/complete';
      }
    });
  }

  /* 8. Complete */
  function viewComplete() {
    const o = store.order;
    if (!o) { location.hash = '#/collection'; return ''; }
    return screen('screen-complete has-bottom-bar', 'light', `
      ${header({ back: '#/collection' })}
      <div class="content fade-in">
        <p class="t-caption-l muted">MERCI</p>
        <img class="ornament" src="${ICON}ornament-dark.svg" alt="">
        <h1 class="t-display" style="margin:0">주문이 완료되었어요</h1>
        <p class="t-body muted">향이 담긴 상자를 정성껏 포장해 보내 드릴게요.</p>
        <div class="spacer-14"></div>
        <div class="thumbs">${o.items.map((id) => `<img src="${byId(id).img}" alt="${byId(id).name}">`).join('')}</div>
        <div class="spacer-14"></div>
        <div class="info-list">${infoRow('주문 번호', o.no)}${infoRow('결제 금액', won(o.total))}${infoRow('도착 예정', o.arrive)}</div>
      </div>
      <div class="bottom-bar bordered">
        <button class="btn btn-outline" data-action="history">주문 내역</button>
        <a class="btn btn-primary" href="#/collection">쇼핑 계속하기</a>
      </div>`);
  }
  function bindComplete(root) {
    root.addEventListener('click', (e) => { if (e.target.closest('[data-action="history"]')) toast('주문 내역은 준비 중이에요.'); });
  }

  /* ================= Router ================= */
  const viewport = () => document.querySelector('.viewport');
  function route() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'collection').split('/');
    const [name, arg] = parts;
    switch (name) {
      case 'story': return { html: viewStory(arg), bind: (r) => bindStory(r, arg) };
      case 'product': return { html: viewProduct(arg), bind: (r) => bindProduct(r, arg) };
      case 'cart': return { html: viewCart(), bind: bindCart };
      case 'quiz':
        if (arg === 'result') return { html: viewResult(), bind: bindResult };
        { const step = Math.min(quiz.length, Math.max(1, +arg || 1)); return { html: viewQuiz(step), bind: (r) => bindQuiz(r, step) }; }
      case 'checkout': return { html: viewCheckout(), bind: bindCheckout };
      case 'complete': return { html: viewComplete(), bind: bindComplete };
      default: return { html: viewCollection(), bind: bindCollection };
    }
  }
  function render(scrollTop = true) {
    const vp = viewport();
    const y = vp.scrollTop || window.scrollY;
    const { html, bind } = route();
    if (!html) return; // 리다이렉트됨
    const fresh = vp.cloneNode(false); // 이전 리스너 제거
    fresh.innerHTML = html;
    vp.replaceWith(fresh);
    bind(fresh);
    document.body.classList.remove('drawer-open');
    if (scrollTop) { fresh.scrollTop = 0; window.scrollTo(0, 0); } else { fresh.scrollTop = y; window.scrollTo(0, y); }
  }

  /* 뒤로 버튼: 앱 내 이력이 있으면 history.back */
  let depth = 0;
  window.addEventListener('hashchange', () => { depth++; render(); });
  document.addEventListener('click', (e) => {
    const back = e.target.closest('[data-action="back"]');
    if (back && depth > 0) { e.preventDefault(); depth -= 2; history.back(); }
    if (e.target.closest('[data-action="menu"]')) document.body.classList.add('drawer-open');
    if (e.target.closest('.drawer-backdrop, .drawer a')) document.body.classList.remove('drawer-open');
  });

  let toastTimer;
  function toast(msg) {
    const el = document.querySelector('.toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  render();
})();
