"""Gera public/tabela/dados.js a partir do pacote taco-br-mcp (lê o texto, não executa)."""
import re,json,sys
# Uso: npm pack taco-br-mcp@0.2.0; tar xzf ...; python3 tools/tabela.py package/dist/server.js
s=open(sys.argv[1],encoding='utf8').read().split('\n')
def bloco(nome,fim):
    a=next(i for i,l in enumerate(s) if l.startswith('var %s = {'%nome))
    b=next(i for i in range(a,len(s)) if s[i]=='};')
    t='{'+'\n'.join(s[a+1:b])+'}'
    # só texto -> JSON; nada do pacote é executado
    def sub(m):
        x=m.group(0)
        if x[0]=='"': return re.sub(r'\\x([0-9A-Fa-f]{2})',r'\\u00\1',x).replace("\\'", "'")
        if x[0]=="'": return json.dumps(re.sub(r'\\x([0-9A-Fa-f]{2})',lambda h:chr(int(h.group(1),16)),x[1:-1]))
        return '"%s":'%x[:-1].strip()
    t=re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|\b[A-Za-z_]\w*\s*:',sub,t)
    return json.loads(t)
F=bloco('foods_default',0); H=bloco('household_default',0)
med={h['taco_id']:h['measures'] for h in H['foods']}
linhas=[]
for f in F['foods']:
    k=f['nutrients'].get('energy_kcal'); p=f['nutrients'].get('protein_g')
    if not isinstance(k,(int,float)): continue
    p=p if isinstance(p,(int,float)) else 0
    ms=[];vistos=set()
    for m in med.get(f['id'],[]):
        n=m['measure'].replace(' (Guia Alimentar)','').replace(' (de servir)',' de servir')
        if n in vistos: continue
        vistos.add(n); ms.append([n,m['grams']])
    linhas.append([f['name'].strip(),round(k),round(p,1),ms])
linhas.sort(key=lambda x:x[0])
def js(v): return json.dumps(v,ensure_ascii=False).replace('"',"'") if "'" not in json.dumps(v,ensure_ascii=False) else json.dumps(v,ensure_ascii=False)
def num(v): return str(int(v)) if v==int(v) else str(v)
out=['''/* Tabela de alimentos para registrar sem foto. Gerada por tools/tabela.py; não editar à mão.
   Valores por 100 g: TACO, Tabela Brasileira de Composição de Alimentos, 4ª ed. (NEPA/UNICAMP, 2011).
   Reprodução permitida pela publicação, desde que citada a fonte.
   Medidas caseiras: IBGE, Pesquisa de Orçamentos Familiares 2008-2009, Tabela de Medidas Referidas.
   A ligação entre as duas tabelas e a digitalização vêm do projeto taco-br-mcp 0.2.0 (MIT, Ian Hudson Vieira),
   que responde por eventuais erros de correspondência.
   Cada alimento: [nome, kcal, proteína em g, [[medida, gramas], ...]]. */''','window.TABELA = [']
for n,k,p,ms in linhas:
    partes=[js(n),num(k),num(p)]
    medidas=['[%s, %s]'%(js(a),num(b)) for a,b in ms]
    um='  [%s, [%s]],'%(', '.join(partes),', '.join(medidas))
    if len(um)<=100: out.append(um); continue
    out.append('  ['); out+=['    %s,'%x for x in partes]
    if medidas: out+=['    [']+['      %s,'%x for x in medidas]+['    ],']
    else: out.append('    [],')
    out.append('  ],')
out.append('];\n')
open('public/tabela/dados.js','w',encoding='utf8').write('\n'.join(out))
print(len(linhas),sum(1 for l in linhas if l[3]))
