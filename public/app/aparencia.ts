/* aparência guardada no aparelho; roda antes do resto para a tela não piscar */
for (const [id, attr, chave] of [
  ['letraOn', 'data-grande', 'passo-prato-letra'],
  ['simplesOn', 'data-simples', 'passo-prato-simples'],
]) {
  const c = document.getElementById(id),
    por = (v: boolean) => {
      document.documentElement.toggleAttribute(attr, v);
      c!.checked = v;
      if (id == 'simplesOn') document.getElementById('simplesT')!.hidden = !v;
    };
  let v = false;
  try {
    v = localStorage.getItem(chave) == '1';
  } catch {}
  por(v);
  c!.addEventListener('change', () => {
    por(c!.checked);
    try {
      localStorage.setItem(chave, c!.checked ? '1' : '0');
    } catch {}
  });
}
