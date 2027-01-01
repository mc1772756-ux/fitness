/* "Comi fora": um toque anota a refeição por alto, sem pedir detalhes */
(() => {
  /* gramas de um prato comum de restaurante; a conta usa a TACO, como em "Comer fora" */
  const COM_CARNE = { arroz: 150, feijao: 100, contra: 120, batata: 60, alface: 30, tomate: 50 };
  const SEM_CARNE = { arroz: 180, feijao: 180, batata: 100, alface: 30, tomate: 50, azeite: 10 };

  /* a refeição da hora, para o app não continuar pedindo o almoço */
  const daHora = (h: number) => (h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3);

  function anotar() {
    if (!ready()) return;
    const prato = window.Fora.pode(pf(), 'carne') ? COM_CARNE : SEM_CARNE;
    addMeal(MENU[daHora(new Date().getHours())][0], [
      { n: 'Restaurante (estimativa por alto)', ...window.Fora.valores(prato), q: 1 },
    ]);
  }

  const botao = document.getElementById('comiFora');
  if (botao) botao.onclick = anotar;
  window.ComiFora = { anotar, daHora };
})();
