// Os bonecos 3D da entrada: um corpo por perfil, na malha do boneco do app. Trocar um boneco:
// só o arquivo boneco3d/dados/perfil-<sexo>-<perfil>.json (tools/corpos-separar.mjs).
(() => {
  interface Cena {
    tela: HTMLCanvasElement;
    chave: string;
    o: PedidoPalco;
  }
  interface Motor {
    corpo: (perfil: PerfilEntrada, sexo: string) => Promise<string>;
    pintar: (c: Cena, t: number) => void;
    soltar: () => void;
  }
  const CAIXA = [42, -4, 116, 149];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const bytes = (b64: string) => Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
  const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  let motor: Promise<Motor> | null = null;
  let cenas: Cena[] = [];
  let quadro = 0,
    ultimo = 0,
    custo = 0,
    vez = 0;

  const script = (src: string) =>
    new Promise((ok, falhou) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = falhou;
      document.head.append(s);
    });
  const baixar = async (nome: string) => {
    const r = await fetch('boneco3d/dados/' + nome);
    if (!r.ok) throw new Error('faltou ' + nome);
    return r;
  };

  /* camiseta pintada no corpo, e músculo menos marcado em quem está começando */
  function sombreador() {
    const antes = [B3D.VERTICE, B3D.PIXEL];
    const troca = (texto: string, de: string, para: string) => {
      if (!texto.includes(de)) throw new Error('trecho do desenho não achado: ' + de);
      return texto.replace(de, para);
    };
    B3D.VERTICE = troca(
      B3D.VERTICE,
      'out vec2 vuv;',
      'in float veste; out float vveste; out vec2 vuv;',
    );
    B3D.VERTICE = troca(B3D.VERTICE, 'vuv = uv;', 'vuv = uv; vveste = veste;');
    let p = B3D.PIXEL;
    p = troca(
      p,
      'uniform vec4 e_cabeca',
      'uniform vec3 camisa, marca; in float vveste;\nuniform vec4 e_cabeca',
    );
    p = troca(
      p,
      'n = relevo(n, b.r * .16);',
      `bool vest = vveste > 0. && pano != 4 && pano != 5;
  sulco *= marca.x;
  n = relevo(n, b.r * .16 * (vest ? marca.y : marca.x));`,
    );
    p = troca(
      p,
      'if (pano != 4 && enfeiteCabeca())',
      'if (vest) { base = camisa; brilho = .04; }\n  if (pano != 4 && enfeiteCabeca())',
    );
    B3D.PIXEL = p;
    return () => {
      [B3D.VERTICE, B3D.PIXEL] = antes;
    };
  }

  async function abrir(): Promise<Motor> {
    await window.Boneco3D!.codigo();
    if (!window.EntradaMovimentos) await script('entrada/movimentos.js');
    const Visor = class extends B3D.Visor {
      declare imagens: Map<string, Promise<WebGLTexture>>;
      programa() {
        const volta = sombreador();
        try {
          return super.programa();
        } finally {
          volta();
        }
      }
      textura(url: string, filtro: number) {
        this.imagens ||= new Map();
        let t = this.imagens.get(url);
        if (!t) this.imagens.set(url, (t = super.textura(url, filtro)));
        return t;
      }
      posar(p: CorpoCarregado, o: Parameters<Visor3D['posar']>[1]) {
        const art = o.art as unknown as { e: { heroi: IdPerfil }; tempo: number };
        return window.EntradaMovimentos.postura(p.esqueleto, art.e.heroi, art.tempo, p);
      }
    };
    const visor = new Visor();
    const bases = new Map<string, Promise<[any, ArrayBuffer]>>();
    const base = (s: string) => {
      let b = bases.get(s);
      if (!b) {
        b = Promise.all([
          baixar(s + '.json').then(r => r.json()),
          baixar(s + '.bin').then(r => r.arrayBuffer()),
        ]);
        b.catch(() => bases.delete(s));
        bases.set(s, b);
      }
      return b;
    };

    /* um corpo por vez: dois juntos trocariam os dados um do outro na placa de vídeo */
    let fila: Promise<unknown> = Promise.resolve();
    async function montar(perfil: PerfilEntrada, sexo: string) {
      const s = sexo == 'm' ? 'm' : 'f',
        chave = `${s}-${perfil.id}`;
      if (chave in visor.corpos) return chave;
      const [[info, bin], c] = await Promise.all([
        base(s),
        baixar(`perfil-${chave}.json`).then(r => r.json()),
      ]);
      const pos = Float32Array.from(new Int16Array(bytes(c.pos)), x => x / 1500);
      const veste = Float32Array.from(new Int8Array(bytes(c.veste)), x => x / 127);
      const copia = bin.slice(0);
      new Float32Array(copia, info.mapa.pos[0], pos.length).set(pos);
      const meu = { ...info, ossos: c.ossos, olhos: c.olhos };
      await visor.montar(chave, meu, copia, 'boneco3d/dados/' + s);
      visor.gl.bindVertexArray(visor.corpos[chave]!.vao);
      visor.atributo('veste', veste, 1, visor.gl.FLOAT);
      return chave;
    }

    function pintar({ tela, chave, o }: Cena, t: number) {
      const r = tela.getBoundingClientRect(),
        d = Math.min(2, devicePixelRatio || 1);
      const w = Math.round(r.width * d),
        h = Math.round(r.height * d);
      if (!w || !h) return;
      if (tela.width != w || tela.height != h) Object.assign(tela, { width: w, height: h });
      const p = o.perfil,
        e = { heroi: p.id, w: p.id == 'musculo' ? 1 : 0, terra: p.id == 'forca' };
      const ok = visor.desenhar({
        sexo: chave,
        art: { e, tempo: t } as unknown as ArtDesenho,
        id: 'entrada',
        w,
        h,
        giro: o.giro(),
        /* a barra pede mais espaço em cima */
        caixa: o.caixa || CAIXA,
        musculos: '',
        usando: {},
        rgb,
        cores: {
          pele: rgb(p.pele),
          cabelo: rgb(p.cabelo),
          roupa: rgb('#151a24'),
          faixa: rgb('#ee4418'),
          tenis: rgb('#171b24'),
          camisa: rgb(p.camisa),
          marca: [p.marca, p.peca == 'sem' ? p.marca : p.marca * 0.4, 0],
        },
      });
      if (!ok) return;
      const c = tela.getContext('2d')!;
      c.clearRect(0, 0, w, h);
      c.drawImage(visor.tela, 0, 0, w, h);
    }

    return {
      corpo: (perfil, sexo) => {
        const n = fila.catch(() => {}).then(() => montar(perfil, sexo));
        fila = n;
        return n;
      },
      pintar,
      soltar: () => visor.soltar(),
    };
  }

  function laco(m: Motor) {
    const volta = (t: number) => {
      quadro = requestAnimationFrame(volta);
      /* 60 quadros por segundo; aparelho que demora para desenhar fica em 30 */
      if (document.hidden || t - ultimo < (custo > 11 ? 32 : 14)) return;
      ultimo = t;
      cenas = cenas.filter(c => c.tela.isConnected);
      if (!cenas.length) return parar();
      const antes = performance.now();
      for (const c of cenas) m.pintar(c, quieto.matches ? (c.o.t ?? 1500) : t);
      custo = custo * 0.9 + (performance.now() - antes) * 0.1;
    };
    if (!quadro) quadro = requestAnimationFrame(volta);
  }

  function parar() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    cenas = [];
    vez++;
  }

  async function mostrar(tela: HTMLCanvasElement, o: PedidoPalco) {
    const minha = vez;
    /* 3D desligado nos Ajustes (ou aparelho fraco): o desenho simples */
    if (window.Boneco3D && !window.Boneco3D.ligado()) return false;
    try {
      const m = await (motor ||= abrir());
      const chave = await m.corpo(o.perfil, o.sexo);
      if (minha != vez || !tela.isConnected) return true;
      const cena = { tela, chave, o };
      m.pintar(cena, o.t ?? 1500);
      cenas = cenas.filter(c => c.tela != tela);
      if (o.vivo) {
        cenas.push(cena);
        laco(m);
      }
      return true;
    } catch (e) {
      Erros.anotar('entrada/palco.mostrar', e);
      motor = null;
      return false;
    }
  }

  /* devolve a memória de vídeo ao fechar a entrada */
  function soltar() {
    parar();
    const m = motor;
    motor = null;
    m?.then(x => x.soltar()).catch(() => {});
  }

  window.EntradaPalco = { mostrar, parar, soltar };
})();
