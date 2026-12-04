import { lenis } from './smooth.js';

const btnTop = document.querySelector('.quick__btn--top');

lenis.on('scroll', ({ scroll }) => {
  btnTop.classList.toggle('is-show', scroll > 600);
});

btnTop.addEventListener('click', () => lenis.scrollTo(0, { duration: 1.4 }));
