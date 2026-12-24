// Uso: const {abrir,rodar}=require('./lib.cjs')
const {chromium}=require('playwright');
const BASE={sexo:'m',idade:'35',peso:'80',altura:'175',obj:'musculo',nivel:'int',dias:[1,3,5],hora:'18:30',local:'casa'};
let b;
// abrir({prof, docs, agora:'2026-12-23T10:00', aba, largura}) -> page (perfil BASE por padrão; prof:null = pessoa nova)
async function abrir({prof={},docs={},agora='2026-12-23T10:00',aba='exercicio',largura=390,claude=null,http=true,boasVindas=false}={}){b??=await chromium.launch();
const c=await b.newContext({viewport:{width:largura,height:844},timezoneId:'America/Sao_Paulo',locale:'pt-BR',acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(4000);p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));
await p.clock.install({time:new Date(agora+':00-03:00')});
await p.addInitScript(x=>{if(localStorage.getItem('passo-prato-v1')===null&&!sessionStorage.i){sessionStorage.i=1;localStorage.setItem('passo-prato-v1',JSON.stringify(x))}},{prof:prof&&{...BASE,...prof},docs});if(claude)await p.addInitScript(claude);
// a tela de boas-vindas só abre nos testes que pedem
if(!boasVindas)await p.addInitScript(()=>localStorage.setItem('passo-prato-bv','1'));
// file:// perde o localStorage ao recarregar em alguns casos; http:true serve o app como um site
// serve qualquer arquivo de public/ (inclusive app/*.js); sw.js fica de fora para não registrar o service worker
const PUB=require('path').resolve(__dirname,'../../public');
const MIME={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',svg:'image/svg+xml',json:'application/json',webmanifest:'application/manifest+json'};
if(http)await c.route('http://localhost:8199/**',r=>{const u=r.request().url().split('#')[0].split('?')[0];const rel=u.replace('http://localhost:8199/','')||'index.html';const f=require('path').resolve(PUB,rel.endsWith('/')?rel+'index.html':rel);const ok=f.startsWith(PUB+require('path').sep)&&rel!=='sw.js'&&require('fs').existsSync(f)&&require('fs').statSync(f).isFile();return ok?r.fulfill({path:f,contentType:MIME[f.split('.').pop()]||'application/octet-stream'}):r.fulfill({status:404,body:''})});
await p.goto(http?'http://localhost:8199/#'+aba:require('url').pathToFileURL(__dirname+'/../../public/index.html')+'#'+aba);await p.waitForTimeout(250);p.ir=async a=>{await p.click(`nav a[href="#${a}"]`);await p.waitForFunction(x=>!document.getElementById(x).hidden,a)};p.dados=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('passo-prato-v1')));return p}
// rodar({'nome do teste':async()=>{...assert...}})
async function rodar(T){let ok=0,f=[];for(const[n,fn]of Object.entries(T)){try{await fn();ok++;process.env.VER&&console.log("ok",n)}catch(e){f.push(n+' => '+String(e.message).split('\n').slice(0,4).join(' | '))}}console.log(`${ok}/${ok+f.length} passaram`);f.forEach(x=>console.log('FALHOU',x));if(f.length)process.exitCode=1;await b?.close()}
module.exports={abrir,rodar,BASE};
