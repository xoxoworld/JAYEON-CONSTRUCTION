import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// 부드러운 스크롤 (터치 기기는 기본 스크롤 유지)
export const lenis = new Lenis({ duration: 1.1, smoothWheel: true });

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// 앵커 이동 시 헤더 높이만큼 빼고 이동
export function scrollToTarget(target, offset = 0) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  lenis.scrollTo(el, { offset: -offset, duration: 1.2 });
}

export { gsap, ScrollTrigger };
