import '../common.js';
import { scrollToTarget } from '../modules/smooth.js';

const tabs = document.querySelectorAll('.biz-tab a');
const sections = document.querySelectorAll('.biz__item');
const OFFSET = () => (innerWidth > 1024 ? 160 : 120);

// 탭 클릭 → 해당 섹션으로
tabs.forEach((tab) => {
  tab.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTarget(tab.hash, OFFSET());
    history.replaceState(null, '', tab.hash);
  });
});

// 스크롤 위치에 따라 탭 활성화
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      tabs.forEach((t) => t.classList.toggle('is-active', t.hash === `#${entry.target.id}`));
    });
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
sections.forEach((sec) => io.observe(sec));

// 다른 페이지에서 #steel 등으로 들어왔을 때
if (location.hash) {
  window.addEventListener('load', () => scrollToTarget(location.hash, OFFSET()));
}
