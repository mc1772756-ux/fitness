/* Programas da placa de vídeo. */
const VERTICE = `#version 300 es
in vec3 pos; in vec2 uv; in float peca; in vec4 osso; in vec4 peso;
uniform mat4 ossos[54]; uniform mat4 camera;
out vec2 vuv; out vec3 vpos; out vec3 vrep; out float vpeca; flat out vec3 vdir;
void main() {
  mat4 m = ossos[int(osso.x)] * peso.x + ossos[int(osso.y)] * peso.y
    + ossos[int(osso.z)] * peso.z + ossos[int(osso.w)] * peso.w;
  vec4 p = m * vec4(pos, 1.);
  vuv = uv; vpos = p.xyz; vrep = pos; vpeca = peca; vdir = vec3(0);
  gl_Position = camera * p;
}`;
const VERTICE_N = VERTICE
  .replace('in vec3 pos;', 'in vec3 pos; in vec3 nor;')
  .replace('out vec2 vuv;', 'out vec3 vnor; out vec2 vuv;')
  .replace('vuv = uv;', 'vnor = mat3(m) * nor; vuv = uv;');

const PIXEL = `#version 300 es
precision highp float; precision highp int;
in vec2 vuv; in vec3 vpos; in vec3 vrep; in float vpeca; in vec3 vnor;
uniform sampler2D texA, texB;
uniform int estilo, treinados;
uniform vec3 pele, cabelo, olhar, olhoE, olhoD;
out vec4 cor;

vec3 relevo(vec3 n, float h) {
  vec3 px = dFdx(vpos), py = dFdy(vpos);
  float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(py, n), r2 = cross(n, px);
  float det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (hx * r1 + hy * r2));
}

vec3 luz(vec3 base, vec3 n, float brilho, float dureza) {
  vec3 v = normalize(olhar);
  vec3 chave = normalize(v + vec3(0., .9, 0.) + cross(vec3(0., 1., 0.), v) * -.8);
  float d = max(dot(n, chave), 0.);
  float ceu = .5 + .5 * n.y;
  vec3 amb = mix(vec3(.20, .17, .17), vec3(.46, .49, .55), ceu);
  float esp = pow(max(dot(n, normalize(chave + v)), 0.), dureza) * brilho;
  float borda = pow(1. - max(dot(n, v), 0.), 3.);
  return base * (amb + d * vec3(.82, .79, .74)) + esp + borda * vec3(.10, .12, .17);
}

void main() {
  int peca = int(vpeca + .5);
  if (peca == 4) {
    float d = length(vuv);
    cor = vec4(0., 0., 0., .34 * smoothstep(1., .2, d));
    return;
  }
  vec3 n = normalize(vnor);
  if (!gl_FrontFacing) n = -n;
  if (peca == 1) {
    vec3 c = vrep.x > 0. ? olhoE : olhoD;
    float r = length(vrep.xy - c.xy);
    vec3 b = r < .032 ? vec3(.03) : r < .075 ? vec3(.22, .13, .08) : vec3(.82);
    cor = vec4(luz(b, n, .5, 60.), 1.);
    return;
  }
  if (peca == 2) {
    float fio = sin(vrep.x * 90. + sin(vrep.y * 7.) * 2.) * .5 + .5;
    cor = vec4(luz(cabelo * (.8 + .35 * fio), n, .10, 14.), 1.);
    return;
  }
  if (peca == 5) {
    float y = vuv.y;
    vec3 couro = estilo == 2 ? vec3(.62, .65, .72) : vec3(.07, .08, .11);
    if (y < .2) couro = vec3(.86, .87, .89);
    else if (y < .27) couro = vec3(.92, .27, .08);
    cor = vec4(luz(couro, n, .22, 24.), 1.);
    return;
  }
  vec3 a = texture(texA, vuv).rgb, b = texture(texB, vuv).rgb;
  int grupo = int(a.r * 255. / 20. + .5), pano = int(a.g * 255. / 25. + .5);
  float fibra = b.g, sulco = pano == 0 ? b.b : b.b * .3;
  bool treino = grupo > 0 && grupo < 9 && ((treinados >> grupo) & 1) == 1;
  n = relevo(n, b.r * .16);
  vec3 base; float brilho = .09, dureza = 18.;
  bool roupaTreino = pano == 1 || pano == 2 || pano == 6;
  if (estilo == 1 && !roupaTreino && pano != 7 && pano != 9
    && pano != 4 && pano != 5 && pano != 8) {
    vec3 carne = treino ? vec3(.86, .10, .04) : vec3(.52, .19, .16);
    if (treinados != 0 && !treino) carne = vec3(.45, .25, .23);
    carne *= .84 + .3 * fibra;
    vec3 tendao = vec3(.80, .72, .62) * (.93 + .07 * fibra);
    base = grupo == 0 ? tendao : mix(carne, tendao, smoothstep(.45, .95, sulco) * .8);
    brilho = .16; dureza = 26.;
  } else if (estilo == 2) {
    base = vec3(.11, .13, .17);
    base += sulco * vec3(.07, .10, .15);
    if (treino) base = mix(vec3(1., .23, .03), vec3(1., .62, .18), fibra * .35) *
      (1. - sulco * .5);
    /* roupa branca, com o desenho do músculo marcado em cinza azulado */
    if (roupaTreino)
      base = mix(vec3(.82, .84, .88), vec3(.36, .42, .56), sulco * 2.6);
    if (pano == 6) base = vec3(.9, .24, .06);
    if (pano == 8) base = cabelo;
    brilho = .25; dureza = 30.;
  } else {
    base = pele * (1. - sulco * .17);
    if (treino) base = mix(base, vec3(.93, .17, .05) * (.8 + .3 * fibra),
      .72 * (1. - sulco * .55));
    if (pano == 4) base = pele * vec3(.88, .66, .66);
    if (pano == 5) base = mix(pele, cabelo, .82);
    if (pano == 1) base = vec3(.06, .075, .10) + sulco * .025;
    if (pano == 2) base = vec3(.09, .11, .15) + sulco * .025;
    if (pano == 6) base = vec3(.92, .27, .08);
  }
  if (pano == 8) { base = cabelo; brilho = .06; }
  if (pano == 9) { base = vec3(.78, .79, .82); brilho = .05; }
  /* o músculo trabalhado aparece também por cima da bermuda */
  if (treino && (pano == 1 || pano == 2))
    base = mix(base, vec3(.93, .2, .05),
      (estilo == 2 ? .9 : .55) * (1. - sulco));
  vec3 c = luz(base, n, brilho, dureza);
  if (estilo == 2) {
    float borda = pow(1. - max(dot(n, normalize(olhar)), 0.), 2.2);
    c += borda * vec3(.16, .36, .75) * (roupaTreino ? .3 : .55);
    if (treino) c += base * .28;
  }
  cor = vec4(c, 1.);
}`;
