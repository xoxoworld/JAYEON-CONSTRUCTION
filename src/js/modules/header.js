import { lenis } from './smooth.js';

const header = document.getElementById('header');
const gnb = header.querySelector('.gnb');
const btnMenu = header.querySelector('.btn-menu');
const mMenu = document.getElementById('mMenu');

// 스크롤 : 배경 전환 + 내리면 숨기고 올리면 보이기
let lastY = 0;
function onScroll({ scroll }) {
  const y = scroll;
  header.classList.toggle('is-scroll', y > 50);

  if (!mMenu.classList.contains('is-open')) {
    header.classList.toggle('is-hide', y > lastY && y > 300);
  }
  lastY = y;
}
lenis.on('scroll', onScroll);
onScroll({ scroll: window.scrollY });

// PC 드롭다운
gnb.addEventListener('mouseenter', () => header.classList.add('is-open'));
header.addEventListener('mouseleave', () => header.classList.remove('is-open'));
gnb.addEventListener('focusin', () => header.classList.add('is-open'));
gnb.addEventListener('focusout', (e) => {
  if (!gnb.contains(e.relatedTarget)) header.classList.remove('is-open');
});

// 모바일 메뉴
function toggleMenu(open) {
  mMenu.classList.toggle('is-open', open);
  btnMenu.classList.toggle('is-active', open);
  header.classList.toggle('is-white', open);
  btnMenu.setAttribute('aria-expanded', open);
  btnMenu.setAttribute('aria-label', open ? '전체메뉴 닫기' : '전체메뉴 열기');
  mMenu.setAttribute('aria-hidden', !open);
  document.body.classList.toggle('is-lock', open);
  open ? lenis.stop() : lenis.start();
}

btnMenu.addEventListener('click', () => toggleMenu(!mMenu.classList.contains('is-open')));

// 모바일 2depth 아코디언
mMenu.querySelectorAll('button.m-menu__dep1').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sub = btn.nextElementSibling;
    const isOpen = btn.classList.toggle('is-active');
    sub.style.display = isOpen ? 'block' : 'none';
  });
});

// 같은 페이지 앵커 누르면 메뉴 닫기
mMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

// 태블릿 → PC 로 넘어가면 메뉴 닫기
matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
  if (e.matches) toggleMenu(false);
});
