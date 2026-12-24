/* Desenha o boneco na tela. */
const de64 = (s, Tipo) => {
  const bytes = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  return new Tipo(bytes.buffer);
};

function normaisDe(pos, idx) {
  const n = new Float32Array(pos.length);
  /* pontos no mesmo lugar (costuras da textura) somam juntos */
  const chave = [], soma = new Map();
  for (let i = 0; i < pos.length / 3; i++)
    chave.push(`${pos[3 * i]},${pos[3 * i + 1]},${pos[3 * i + 2]}`);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const p = (i) => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
    const f = V.cruz(V.sub(p(b), p(a)), V.sub(p(c), p(a)));
    for (const i of [a, b, c])
      soma.set(chave[i], V.soma(soma.get(chave[i]) || [0, 0, 0], f));
  }
  chave.forEach((k, i) => n.set(V.uni(soma.get(k) || [0, 1, 0]), 3 * i));
  return n;
}

class Visor {
  constructor(tela) {
    this.tela = tela;
    const gl = this.gl = tela.getContext('webgl2', { antialias: true, alpha: true,
      preserveDrawingBuffer: true });
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE_N],
      [gl.FRAGMENT_SHADER, PIXEL]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    this.prog = prog;
    this.u = (n) => gl.getUniformLocation(prog, n);
    this.mats = new Float32Array(54 * 16);
    this.pecas = {};
  }

  async carregar(nome, d) {
    const gl = this.gl;
    const pos = de64(d.pos, Float32Array);
    const idx = de64(d.idx, Uint16Array);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const atributo = (a, dados, n, tipo, norm = false) => {
      const loc = gl.getAttribLocation(this.prog, a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, tipo, norm, 0, 0);
    };
    atributo('pos', pos, 3, gl.FLOAT);
    atributo('nor', normaisDe(pos, idx), 3, gl.FLOAT);
    atributo('uv', de64(d.uv, Float32Array), 2, gl.FLOAT);
    atributo('peca', de64(d.peca, Uint8Array), 1, gl.UNSIGNED_BYTE);
    atributo('osso', de64(d.osso, Uint8Array), 4, gl.UNSIGNED_BYTE);
    atributo('peso', de64(d.peso, Uint8Array), 4, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const textura = async (b64, filtro) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
      return t;
    };
    this.pecas[nome] = { vao, n: idx.length, corpo: new Corpo(d.ossos), olhos: d.olhos,
      a: await textura(d.texA, gl.NEAREST), b: await textura(d.texB, gl.LINEAR),
      chao: this.chao() };
  }

  /* sombra no chão: um quadrado preso à matriz parada (53) */
  chao() {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    const poe = (a, dados, n) => {
      const loc = gl.getAttribLocation(this.prog, a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
    };
    poe('pos', q.flatMap(([x, z]) => [x, 0, z]), 3);
    poe('uv', q.flat(), 2);
    poe('peca', q.map(() => 4), 1);
    poe('osso', q.flatMap(() => [53, 0, 0, 0]), 4);
    poe('peso', q.flatMap(() => [1, 0, 0, 0]), 4);
    return vao;
  }

  desenhar({ sexo, exercicio, t, giro, estilo, pele, cabelo }) {
    const gl = this.gl, p = this.pecas[sexo], ex = EXERCICIOS[exercicio];
    const w = this.tela.clientWidth * Math.min(devicePixelRatio, 2) | 0;
    const h = this.tela.clientHeight * Math.min(devicePixelRatio, 2) | 0;
    if (this.tela.width !== w || this.tela.height !== h)
      Object.assign(this.tela, { width: w, height: h });
    p.corpo.comeco();
    /* 1,5 s para descer e 1,5 s para subir, como no app */
    const f = (t / 1500) % 2;
    let q = f < 1 ? f : 2 - f;
    q = Math.min(Math.max((q - .12) / .76, 0), 1);
    ex.pose(p.corpo, q * q * (3 - 2 * q));
    p.corpo.matrizes(this.mats);
    const raio = exercicio === 'flexao' ? 6.5 : 3.2;
    this.mats.set([raio, 0, 0, 0, 0, 1, 0, 0, 0, 0, raio, 0, 0, .02, 0, 1], 53 * 16);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    /* câmera sem perspectiva, um pouco de cima */
    const g = giro * Math.PI / 180, alto = exercicio === 'flexao' ? .22 : .08;
    const olhar = [Math.sin(g) * Math.cos(alto), Math.sin(alto),
      Math.cos(g) * Math.cos(alto)];
    const dir = [Math.cos(g), 0, -Math.sin(g)], cima = V.cruz(olhar, dir);
    const meiaAlt = Math.max(ex.alt / 2, (ex.largura || 9) / 2 * h / w);
    const meiaLar = meiaAlt * w / h;
    const c = ex.centro;
    const linha = (e, k) => [e[0] / k, e[1] / k, e[2] / k, -V.ponto(e, c) / k];
    const l = [linha(dir, meiaLar), linha(cima, meiaAlt), linha(olhar, -40), [0, 0, 0, 1]];
    gl.uniformMatrix4fv(this.u('camera'), false,
      new Float32Array([0, 1, 2, 3].flatMap((i) => l.map((r) => r[i]))));
    gl.uniformMatrix4fv(this.u('ossos'), false, this.mats);
    gl.uniform3fv(this.u('olhar'), olhar);
    gl.uniform3fv(this.u('olhoE'), p.olhos[0]);
    gl.uniform3fv(this.u('olhoD'), p.olhos[1]);
    gl.uniform1i(this.u('estilo'), estilo);
    const letras = '-tgkpcasbn';
    gl.uniform1i(this.u('treinados'),
      [...ex.musculos].reduce((s, x) => s | (1 << letras.indexOf(x)), 0));
    gl.uniform3fv(this.u('pele'), pele);
    gl.uniform3fv(this.u('cabelo'), cabelo);
    gl.uniform1i(this.u('texA'), 0);
    gl.uniform1i(this.u('texB'), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, p.a);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, p.b);
    gl.depthMask(false);
    gl.bindVertexArray(p.chao);
    gl.vertexAttrib3f(gl.getAttribLocation(this.prog, 'nor'), 0, 1, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);
    gl.bindVertexArray(p.vao);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }
}
