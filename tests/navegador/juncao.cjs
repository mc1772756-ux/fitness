// QA: interações entre funções juntadas (treino guiado + voz + música, dor, dieta, modo jogo, giro do boneco).
// Uso: node tests/navegador/juncao.cjs
const {abrir,rodar}=require('./lib.cjs'),A=require('assert');

// Mock do navegador para a voz (fala e reconhecimento), igual ao voz.cjs
const MOCK=()=>{
  window.__fala=[];window.__cancel=0;window.__abort=0;window.__recs=[];
  const synth={speaking:false,pending:false,paused:false,cancel(){window.__cancel++},speak(u){window.__fala.push(u.text)},getVoices(){return[]},pause(){},resume(){}};
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true,writable:true});
  window.SpeechSynthesisUtterance=function(t){this.text=t};
  window.SpeechRecognition=function(){window.__recs.push(this);this.start=()=>{this.started=true};this.abort=()=>{this.started=false};this.stop=()=>{this.started=false}};
  // conta quantas vezes a música do treino começou (cada tocar() cria um compressor)
  window.__musicas=0;const cc=AudioContext.prototype.createDynamicsCompressor;AudioContext.prototype.createDynamicsCompressor=function(){window.__musicas++;return cc.call(this)};
};
const ev=(p,f,...a)=>p.evaluate(f,...a);
const txt=(p,s)=>ev(p,s=>document.querySelector(s)?.textContent??'',s);
const dlgAberto=p=>ev(p,()=>document.getElementById('dlg').open);
const h2=p=>txt(p,'#play h2');
const espera=(p,ms)=>p.clock.runFor(ms);
const sem=p=>{if(p.erros.length)throw new Error('erro JS: '+p.erros.join(' | '))};
// Abre o treino guiado com dois exercícios (um de tempo, um de repetições), sem o aquecimento
const treino=p=>ev(p,()=>play(['prancha','agachamento'],'forca'));
const tempo=(p)=>ev(p,()=>!!document.getElementById('ps'));

const T={
'(a) treino guiado com música e voz: passos, pausar, trocar, sair sem erro': async()=>{
  const p=await abrir({claude:MOCK,aba:'exercicio'});try{
    await treino(p);await espera(p,200);
    A.equal(await dlgAberto(p),true,'treino não abriu');
    A.equal(await txt(p,'#rk'),'Desligar música','música deveria estar ligada');
    await p.click('#vozOn');await espera(p,100);
    A.match(await txt(p,'#vozOn'),/Desligar voz/,'voz não ligou');
    // passo 1: aquecimento; passo 2: prancha (tempo)
    A.match(await h2(p),/Marcha/i);await p.click('#nx');await espera(p,300);
    A.match(await h2(p),/prancha/i,'não foi para a prancha');
    A.ok(await tempo(p),'prancha deveria ter cronômetro');
    await p.click('#ps');await espera(p,100);
    A.equal(await txt(p,'#ps'),'Continuar');
    await p.click('#ps');await espera(p,100);
    A.equal(await txt(p,'#ps'),'Pausar');
    // trocar o exercício e voltar
    await p.click('#tr');await espera(p,100);
    A.match(await h2(p),/Trocar/);
    await p.click('#volta');await espera(p,100);
    A.match(await h2(p),/prancha/i,'voltar ao treino não reapresentou o exercício');
    // próxima etapa e sair
    await p.click('#nx');await espera(p,300);
    await p.click('#quit');await espera(p,100);
    A.equal(await dlgAberto(p),false,'sair não fechou o treino');
    sem(p)}finally{await p.context().close()}},

'(a2) pausar no tempo e avançar: a música volta a tocar ao ligar de novo no passo seguinte': async()=>{
  const p=await abrir({claude:MOCK,aba:'exercicio'});try{
    await treino(p);await espera(p,200);await p.click('#nx');await espera(p,300);
    await p.click('#ps');await espera(p,50);            // pausa a prancha
    await p.click('#nx');await espera(p,300);            // conclui e passa à próxima etapa
    A.equal(await txt(p,'#ps'),'Pausar','novo cronômetro deveria começar rodando');
    await p.click('#rk');await espera(p,50);             // desliga a música
    const antes=await ev(p,()=>window.__musicas);
    await p.click('#rk');await espera(p,100);            // liga de novo
    A.equal(await txt(p,'#rk'),'Desligar música');
    A.ok(await ev(p,()=>window.__musicas)>antes,'ligar a música no passo seguinte não tocou nada (pausa anterior vazou)');
    sem(p)}finally{await p.context().close()}},

'(b) exercício com dor 2+ vezes em todos os exercícios do dia não quebra a tela': async()=>{
  const ids=['agachamento','cadeira','parede','joelhos','flexao','remada','ponte','terra','afundo','desenvolvimento','prancha','pranchaj','ponte1','goblet','inseto','panturrilha','perdigueiro','marcha','caminhada','legpress','supino','puxada','remadabaixa','alongar'];
  const docs={};for(const d of ['2026-12-15','2026-12-18']){docs['treino-'+d]={type:'treino',date:d,at:1,kind:'forca',min:30,ids,fb:'dor',dor:ids}}
  const p=await abrir({docs,claude:MOCK,aba:'exercicio'});try{
    await p.waitForTimeout(100);
    A.match(await txt(p,'#careT'),/Tiramos do treino/,'aviso de exercícios tirados não apareceu');
    await p.click('nav a[href="#dieta"]');await p.click('nav a[href="#exercicio"]');
    A.ok(await ev(p,()=>document.getElementById('week').children.length===7),'semana não renderizou');
    sem(p)}finally{await p.context().close()}},

'(c) aba Dieta: cardápio de 7 dias sem erro; plano de 12 semanas (na aba Agenda) começa sem erro': async()=>{
  const p=await abrir({aba:'dieta'});try{
    await p.waitForTimeout(100);
    A.ok((await txt(p,'#menu')).length>50,'cardápio do dia vazio');
    A.equal(await ev(p,()=>document.getElementById('semDias').children.length),7,'semana não tem 7 dias');
    await p.click('nav a[href="#agenda"]');await p.waitForTimeout(100);
    A.match(await txt(p,'#plano'),/Começar plano de 12 semanas/);
    await p.click('#plOn');await espera(p,100);
    A.match(await txt(p,'#plano'),/Semana 1 de 12/,'plano não começou');
    sem(p)}finally{await p.context().close()}},

'(d) modo jogo ligado no Perfil: aparece no treino e a história avança sem erro': async()=>{
  const p=await abrir({aba:'perfil'});try{
    await p.locator('#jogoOn').check();await espera(p,50);
    await p.click('nav a[href="#exercicio"]');await p.locator('#jogo').waitFor();
    A.match(await txt(p,'#jogo'),/Nível 1/,'modo jogo não mostrou o nível');
    await p.click('#mark');await p.click('[data-fb="bom"]');await espera(p,50);
    A.match(await txt(p,'#jogo'),/Capítulo 1/,'história não avançou');
    sem(p)}finally{await p.context().close()}},

'(e) toque no boneco do treino guiado gira para a próxima vista': async()=>{
  const p=await abrir({claude:MOCK,aba:'exercicio'});try{
    await treino(p);await espera(p,200);
    const g=()=>ev(p,()=>document.getElementById('pf').dataset.giro??'30');
    A.equal(await g(),'30');
    await p.click('#pf');await espera(p,50);
    A.equal(await g(),'90','toque não girou o boneco');
    await p.click('#pf');await espera(p,50);
    A.equal(await g(),'180');
    sem(p)}finally{await p.context().close()}},
};
rodar(T);
