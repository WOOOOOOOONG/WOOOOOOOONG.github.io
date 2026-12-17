const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const AXIS_FROM = 2020;
const AXIS_TO = 2027;
const now = new Date();

const toYear = s => {
  if (s === 'now') return now.getFullYear() + now.getMonth() / 12;
  const [y, m] = s.split('-').map(Number);
  return y + (m - 1) / 12;
};
const pct = y => ((y - AXIS_FROM) / (AXIS_TO - AXIS_FROM)) * 100;
const fmtMonths = m => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  return [y && `${y}년`, r && `${r}개월`].filter(Boolean).join(' ') || '1개월';
};

const axis = document.getElementById('axis');
for (let y = AXIS_FROM; y < AXIS_TO; y++) {
  const label = document.createElement('span');
  label.textContent = y;
  // 경계선 위에 두면 좁은 화면에서 첫 라벨과 겹치므로 해당 연도 칸 가운데에 둠
  label.style.left = `${pct(y + 0.5)}%`;
  axis.appendChild(label);
}

document.querySelectorAll('.job').forEach(el => {
  const start = toYear(el.dataset.start);
  const end = toYear(el.dataset.end);
  const bar = el.querySelector('.job-bar');
  bar.style.left = `${pct(start)}%`;
  bar.style.setProperty('--w', `${pct(end) - pct(start)}%`);
  // 막대가 오른쪽 끝에 가까우면 기간 라벨이 카드 밖으로 잘리므로 왼쪽에 붙임
  if (pct(end) > 72) bar.classList.add('flip');
  const months = Math.round((end - start) * 12);
  bar.querySelector('.dur').textContent =
    fmtMonths(months) + (el.dataset.end === 'now' ? ' · 재직 중' : '');
});

const reveals = document.querySelectorAll('.reveal');
if (reduce || !('IntersectionObserver' in window)) {
  reveals.forEach(el => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));
}

const copyBtn = document.getElementById('copyMail');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.mail);
    copyBtn.textContent = '복사됨';
    copyBtn.classList.add('ok');
  } catch {
    copyBtn.textContent = '직접 복사해 주세요';
  }
  setTimeout(() => {
    copyBtn.textContent = '복사';
    copyBtn.classList.remove('ok');
  }, 1600);
});
