import '../common.js';
import { lenis } from '../modules/smooth.js';
import { WORKS, CATEGORY } from '../data/portfolio.js';
import Swiper from 'swiper';
import { Navigation, Keyboard } from 'swiper/modules';
import 'swiper/css';

const PER_PAGE = 12;
const listEl = document.getElementById('workList');
const countEl = document.getElementById('workCount');
const moreBtn = document.getElementById('workMore');
const filterBtns = document.querySelectorAll('.work__filter button');

let current = [];
let shown = 0;

// 목록 그리기
function render(reset) {
  if (reset) {
    listEl.innerHTML = '';
    shown = 0;
  }
  const next = current.slice(shown, shown + PER_PAGE);
  const html = next.map((item, i) => `
    <li style="animation-delay:${i * 0.05}s">
      <button type="button" data-index="${shown + i}">
        <div class="work__img"><img src="/images/portfolio/${item.id}_s.webp" alt="${CATEGORY[item.cat]} 시공 사진" loading="lazy"></div>
        <span class="work__cate">${CATEGORY[item.cat]}</span>
      </button>
    </li>`).join('');

  listEl.insertAdjacentHTML('beforeend', html);
  shown += next.length;
  countEl.textContent = current.length;
  moreBtn.parentElement.classList.toggle('is-hide', shown >= current.length);
  lenis.resize();
}

function filter(cat) {
  current = cat === 'all' ? WORKS : WORKS.filter((w) => w.cat === cat);
  filterBtns.forEach((b) => {
    const on = b.dataset.cat === cat;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', on);
  });
  render(true);
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filter(btn.dataset.cat);
    const url = new URL(location);
    btn.dataset.cat === 'all' ? url.searchParams.delete('cat') : url.searchParams.set('cat', btn.dataset.cat);
    history.replaceState(null, '', url);
  });
});

moreBtn.addEventListener('click', () => render(false));

// ?cat=steel 로 들어오면 해당 분야
const startCat = new URLSearchParams(location.search).get('cat');
filter(CATEGORY[startCat] ? startCat : 'all');

// ===== 크게보기 =====
const viewer = document.getElementById('viewer');
const info = viewer.querySelector('.viewer__info');
let viewerSwiper = null;

function updateInfo(sw) {
  const item = current[sw.activeIndex];
  info.textContent = `${CATEGORY[item.cat]}  ·  ${sw.activeIndex + 1} / ${current.length}`;
}

function openViewer(index) {
  const wrapper = viewer.querySelector('.swiper-wrapper');
  wrapper.innerHTML = current.map((item) => `
    <div class="swiper-slide"><img src="/images/portfolio/${item.id}.webp" alt="${CATEGORY[item.cat]} 시공 사진" loading="lazy"></div>
  `).join('');

  viewerSwiper?.destroy(true, true);
  viewerSwiper = new Swiper('.viewer__slider', {
    modules: [Navigation, Keyboard],
    initialSlide: index,
    spaceBetween: 30,
    keyboard: { enabled: true },
    navigation: { prevEl: '.viewer__prev', nextEl: '.viewer__next' },
    on: { init: updateInfo, slideChange: updateInfo },
  });

  viewer.classList.add('is-open');
  viewer.setAttribute('aria-hidden', 'false');
  viewer.querySelector('.viewer__close').focus();
  lenis.stop();
}

function closeViewer() {
  viewer.classList.remove('is-open');
  viewer.setAttribute('aria-hidden', 'true');
  lenis.start();
}

listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-index]');
  if (btn) openViewer(Number(btn.dataset.index));
});
viewer.querySelector('.viewer__close').addEventListener('click', closeViewer);
viewer.addEventListener('click', (e) => {
  if (e.target === viewer || e.target.classList.contains('swiper-slide')) closeViewer();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && viewer.classList.contains('is-open')) closeViewer();
});
