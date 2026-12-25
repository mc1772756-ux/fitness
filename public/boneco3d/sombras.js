/* Boneco 3D: programas da placa de vídeo (estilo Atleta). */
B3D.VERTICE = `#version 300 es
in vec3 pos; in vec3 nor; in vec2 uv; in float peca; in vec4 osso; in vec4 peso;
uniform mat4 ossos[55]; uniform mat4 camera; uniform int sombra;
out vec2 vuv; out vec3 vpos; out vec3 vrep; out vec3 vnor; out float vpeca;
void main() {
  mat4 m = ossos[int(osso.x)] * peso.x + ossos[int(osso.y)] * peso.y
    + ossos[int(osso.z)] * peso.z + ossos[int(osso.w)] * peso.w;
  vec4 p = m * vec4(pos, 1.);
  vuv = uv; vpos = p.xyz; vrep = pos; vpeca = peca; vnor = mat3(m) * nor;
  if (sombra == 1) p.xyz -= vec3(.13, 1., .17) * (p.y - .02);
  gl_Position = camera * p;
}`;

B3D.PIXEL = `#version 300 es
precision highp float; precision highp int;
in vec2 vuv; in vec3 vpos; in vec3 vrep; in vec3 vnor; in float vpeca;
uniform sampler2D cores, relevos;
uniform int treinados, sombra;
uniform vec3 pele, cabelo, roupa, faixa, tenis, olhar, olhoE, olhoD, solta;
uniform vec4 e_cabeca, e_pulso, e_meia, e_peito;
uniform vec3 trechoA[4], trechoB[4];
out vec4 cor;

/* está em volta do braço ou da perna, entre os dois pontos? */
bool volta(int i) {
  vec3 a = trechoA[i], d = trechoB[i] - a;
  float t = dot(vrep - a, d) / dot(d, d);
  return t > 0. && t < 1. && length(vrep - a - d * t) < .75;
}

/* faixa na testa ou boné, na pele da cabeça e no cabelo */
bool enfeiteCabeca() {
  if (e_cabeca.a < .5 || abs(vrep.x) > 1.1) return false;
  float h = vrep.y - olhoE.y - .05 * (vrep.z - olhoE.z);
  return e_cabeca.a > 1.5 ? h > .45 : h > .34 && h < .56;
}

/* ruído suave entre pontos de uma grade */
float ruido(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  float s = dot(i, vec3(1., 57., 113.));
  vec4 a = fract(sin(vec4(s, s + 1., s + 57., s + 58.)) * 43758.5);
  vec4 b = fract(sin(vec4(s + 113., s + 114., s + 170., s + 171.)) * 43758.5);
  vec2 x = mix(a.xz, a.yw, f.x), y = mix(b.xz, b.yw, f.x);
  return mix(mix(x.x, x.y, f.y), mix(y.x, y.y, f.y), f.z);
}

vec3 relevo(vec3 n, float h) {
  vec3 px = dFdx(vpos), py = dFdy(vpos);
  float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(py, n), r2 = cross(n, px);
  float det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (hx * r1 + hy * r2));
}

vec3 luz(vec3 base, vec3 n, float brilho, float dureza) {
  vec3 v = normalize(olhar);
  vec3 chave = normalize(v + vec3(0., .9, 0.) - cross(vec3(0., 1., 0.), v) * .8);
  float d = max(dot(n, chave), 0.);
  float meia = max(dot(n, chave) * .5 + .5, 0.);
  d = mix(d, meia * meia, .35);
  vec3 amb = mix(vec3(.24, .21, .21), vec3(.50, .53, .58), .5 + .5 * n.y);
  float esp = pow(max(dot(n, normalize(chave + v)), 0.), dureza) * brilho;
  float borda = pow(1. - max(dot(n, v), 0.), 3.);
  return base * (amb + d * vec3(.80, .77, .72)) + esp + borda * vec3(.12, .14, .19);
}

void main() {
  int peca = int(vpeca + .5);
  if (sombra == 1) {
    cor = vec4(0., 0., 0., .2);
    return;
  }
  vec3 n = normalize(vnor);
  if (!gl_FrontFacing) n = -n;
  if (peca == 6) {
    int k = int(vuv.x + .5);
    vec3 c = k == 0 ? vec3(.55, .58, .64) : k == 1 ? vec3(.12, .13, .16)
      : k == 2 ? vec3(.66, .69, .74) : vec3(.10, .30, .34);
    cor = vec4(luz(c, n, .18, 24.), 1.);
    return;
  }
  if (peca == 7) {
    cor = vec4(luz(solta, n, .25, 30.), 1.);
    return;
  }
  if (peca == 1) {
    vec3 c = vrep.x > 0. ? olhoE : olhoD;
    float r = length(vrep.xy - c.xy);
    vec3 b = r < .032 ? vec3(.03) : r < .075 ? vec3(.22, .13, .08) : vec3(.78, .76, .74);
    b *= 1. - .35 * smoothstep(.01, .08, vrep.y - c.y);
    float ponto = 1. - smoothstep(.008, .02, length(vrep.xy - c.xy - vec2(.025, .025)));
    cor = vec4(mix(luz(b, n, .3, 60.), vec3(1.), ponto), 1.);
    return;
  }
  if (peca == 2) {
    float mecha = ruido(vrep * vec3(11., 2.5, 4.));
    float fio = ruido(vrep * vec3(34., 6., 9.));
    vec3 c = cabelo * (.82 + .26 * mecha + .1 * fio);
    if (enfeiteCabeca()) c = e_cabeca.rgb;
    cor = vec4(luz(c, n, .06 + .07 * mecha, 16.), 1.);
    return;
  }
  if (peca == 5) {
    float y = vuv.y;
    vec3 couro = y < .2 ? vec3(.86, .87, .89) : y < .27 ? faixa : tenis;
    cor = vec4(luz(couro, n, .22, 24.), 1.);
    return;
  }
  vec3 a = texture(cores, vuv).rgb, b = texture(relevos, vuv).rgb;
  int grupo = int(a.r * 255. / 20. + .5), pano = int(a.g * 255. / 25. + .5);
  float sulco = pano == 0 ? b.b : b.b * .3;
  bool treino = grupo > 0 && grupo < 9 && ((treinados >> grupo) & 1) == 1;
  n = relevo(n, b.r * .16);
  float grao = fract(sin(dot(floor(vrep * 34.), vec3(12.9, 78.2, 37.7))) * 43758.5);
  float mancha = sin(vrep.x * 2.3) * sin(vrep.y * 3.1) * sin(vrep.z * 2.7);
  vec3 base = pele * (1. - sulco * .17) * (.975 + .04 * grao);
  base *= vec3(1. + .045 * mancha, 1., 1. - .025 * mancha);
  float brilho = .09;
  if (treino) base = mix(base, vec3(.93, .17, .05), .72 * (1. - sulco * .55));
  if (pano == 4) base = pele * vec3(.88, .66, .66);
  if (pano == 5) base = mix(pele, cabelo, .82);
  if (pano == 1 || pano == 2) base = roupa + sulco * .04;
  if (pano == 6) base = faixa;
  if (pano == 8) { base = cabelo; brilho = .06; }
  if (pano == 9) { base = vec3(.78, .79, .82); brilho = .05; }
  if (treino && (pano == 1 || pano == 2))
    base = mix(base, vec3(.93, .2, .05), .55 * (1. - sulco));
  if (pano != 4 && enfeiteCabeca()) base = e_cabeca.rgb;
  if (e_pulso.a > .5 && (volta(0) || volta(1))) base = e_pulso.rgb;
  if (e_meia.a > .5 && (volta(2) || volta(3))) base = e_meia.rgb;
  vec3 final = luz(base, n, brilho, 18.);
  if (pano == 0 || pano == 4 || pano == 5 || pano == 7) {
    float claro = dot(pele, vec3(.3, .6, .1));
    final *= mix(vec3(1.), vec3(.93, .875, .84), smoothstep(.5, .85, claro));
    final += base * vec3(.06, .012, -.012);
  }
  if (pano == 0 || pano == 7) {
    float vira = 1. - abs(dot(n, normalize(olhar)));
    final += vec3(.07, .012, 0.) * vira * vira;
  }
  cor = vec4(final, 1.);
}`;
