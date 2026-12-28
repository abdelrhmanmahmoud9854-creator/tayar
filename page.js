(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, EN = {}, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
$$('[data-i]').forEach(e => EN[e.dataset.i] = e.innerHTML); $$('[data-alt]').forEach(e => EN[e.dataset.alt] = e.alt);
let lang = 'en', rel = null, phase = 0;
function setLang(l) { lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = T[l].title; const S = l === 'ar' ? AR : EN; $$('[data-i]').forEach(e => { const s = S[e.dataset.i]; if (s) e.innerHTML = s }); $$('[data-alt]').forEach(e => e.alt = S[e.dataset.alt]); const b = $('#lang span'); b.textContent = l === 'ar' ? 'English' : 'العربية'; b.lang = l === 'ar' ? 'en' : 'ar'; meta(); show(phase); quota(); Flow.rebuild(); dispatchEvent(new Event('resize')); try { localStorage.lang = l } catch {} }
$('#lang').onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
function meta() { if (rel) { $$('[data-meta]').forEach(e => e.textContent = T[lang].meta(rel)); $('#sha').textContent = rel.sha256 } }
fetch('release.json', { cache: 'no-cache' }).then(r => r.json()).then(r => { rel = r; meta() }).catch(() => {});
// قياس حقيقي: زمن رد ملف صغير من نفس الموقع، وسرعة التيار منه
async function ping() { const v = []; for (let i = 0; i < 6; i++) { const t = performance.now(); try { const r = await fetch('ping.txt?' + Math.random(), { cache: 'no-store' }); await r.text(); if (!r.ok) return; if (i) v.push(performance.now() - t) } catch { return } } v.sort((a, b) => a - b); const m = v[2], e = $('#ping'), b = e.querySelector('b'), go = performance.now(); e.hidden = false; (function f(n) { const k = Flow.calm ? 1 : clamp((n - go) / 900, 0, 1); b.textContent = Math.round(m * (1 - (1 - k) ** 3)) + ' ms'; if (k < 1) requestAnimationFrame(f) })(go); Flow.speed = clamp(1.9 - Math.log10(Math.max(m, 10)) * .55, .35, 1.4) } setTimeout(ping, 1500);
// القطع: اختار نقطة، والكابل بيتقطع عندها. نفس النقطة تاني = رجع
const where = $('#where'), btn = $$('[data-cut]'), li = $$('.chain li');
function show(p) { phase = p; const [h, s] = T[lang].v[p]; $('#vh').textContent = h; $('#vp').textContent = s; where.style.setProperty('--fault', p === 0 ? 'var(--good)' : p === 4 ? 'var(--brass)' : 'var(--bad)'); btn.forEach((b, i) => b.setAttribute('aria-pressed', p === i + 1)); li.forEach((e, i) => e.className = p && p < 4 && i >= p ? 'off' : ''); Flow.cut = p && p < 4 ? p - 1 : -1; Flow.amber = p === 4 ? 1 : 0; if (Flow.calm) dispatchEvent(new Event('redraw')) }
let touched = false, timer = 0; btn.forEach(b => b.onclick = () => { touched = true; clearTimeout(timer); const p = +b.dataset.cut; show(p === phase ? 0 : p) });
// أول ما القسم يوصل نص الشاشة التيار بيتقطع لوحده مرة، ولما تعدّيه بيرجع
new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!touched && !Flow.calm) timer = setTimeout(() => { if (!touched) { touched = true; show(3) } }, 650) } else clearTimeout(timer) }, { rootMargin: '-45% 0px -30% 0px' }).observe($('.chain'));
new IntersectionObserver(([e]) => { if (!e.isIntersecting && phase) show(0) }).observe($('.verdict'));
// الكاميرا: الشاشة والورقة بيلفّوا مع السكرول والماوس
const cam = [[$('.stage'), 13, 9, .10], [$('.sheet'), 0, 12, .04]]; let px = 0, py = 0, queued = false;
function tilt() { queued = false; if (Flow.calm) return; for (const [e, ry, rx, sc] of cam) { const r = e.parentElement.getBoundingClientRect(), t = clamp((innerHeight * .95 - r.top - r.height * .2) / (innerHeight * .75), 0, 1), u = 1 - t * t * (3 - 2 * t), d = root.dir === 'rtl' ? 1 : -1; if (r.bottom < -200 || r.top > innerHeight + 200) continue; e.style.setProperty('--ry', (d * (ry * u + (ry ? 3 : 0)) + px * 4).toFixed(2) + 'deg'); e.style.setProperty('--rx', (rx * u - py * 3).toFixed(2) + 'deg'); e.style.setProperty('--scale', (1 - sc * u).toFixed(3)) } }
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tilt) } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; ask() }, { passive: true });
// حاسبة الباقة: الكابل بيرفع مع المتبقي
function quota() { const l = +$('#left').value, d = +$('#days').value, x = l / d, t = T[lang]; $('#ql').textContent = lang === 'ar' ? `\u200f${l} جيجا` : l + ' GB'; $('#qd').textContent = d; const o = $('#qo'); o.firstElementChild.textContent = l ? (x < 10 ? x.toFixed(1) : Math.round(x)) : '0'; o.firstElementChild.style.color = !l ? 'var(--bad)' : x < 3 ? 'var(--brass)' : ''; o.lastElementChild.textContent = !l ? t.none : x < 3 ? t.low : t.perday; for (const e of [$('#left'), $('#days')]) e.style.setProperty('--f', (e.value - e.min) / (e.max - e.min) * 100 + '%'); Flow.quota = l / 140; Flow.low = !l || x < 3 ? 1 : 0; if (Flow.calm) dispatchEvent(new Event('redraw')) }
$('#left').oninput = $('#days').oninput = quota;
// المربع الصغير: سحب أو أسهم
const m = $('#mini'), g = $('#grip'); let drag = null; const size = w => m.style.width = clamp(w, Math.min(150, m.parentElement.clientWidth * .4), m.parentElement.clientWidth) + 'px';
g.onpointerdown = e => { drag = [e.clientX, e.clientY, m.offsetWidth]; g.setPointerCapture(e.pointerId) }; g.onpointermove = e => { if (drag) size(drag[2] + (drag[0] - e.clientX + e.clientY - drag[1]) / 2 * 1.03) }; g.onpointerup = g.onpointercancel = () => drag = null; g.onkeydown = e => { const k = { ArrowLeft: 30, ArrowDown: 30, ArrowRight: -30, ArrowUp: -30 }[e.key]; if (k) { e.preventDefault(); size(m.offsetWidth + k) } };
// التحميل
if (!/Windows/i.test(navigator.userAgent)) root.classList.add('nowin'); $('#send').onclick = async e => { const url = location.href.split('#')[0]; try { if (navigator.share) await navigator.share({ title: 'Tayar', url }); else { await navigator.clipboard.writeText(url); e.target.textContent = T[lang].copied } } catch {} };
$('#dl').onclick = e => { const b = e.currentTarget.querySelector('span'); b.textContent = T[lang].start; setTimeout(() => b.innerHTML = lang === 'ar' ? AR.cta : EN.cta, 4000) };
let l = 'en'; try { l = localStorage.lang || 'en' } catch {} if (/[?&]ar\b/.test(location.search)) l = 'ar'; if (/[?&]en\b/.test(location.search)) l = 'en'; if (l === 'ar') setLang('ar'); else { quota(); show(0) } tilt();
})();
