import '../common.js';

const form = document.getElementById('contactForm');
const phone = form.querySelector('#fPhone');
const MAIL = 'hs9248@hanmail.net';

// 연락처 자동 하이픈
phone.addEventListener('input', () => {
  const v = phone.value.replace(/\D/g, '').slice(0, 11);
  phone.value = v.length < 4 ? v
    : v.length < 8 ? `${v.slice(0, 3)}-${v.slice(3)}`
    : `${v.slice(0, 3)}-${v.slice(3, v.length - 4)}-${v.slice(-4)}`;
});

form.addEventListener('submit', (e) => {
  e.preventDefault();

  // 필수값 체크
  let firstError = null;
  form.querySelectorAll('[required]').forEach((el) => {
    const empty = el.type === 'checkbox' ? !el.checked : !el.value.trim();
    el.classList.toggle('is-error', empty);
    if (empty && !firstError) firstError = el;
  });

  if (firstError) {
    const msg = firstError.type === 'checkbox'
      ? '개인정보 수집 및 이용에 동의해 주세요.'
      : `${firstError.labels[0].textContent.replace('*', '').trim()}을(를) 입력해 주세요.`;
    alert(msg);
    firstError.focus();
    return;
  }

  const d = new FormData(form);
  const body = [
    `성함 : ${d.get('name')}`,
    `연락처 : ${d.get('phone')}`,
    `공사 분야 : ${d.get('type') || '-'}`,
    `공사 지역 : ${d.get('area') || '-'}`,
    '',
    '[공사 내용]',
    d.get('detail'),
  ].join('\n');

  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`[견적문의] ${d.get('name')}님`)}&body=${encodeURIComponent(body)}`;
});

form.querySelectorAll('[required]').forEach((el) => {
  el.addEventListener('input', () => el.classList.remove('is-error'));
});
