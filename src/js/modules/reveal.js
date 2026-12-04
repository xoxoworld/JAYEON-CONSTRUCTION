// [data-reveal] 요소가 화면에 들어오면 is-show
export function initReveal(root = document) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-show');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}
