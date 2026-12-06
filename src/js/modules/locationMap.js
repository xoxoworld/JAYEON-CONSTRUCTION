// ==============================
// 오시는 길 - 네이버 지도 / 카카오맵 선택
// 키는 .env.local 에 넣는다 (README 참고)
//   VITE_NAVER_MAP_KEY  : 네이버 클라우드 Maps Client ID (Dynamic Map + Geocoding 사용 설정)
//   VITE_KAKAO_MAP_KEY  : 카카오 디벨로퍼스 JavaScript 키 (사이트 도메인 등록)
// ==============================

const ADDR = '경기도 화성시 만세구 마도면 마도로620번길 20'; // 좌표 검색용 (동 표기 제외)
const PLACE = '자연건축';
const ZOOM_NAVER = 16;
const LEVEL_KAKAO = 3;
const STORE_KEY = 'jy_map';
const COORD_KEY = 'jy_map_coord';

const NAVER_KEY = import.meta.env.VITE_NAVER_MAP_KEY;
const KAKAO_KEY = import.meta.env.VITE_KAKAO_MAP_KEY;

const LINKS = {
  naver: `https://map.naver.com/p/search/${encodeURIComponent(ADDR)}`,
  kakao: `https://map.kakao.com/link/search/${encodeURIComponent(ADDR)}`,
};

// 지도 위 핀 (두 지도 공통 마크업)
const pinHtml = `
  <div class="loc-pin">
    <span class="loc-pin__label">${PLACE}</span>
    <span class="loc-pin__dot"></span>
  </div>`;

// ---------- 공통 유틸 ----------
const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`스크립트 로드 실패 : ${src.split('?')[0]}`));
    document.head.appendChild(s);
  });

// 한 번 찾은 좌표는 세션 동안 재사용 (두 지도 공유)
const getSavedCoord = () => {
  try { return JSON.parse(sessionStorage.getItem(COORD_KEY)); } catch { return null; }
};
const saveCoord = (c) => sessionStorage.setItem(COORD_KEY, JSON.stringify(c));

// ---------- 네이버 ----------
async function initNaver(el, onFail) {
  if (!NAVER_KEY) throw new Error('네이버 지도 키 없음 (VITE_NAVER_MAP_KEY)');

  // 인증 실패는 onerror 로 안 잡혀서 전역 콜백으로 받는다 (지도 생성 후에 올 수도 있음)
  window.navermap_authFailure = () => onFail(new Error('네이버 지도 인증 실패 - Client ID / 서비스 URL 확인'));

  await loadScript(`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${NAVER_KEY}&submodules=geocoder`);
  const { maps } = window.naver;

  // geocoder 서브모듈은 본 스크립트 onload 이후에 따로 붙는다 → 다 붙을 때까지 대기
  if (!maps.Service) {
    await new Promise((resolve) => { maps.onJSContentLoaded = resolve; });
  }

  const coord = getSavedCoord() || await new Promise((resolve, reject) => {
    maps.Service.geocode({ query: ADDR }, (status, res) => {
      const item = res?.v2?.addresses?.[0];
      if (status !== maps.Service.Status.OK || !item) return reject(new Error('네이버 주소 검색 실패'));
      resolve({ lat: +item.y, lng: +item.x });
    });
  });
  saveCoord(coord);

  const pos = new maps.LatLng(coord.lat, coord.lng);
  const map = new maps.Map(el, {
    center: pos,
    zoom: ZOOM_NAVER,
    scrollWheel: false, // 페이지 스크롤 방해 방지
    zoomControl: true,
    zoomControlOptions: { position: maps.Position.TOP_RIGHT, style: maps.ZoomControlStyle.SMALL },
  });

  new maps.Marker({
    map,
    position: pos,
    icon: { content: pinHtml, anchor: new maps.Point(0, 0) }, // 핀 위치는 CSS 에서 보정
  });

  return () => map.setCenter(pos);
}

// ---------- 카카오 ----------
async function initKakao(el) {
  if (!KAKAO_KEY) throw new Error('카카오맵 키 없음 (VITE_KAKAO_MAP_KEY)');

  await loadScript(`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_KEY}&libraries=services&autoload=false`);
  const { maps } = window.kakao;
  await new Promise((resolve) => maps.load(resolve));

  const coord = getSavedCoord() || await new Promise((resolve, reject) => {
    new maps.services.Geocoder().addressSearch(ADDR, (result, status) => {
      if (status !== maps.services.Status.OK || !result[0]) return reject(new Error('카카오 주소 검색 실패'));
      resolve({ lat: +result[0].y, lng: +result[0].x });
    });
  });
  saveCoord(coord);

  const pos = new maps.LatLng(coord.lat, coord.lng);
  const map = new maps.Map(el, { center: pos, level: LEVEL_KAKAO });
  map.setZoomable(false); // 휠 확대 막고 버튼으로만
  map.addControl(new maps.ZoomControl(), maps.ControlPosition.TOPRIGHT);

  new maps.CustomOverlay({ map, position: pos, content: pinHtml, xAnchor: 0, yAnchor: 0 });

  return () => {
    map.relayout();
    map.setCenter(pos);
  };
}

// ---------- 섹션 ----------
export function initLocationMap() {
  const sec = document.querySelector('.loc-map');
  if (!sec) return;

  const tabWrap = sec.querySelector('.loc-map__tab');
  const tabs = tabWrap.querySelectorAll('button');
  const panels = sec.querySelectorAll('.loc-map__panel');
  const fallback = sec.querySelector('.loc-map__fallback');
  const fallbackLink = sec.querySelector('.js-loc-fallback-link');

  const initFn = { naver: initNaver, kakao: initKakao };
  const state = {};  // { naver: Promise<recenter함수> }
  const failed = {}; // { naver: true }
  let current = localStorage.getItem(STORE_KEY) === 'kakao' ? 'kakao' : 'naver';
  let inView = false;

  function toggleFallback(type) {
    fallback.hidden = !failed[type];
    if (!failed[type]) return;
    fallbackLink.href = LINKS[type];
    fallbackLink.textContent = type === 'naver' ? '네이버 지도에서 보기' : '카카오맵에서 보기';
  }

  function fail(type, err) {
    if (import.meta.env.DEV) console.warn('[오시는 길]', err.message);
    failed[type] = true;
    if (current === type) toggleFallback(type);
  }

  function select(type) {
    current = type;
    localStorage.setItem(STORE_KEY, type);

    tabs.forEach((btn) => {
      const on = btn.dataset.map === type;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on);
      btn.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => p.classList.toggle('is-active', p.dataset.panel === type));
    toggleFallback(type);

    if (!inView) return; // 화면 근처에 왔을 때 로드

    if (!state[type]) {
      // 지도 API가 컨테이너 style(position 등)을 덮어쓰므로 패널 안쪽 canvas 에 생성
      const panel = sec.querySelector(`[data-panel="${type}"] .loc-map__canvas`);
      sec.classList.add('is-loading');
      state[type] = initFn[type](panel, (err) => fail(type, err));
    }

    state[type]
      .then((recenter) => { if (current === type) recenter(); })
      .catch((err) => fail(type, err))
      .finally(() => sec.classList.remove('is-loading'));
  }

  tabs.forEach((btn) => btn.addEventListener('click', () => select(btn.dataset.map)));

  // 방향키로 탭 이동
  tabWrap.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = current === 'naver' ? 'kakao' : 'naver';
    select(next);
    tabWrap.querySelector(`[data-map="${next}"]`).focus();
  });

  // 섹션 근처에 왔을 때만 지도 스크립트 로드
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    inView = true;
    io.disconnect();
    select(current);
  }, { rootMargin: '300px 0px' });
  io.observe(sec);

  select(current);

  // 주소 복사
  const copyBtn = sec.querySelector('.js-loc-copy');
  copyBtn.addEventListener('click', async () => {
    const text = sec.querySelector('.js-loc-addr').textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = '복사완료';
    } catch {
      copyBtn.textContent = '복사실패';
    }
    setTimeout(() => { copyBtn.textContent = '주소복사'; }, 1500);
  });
}
