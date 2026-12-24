/* Boneco 3D: carrega os arquivos e desenha numa tela escondida. */
B3D.Visor = class {
  constructor() {
    this.tela = document.createElement('canvas');
    const gl = this.tela.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error('sem WebGL2');
    this.gl = gl;
    this.prog = this.programa();
    this.mats = new Float32Array(55 * 16);
    this.corpos = {};
  }

  programa() {
    const gl = this.gl;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [
      [gl.VERTEX_SHADER, B3D.VERTICE],
      [gl.FRAGMENT_SHADER, B3D.PIXEL],
    ]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    return prog;
  }

  atributo(nome, dados, n, tipo, norm = false, uso) {
    const gl = this.gl;
    const loc = gl.getAttribLocation(this.prog, nome);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (dados) gl.bufferData(gl.ARRAY_BUFFER, dados, uso || gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, tipo, norm, 0, 0);
    return buf;
  }

  normais(pos, idx) {
    const { V } = B3D;
    const chave = [],
      soma = new Map(),
      n = new Float32Array(pos.length);
    const p = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
    for (let i = 0; i < pos.length / 3; i++) chave.push(p(i).join());
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
      const f = V.cruz(V.sub(p(b), p(a)), V.sub(p(c), p(a)));
      for (const i of [a, b, c]) soma.set(chave[i], V.soma(soma.get(chave[i]) || [0, 0, 0], f));
    }
    chave.forEach((k, i) => n.set(V.uni(soma.get(k) || [0, 1, 0]), 3 * i));
    return n;
  }

  async textura(url, filtro) {
    const gl = this.gl;
    const img = new Image();
    img.src = url;
    await img.decode();
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    return t;
  }

  /* sexo: 'm' ou 'f' */
  async carregar(sexo) {
    const gl = this.gl;
    const pasta = 'boneco3d/dados/' + sexo;
    const baixar = async ext => {
      const r = await fetch(pasta + ext);
      if (!r.ok) throw new Error('faltou ' + pasta + ext);
      return ext == '.json' ? r.json() : r.arrayBuffer();
    };
    const [info, bin] = await Promise.all([baixar('.json'), baixar('.bin')]);
    const parte = (nome, Tipo) => {
      const [ini, tam] = info.mapa[nome];
      return new Tipo(bin, ini, tam / Tipo.BYTES_PER_ELEMENT);
    };
    const pos = parte('pos', Float32Array),
      idx = parte('idx', Uint16Array);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    this.atributo('pos', pos, 3, gl.FLOAT);
    this.atributo('nor', this.normais(pos, idx), 3, gl.FLOAT);
    this.atributo('uv', parte('uv', Float32Array), 2, gl.FLOAT);
    this.atributo('peca', parte('peca', Uint8Array), 1, gl.UNSIGNED_BYTE);
    this.atributo('osso', parte('osso', Uint8Array), 4, gl.UNSIGNED_BYTE);
    this.atributo('peso', parte('peso', Uint8Array), 4, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const [cores, relevo] = await Promise.all([
      this.textura(pasta + '-cores.png', gl.NEAREST),
      this.textura(pasta + '-relevo.png', gl.LINEAR),
    ]);
    this.corpos[sexo] = {
      vao,
      n: idx.length,
      olhos: info.olhos,
      cores,
      relevo,
      esqueleto: new B3D.Esqueleto(info.ossos),
    };
    this.soltos = this.soltos || this.criarSoltos();
  }

  /* sombra e aparelhos: presos às duas últimas matrizes */
  criarSoltos() {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const bufs = {
      pos: this.atributo('pos', null, 3, gl.FLOAT),
      nor: this.atributo('nor', null, 3, gl.FLOAT),
      uv: this.atributo('uv', null, 2, gl.FLOAT),
    };
    return { vao, bufs };
  }

  soltosDesenhar(pos, nor, uv, peca, matriz) {
    const gl = this.gl;
    const { vao, bufs } = this.soltos;
    gl.bindVertexArray(vao);
    for (const [nome, dados] of [
      ['pos', pos],
      ['nor', nor],
      ['uv', uv],
    ]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[nome]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.DYNAMIC_DRAW);
    }
    const loc = n => gl.getAttribLocation(this.prog, n);
    gl.vertexAttrib1f(loc('peca'), peca);
    gl.vertexAttrib4f(loc('osso'), matriz, 0, 0, 0);
    gl.vertexAttrib4f(loc('peso'), 1, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3);
  }

  /* o: {sexo, art, id, w, h, giro, caixa:[x, y, larg, alt] do desenho, cores, musculos} */
  desenhar(o) {
    const gl = this.gl,
      { V, mov } = B3D,
      p = this.corpos[o.sexo],
      u = n => gl.getUniformLocation(this.prog, n);
    if (this.tela.width !== o.w || this.tela.height !== o.h)
      Object.assign(this.tela, { width: o.w, height: o.h });
    mov.posar(p.esqueleto, o.art, o.id, o.sexo == 'm');
    p.esqueleto.matrizes(this.mats);
    const meio = p.esqueleto.onde('pelvis');
    const raio = o.art.e.prop == 'mat' ? 5.5 : 3.2;
    this.mats.set([raio, 0, 0, 0, 0, 1, 0, 0, 0, 0, raio, 0, 0, 0.03, meio[2], 1], 53 * 16);
    this.mats.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], 54 * 16);
    gl.viewport(0, 0, o.w, o.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    this.camera(o, u('camera'), u('olhar'));
    gl.uniformMatrix4fv(u('ossos'), false, this.mats);
    gl.uniform3fv(u('olhoE'), p.olhos[0]);
    gl.uniform3fv(u('olhoD'), p.olhos[1]);
    for (const [nome, valor] of Object.entries(o.cores)) gl.uniform3fv(u(nome), valor);
    const letras = '-tgkpcasbn';
    gl.uniform1i(
      u('treinados'),
      [...o.musculos].reduce((s, x) => s | (1 << letras.indexOf(x)), 0),
    );
    gl.uniform1i(u('cores'), 0);
    gl.uniform1i(u('relevos'), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, p.cores);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, p.relevo);
    /* sombra no chão */
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    const q = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ];
    this.soltosDesenhar(
      q.flatMap(([x, z]) => [x, 0, z]),
      q.flatMap(() => [0, 1, 0]),
      q.flat(),
      4,
      53,
    );
    gl.depthMask(true);
    const maos = ['r', 'l'].map(s => {
      const punho = p.esqueleto.onde(`hand_${s}`),
        dedo = p.esqueleto.onde(`middle_01_${s}`);
      return V.soma(punho, V.vezes(V.sub(dedo, punho), 0.8));
    });
    const c = B3D.cenario.fazer(o.art, maos);
    if (c.pos.length) this.soltosDesenhar(c.pos, c.nor, c.cor, 6, 54);
    gl.bindVertexArray(p.vao);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }

  /* câmera sem perspectiva, com o mesmo enquadramento do desenho */
  camera(o, lugar, lugarOlhar) {
    const gl = this.gl,
      { V, mov } = B3D;
    const g = (o.giro * Math.PI) / 180,
      alto = 0.14;
    const olhar = [-Math.cos(g) * Math.cos(alto), Math.sin(alto), Math.sin(g) * Math.cos(alto)];
    const dir = [Math.sin(g), 0, Math.cos(g)],
      cima = V.cruz(olhar, dir);
    const [x, y, larg, altura] = o.caixa;
    /* quanto o desenho encolhe para caber no quadro */
    const k = Math.min(o.w / larg, o.h / altura);
    const meiaLar = (o.w / k / 2) * mov.S,
      meiaAlt = (o.h / k / 2) * mov.S;
    const lado = (x + larg / 2 - 100) * mov.S,
      sobe = (141.5 - (y + altura / 2)) * mov.S;
    const centro = V.soma(V.vezes(dir, lado), [0, sobe, 0]);
    const linha = (e, m) => [e[0] / m, e[1] / m, e[2] / m, -V.ponto(e, centro) / m];
    const l = [linha(dir, meiaLar), linha(cima, meiaAlt), linha(olhar, -60), [0, 0, 0, 1]];
    gl.uniformMatrix4fv(
      lugar,
      false,
      new Float32Array([0, 1, 2, 3].flatMap(i => l.map(r => r[i]))),
    );
    gl.uniform3fv(lugarOlhar, olhar);
  }
};
