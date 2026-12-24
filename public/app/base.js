const $ = i => document.getElementById(i),
  esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  lerp = (a, b, t) => a + (b - a) * t,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion:reduce)');
const iso = d =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date()),
  DN = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'],
  DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
