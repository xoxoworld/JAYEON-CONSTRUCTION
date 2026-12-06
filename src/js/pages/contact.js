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

  sendForm();
});

// ===== 문의 전송 (Web3Forms → 대표 메일로 도착) =====
// 키는 .env.local 의 VITE_WEB3FORMS_KEY (README 참고)
const FORM_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const submitBtn = form.querySelector('button[type="submit"]');
const result = form.querySelector('.form-result');

function showResult(html, isError = false) {
  result.innerHTML = html;
  result.classList.toggle('is-error', isError);
  result.hidden = false;
}

async function sendForm() {
  const d = new FormData(form);

  // 봇이 숨김 체크박스를 채웠으면 조용히 무시
  if (d.get('botcheck')) return;

  if (!FORM_KEY) {
    if (import.meta.env.DEV) console.warn('[견적문의] VITE_WEB3FORMS_KEY 없음');
    showResult(`일시적으로 온라인 접수가 어렵습니다.<br>전화 <a href="tel:0313579248">031-357-9248</a> 또는 <a href="mailto:${MAIL}">${MAIL}</a> 으로 문의해 주세요.`, true);
    return;
  }

  // 메일에 찍히는 항목 (키 이름이 그대로 메일 항목명이 됨)
  const payload = {
    access_key: FORM_KEY,
    subject: `[견적문의] ${d.get('name')}님 - ${d.get('type') || '분야 미선택'}`,
    from_name: '자연건축 홈페이지',
    '성함': d.get('name'),
    '연락처': d.get('phone'),
    '공사 분야': d.get('type') || '-',
    '공사 지역': d.get('area') || '-',
    '공사 내용': d.get('detail'),
    botcheck: false,
  };

  submitBtn.classList.add('is-loading');
  submitBtn.disabled = true;
  result.hidden = true;

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);

    form.reset();
    showResult('<strong>문의가 정상적으로 접수되었습니다.</strong><br>확인 후 남겨주신 연락처로 빠르게 연락드리겠습니다.');
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[견적문의] 전송 실패', err.message);
    showResult(`전송 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.<br>급하신 경우 전화 <a href="tel:0313579248">031-357-9248</a> 로 연락 부탁드립니다.`, true);
  } finally {
    submitBtn.classList.remove('is-loading');
    submitBtn.disabled = false;
  }
}

form.querySelectorAll('[required]').forEach((el) => {
  el.addEventListener('input', () => el.classList.remove('is-error'));
});
