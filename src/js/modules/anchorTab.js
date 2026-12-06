import { scrollToTarget } from './smooth.js';

// ==============================
// 한 페이지 안 섹션 바로가기 탭 (사업분야, 시공안내 공통)
//   tabSel     : 탭 a 태그 선택자 (href="#id")
//   sectionSel : 대상 섹션 선택자
// ==============================
const OFFSET = () => (innerWidth > 1024 ? 160 : 120); // 헤더 + 고정탭 높이

export function initAnchorTab(tabSel, sectionSel) {
  const tabs = document.querySelectorAll(tabSel);
  const sections = document.querySelectorAll(sectionSel);
  if (!tabs.length) return;

  const go = (hash) => scrollToTarget(hash, OFFSET());

  // 탭 클릭 → 해당 섹션으로
  tabs.forEach((tab) => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      go(tab.hash);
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

  // 다른 페이지에서 #id 로 들어왔을 때
  if (location.hash) window.addEventListener('load', () => go(location.hash));

  // 같은 페이지에서 GNB 하위메뉴(#id) 눌렀을 때
  window.addEventListener('hashchange', () => go(location.hash));
}
