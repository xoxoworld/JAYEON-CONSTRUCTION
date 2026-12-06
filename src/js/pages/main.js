import '../common.js';
import { gsap, ScrollTrigger } from '../modules/smooth.js';
import Swiper from 'swiper';
import { Autoplay, EffectFade, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

// ===== 메인 비주얼 =====
const visual = document.querySelector('.main-visual');
const bar = visual.querySelector('.main-visual__bar span');
const cur = visual.querySelector('.main-visual__count .cur');
const DELAY = 6000;
const pad = (n) => String(n).padStart(2, '0');

function runBar() {
  gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DELAY / 1000, ease: 'none' });
}

new Swiper('.main-visual__slider', {
  modules: [Autoplay, EffectFade],
  effect: 'fade',
  fadeEffect: { crossFade: true },
  speed: 1200,
  loop: true,
  allowTouchMove: false,
  autoplay: { delay: DELAY, disableOnInteraction: false },
  on: {
    init: runBar,
    slideChange(sw) {
      cur.textContent = pad(sw.realIndex + 1);
      runBar();
    },
  },
});

// 텍스트 등장
gsap.timeline({ delay: 0.3 })
  .from('.main-visual__en', { y: 20, opacity: 0, duration: 0.8 })
  .from('.main-visual__tit span', { yPercent: 100, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out' }, '-=0.4')
  .from('.main-visual__desc, .main-visual__btns', { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.5')
  .from('.main-visual__ctrl, .main-visual__scroll', { opacity: 0, duration: 0.8 }, '-=0.4');

// ===== 사업분야 아코디언 (PC 만) =====
const bizItems = document.querySelectorAll('.main-biz__item');
const isPc = matchMedia('(min-width: 1025px)');

bizItems.forEach((item) => {
  item.addEventListener('mouseenter', () => {
    if (!isPc.matches) return;
    bizItems.forEach((el) => el.classList.toggle('is-active', el === item));
  });
});

// ===== 시공실적 슬라이드 =====
new Swiper('.main-work__slider', {
  modules: [Navigation],
  slidesPerView: 1.3,
  spaceBetween: 12,
  speed: 700,
  navigation: { prevEl: '.main-work__prev', nextEl: '.main-work__next' },
  breakpoints: {
    769: { slidesPerView: 2.3, spaceBetween: 20 },
    1281: { slidesPerView: 3.3, spaceBetween: 30 },
  },
});

// ===== 문의 배너 패럴랙스 =====
gsap.fromTo('.main-contact__bg', { yPercent: -10 }, {
  yPercent: 10,
  ease: 'none',
  scrollTrigger: { trigger: '.main-contact', start: 'top bottom', end: 'bottom top', scrub: true },
});


// ===== 숫자로 보는 자연건축 : 아이콘 그리기 + 숫자 카운트 =====
const statItems = document.querySelectorAll('.main-stats__item');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

statItems.forEach((item, i) => {
  const el = item.querySelector('.js-count');
  const end = Number(el.dataset.count);
  const num = { v: 0 };

  if (reduceMotion) {
    item.classList.add('is-play');
    el.textContent = end.toLocaleString();
    return;
  }

  ScrollTrigger.create({
    trigger: '.main-stats__list',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      item.classList.add('is-play'); // 아이콘은 CSS 트랜지션
      gsap.to(num, {
        v: end,
        duration: 2,
        delay: 0.3 + i * 0.15,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(num.v).toLocaleString(); },
      });
    },
  });
});
