/* Boneco 3D: carrega os arquivos e desenha numa tela escondida. */
type Dados3D = Float32Array<ArrayBuffer> | Uint8Array<ArrayBuffer>;
type Lugar3D = WebGLUniformLocation | null;
type PedidoPose = Pick<PedidoQuadro, 'art' | 'id' | 'sexo'>;
/* lista de números que lê um pedaço do arquivo */
interface Pedaco3D<T> {
  new (bin: ArrayBuffer, ini: number, tam: number): T;
  BYTES_PER_ELEMENT: number;
}
B3D.Visor = class {
  declare tela: HTMLCanvasElement;
  declare gl: WebGL2RenderingContext;
  declare prog: WebGLProgram;
  declare mats: Float32Array<ArrayBuffer>;
  declare corpos: Record<string, CorpoCarregado>;
  declare soltos: SoltosCarregados;
  constructor() {
    this.tela = document.createElement('canvas');
    const gl = this.tela.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      stencil: true,
    });
    if (!gl) throw new Error('sem WebGL2');
    this.gl = gl;
    this.prog = this.programa();
    this.mats = new Float32Array(55 * 16);
    this.corpos = {};
  }

  soltar() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  programa() {
    const gl = this.gl;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [
      [gl.VERTEX_SHADER, B3D.VERTICE],
      [gl.FRAGMENT_SHADER, B3D.PIXEL],
    ] as [number, string][]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s!, fonte);
      gl.compileShader(s!);
      if (!gl.getShaderParameter(s!, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s!)!);
      gl.attachShader(prog, s!);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)!);
    gl.useProgram(prog);
    return prog;
  }

  atributo(
    nome: string,
    dados: Dados3D | null,
    n: number,
    tipo: number,
    norm = false,
    uso?: number,
  ) {
    const gl = this.gl;
    const loc = gl.getAttribLocation(this.prog, nome);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (dados) gl.bufferData(gl.ARRAY_BUFFER, dados, uso || gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, tipo, norm, 0, 0);
    return buf;
  }

  normais(pos: Float32Array, idx: Uint16Array) {
    const { V } = B3D;
    const chave: string[] = [],
      soma = new Map<string, number[]>(),
      n = new Float32Array(pos.length);
    const p = (i: number) => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
    for (let i = 0; i < pos.length / 3; i++) chave.push(p(i).join());
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
      const f = V.cruz(V.sub(p(b), p(a)), V.sub(p(c), p(a)));
      for (const i of [a, b, c]) soma.set(chave[i], V.soma(soma.get(chave[i]) || [0, 0, 0], f));
    }
    chave.forEach((k, i) => n.set(V.uni(soma.get(k) || [0, 1, 0]), 3 * i));
    return n;
  }

  async textura(url: string, filtro: number) {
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
  async carregar(sexo: string) {
    const pasta = 'boneco3d/dados/' + sexo;
    const baixar = async (ext: string) => {
      const r = await fetch(pasta + ext);
      if (!r.ok) throw new Error('faltou ' + pasta + ext);
      return ext == '.json' ? r.json() : r.arrayBuffer();
    };
    const [info, bin] = await Promise.all([baixar('.json'), baixar('.bin')]);
    await this.montar(sexo, info, bin, pasta);
  }

  /* monta a malha na memória de vídeo; as imagens saem de `pasta` */
  async montar(chave: string, info: any, bin: ArrayBuffer, pasta: string) {
    const gl = this.gl;
    const parte = <T>(nome: string, Tipo: Pedaco3D<T>) => {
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
    this.corpos[chave] = {
      vao,
      n: idx.length,
      olhos: info.olhos,
      cores,
      relevo,
      esqueleto: new B3D.Esqueleto(info.ossos),
      enfeites: B3D.enfeites.preparar(info.ossos, pos, info.olhos[0][1]),
      contato: B3D.contato.preparar(
        info.ossos.map((o: Osso3D) => o.n),
        {
          pos,
          osso: parte('osso', Uint8Array),
          peso: parte('peso', Uint8Array),
          peca: parte('peca', Uint8Array),
        },
      ),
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

  soltosDesenhar(pos: number[], nor: number[], uv: number[], peca: number, matriz: number) {
    const gl = this.gl;
    const { vao, bufs } = this.soltos;
    gl.bindVertexArray(vao);
    for (const [nome, dados] of [
      ['pos', pos],
      ['nor', nor],
      ['uv', uv],
    ] as [NomeSolto, number[]][]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[nome]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.DYNAMIC_DRAW);
    }
    const loc = (n: string) => gl.getAttribLocation(this.prog, n);
    gl.vertexAttrib1f(loc('peca'), peca);
    gl.vertexAttrib4f(loc('osso'), matriz, 0, 0, 0);
    gl.vertexAttrib4f(loc('peso'), 1, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3);
  }

  /* põe o esqueleto na pose do instante, já encostado no chão e nos aparelhos */
  posar(p: CorpoCarregado, o: PedidoPose) {
    B3D.mov.posar(p.esqueleto, o.art, o.id, o.sexo == 'm');
    return B3D.contato.ajustar(p.esqueleto, p.contato, o.art, o.id, o.sexo == 'm');
  }

  /* o: {sexo, art, id, w, h, giro, caixa:[x, y, larg, alt] do desenho, cores, musculos} */
  desenhar(o: PedidoQuadro) {
    const gl = this.gl,
      p = this.corpos[o.sexo],
      u = (n: string) => gl.getUniformLocation(this.prog, n);
    if (this.tela.width !== o.w || this.tela.height !== o.h)
      Object.assign(this.tela, { width: o.w, height: o.h });
    const pegadas = this.posar(p, o);
    p.esqueleto.matrizes(this.mats);
    if (!this.mats.every(Number.isFinite) || !o.caixa.every(Number.isFinite)) return false;
    this.mats.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], 54 * 16);
    gl.viewport(0, 0, o.w, o.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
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
    B3D.enfeites.pintar(gl, u, p.enfeites, o.usando, o.rgb);
    for (const x of B3D.enfeites.pecas(p.enfeites, o.usando, o.rgb)) {
      gl.uniform3fv(u('solta'), x.cor);
      this.soltosDesenhar(x.pos, x.nor, Array((x.pos.length / 3) * 2).fill(0), 7, x.osso);
    }
    const c = B3D.cenario.fazer(o.art, pegadas, o.colchao, o.giro);
    gl.uniform1i(u('sombra'), 0);
    if (c.pos.length) this.soltosDesenhar(c.pos, c.nor, c.cor, 6, 54);
    gl.bindVertexArray(p.vao);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
    this.sombra(p, u('sombra'));
    return true;
  }

  /* o próprio corpo achatado no chão; o estêncil impede escurecer duas vezes */
  sombra(p: CorpoCarregado, liga: Lugar3D) {
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.NOTEQUAL, 1, 255);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    gl.depthMask(false);
    gl.uniform1i(liga, 1);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true);
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.BLEND);
  }

  /* quadro justo no movimento inteiro, para o boneco aparecer maior sem pular.
     O colchonete ganha o tamanho do corpo e entra inteiro no quadro */
  justa(o: PedidoJusta, instantes: ArtDesenho[]) {
    const p = this.corpos[o.sexo],
      { V, mov } = B3D,
      { dir, cima } = this.eixos(o.giro);
    const pts = [];
    let z0 = Infinity,
      z1 = -Infinity;
    for (const art of instantes) {
      const pegadas = this.posar(p, { ...o, art });
      const corpo = B3D.contato.pele(p.esqueleto, p.contato, p.contato.g.tudo);
      for (const q of corpo) {
        z0 = Math.min(z0, q[2]);
        z1 = Math.max(z1, q[2]);
        pts.push(q);
      }
      const prop = art.e.prop == 'mat' ? undefined : art.e.prop;
      const cena = B3D.cenario.fazer({ ...art, e: { ...art.e, prop } }, pegadas);
      /* aparelho longe do corpo (roldana, poste) pode sair do quadro */
      const [de, ate] = limites(corpo);
      for (let i = 0; i < cena.pos.length; i += 3) {
        const q = cena.pos.slice(i, i + 3);
        if (q.every((v: number, j: number) => v > de[j] - 1.5 && v < ate[j] + 1.5)) pts.push(q);
      }
    }
    const colchao = [z0 - 0.8, z1 + 0.8];
    if (instantes[0].e.prop == 'mat') for (const z of colchao) pts.push([-4, 0, z], [4, -0.2, z]);
    const na = pts.map(q => [100 + V.ponto(q, dir) / mov.S, 141.5 - V.ponto(q, cima) / mov.S, 0]);
    const [[x0, y0], [x1, y1]] = limites(na);
    const [, , larg, alt] = o.caixa;
    const l = Math.max((x1 - x0) * 1.12, larg / 1.6),
      a = Math.max((y1 - y0) * 1.12, alt / 1.6);
    return { caixa: [(x0 + x1 - l) / 2, (y0 + y1 - a) / 2, l, a], colchao };
  }

  eixos(giro: number) {
    const { V } = B3D;
    const g = (giro * Math.PI) / 180,
      alto = 0.14;
    const olhar = [-Math.cos(g) * Math.cos(alto), Math.sin(alto), Math.sin(g) * Math.cos(alto)];
    const dir = [Math.sin(g), 0, Math.cos(g)];
    return { olhar, dir, cima: V.cruz(olhar, dir) };
  }

  /* câmera sem perspectiva, com o mesmo enquadramento do desenho */
  camera(o: PedidoQuadro, lugar: Lugar3D, lugarOlhar: Lugar3D) {
    const gl = this.gl,
      { V, mov } = B3D;
    const { olhar, dir, cima } = this.eixos(o.giro);
    const [x, y, larg, altura] = o.caixa;
    /* quanto o desenho encolhe para caber no quadro */
    const k = Math.min(o.w / larg, o.h / altura);
    const meiaLar = (o.w / k / 2) * mov.S,
      meiaAlt = (o.h / k / 2) * mov.S;
    const lado = (x + larg / 2 - 100) * mov.S,
      sobe = (141.5 - (y + altura / 2)) * mov.S;
    const centro = V.soma(V.vezes(dir, lado), [0, sobe, 0]);
    const linha = (e: number[], m: number) => [
      e[0] / m,
      e[1] / m,
      e[2] / m,
      -V.ponto(e, centro) / m,
    ];
    const l = [linha(dir, meiaLar), linha(cima, meiaAlt), linha(olhar, -60), [0, 0, 0, 1]];
    gl.uniformMatrix4fv(
      lugar,
      false,
      new Float32Array([0, 1, 2, 3].flatMap(i => l.map(r => r[i]))),
    );
    gl.uniform3fv(lugarOlhar, olhar);
  }
};

const limites = (pts: Ponto3D[]) =>
  [Math.min, Math.max].map(f =>
    [0, 1, 2].map(j => pts.reduce((m: number, q: number[]) => f(m, q[j]), pts[0][j])),
  );
