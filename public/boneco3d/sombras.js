/* Boneco 3D: programas da placa de vídeo (estilo Atleta). */
B3D.VERTICE = `#version 300 es
in vec3 pos; in vec3 nor; in vec2 uv; in float peca; in vec4 osso; in vec4 peso;
uniform mat4 ossos[55]; uniform mat4 camera;
out vec2 vuv; out vec3 vpos; out vec3 vrep; out vec3 vnor; out float vpeca;
void main() {
  mat4 m = ossos[int(osso.x)] * peso.x + ossos[int(osso.y)] * peso.y
    + ossos[int(osso.z)] * peso.z + ossos[int(osso.w)] * peso.w;
  vec4 p = m * vec4(pos, 1.);
  vuv = uv; vpos = p.xyz; vrep = pos; vpeca = peca; vnor = mat3(m) * nor;
  gl_Position = camera * p;
}`;

B3D.PIXEL = `#version 300 es
precision highp float; precision highp int;
in vec2 vuv; in vec3 vpos; in vec3 vrep; in vec3 vnor; in float vpeca;
uniform sampler2D cores, relevos;
uniform int treinados;
uniform vec3 pele, cabelo, roupa, faixa, tenis, olhar, olhoE, olhoD;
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
  vec3 chave = normalize(v + vec3(0., .9, 0.) - cross(vec3(0., 1., 0.), v) * .8);
  float d = max(dot(n, chave), 0.);
  vec3 amb = mix(vec3(.24, .21, .21), vec3(.50, .53, .58), .5 + .5 * n.y);
  float esp = pow(max(dot(n, normalize(chave + v)), 0.), dureza) * brilho;
  float borda = pow(1. - max(dot(n, v), 0.), 3.);
  return base * (amb + d * vec3(.80, .77, .72)) + esp + borda * vec3(.12, .14, .19);
}

void main() {
  int peca = int(vpeca + .5);
  if (peca == 4) {
    cor = vec4(0., 0., 0., .34 * smoothstep(1., .2, length(vuv)));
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
    vec3 couro = y < .2 ? vec3(.86, .87, .89) : y < .27 ? faixa : tenis;
    cor = vec4(luz(couro, n, .22, 24.), 1.);
    return;
  }
  vec3 a = texture(cores, vuv).rgb, b = texture(relevos, vuv).rgb;
  int grupo = int(a.r * 255. / 20. + .5), pano = int(a.g * 255. / 25. + .5);
  float sulco = pano == 0 ? b.b : b.b * .3;
  bool treino = grupo > 0 && grupo < 9 && ((treinados >> grupo) & 1) == 1;
  n = relevo(n, b.r * .16);
  vec3 base = pele * (1. - sulco * .17);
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
  cor = vec4(luz(base, n, brilho, 18.), 1.);
}`;
