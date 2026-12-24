const { abrir } = require('./navegador/lib.cjs');
(async () => {
  const p = await abrir();
  console.log(
    await p.evaluate(async () => {
      const c = document.createElement('canvas');
      c.width = c.height = 16;
      c.getContext('2d').fillRect(0, 0, 16, 16);
      const r = { captura: typeof c.captureStream, midia: typeof navigator.mediaDevices };
      const falso = () => 'falso';
      try {
        speechSynthesis.speak = falso;
        r.falaTrocada = speechSynthesis.speak === falso;
        const s = c.captureStream(10);
        const v = document.createElement('video');
        v.muted = true;
        v.srcObject = s;
        await Promise.race([v.play(), new Promise((_, no) => setTimeout(no, 3000, 'play parado'))]);
        r.video = [v.videoWidth, v.readyState];
      } catch (e) {
        r.erro = String(e);
      }
      return r;
    }),
  );
  process.exit(0);
})();
