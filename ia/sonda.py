import json, urllib.request, collections
def get(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent':'passo-e-prato-research/1.0'}), timeout=120))
base='https://data.mendeley.com/public-api/datasets/7n36jtcpv3'
F={f['id']:f for f in get(base+'/folders/2')}
def path(i):
    p=[]
    while i in F: p.insert(0,F[i]['name']); i=F[i].get('parent_id')
    return '/'.join(p)
ids=[i for i in F if '.git' not in path(i)]
print(len(ids))
for i in sorted(ids,key=path):
    fs=get(f'{base}/files?folder_id={i}&version=2')
    print(path(i), len(fs), [f['filename'] for f in fs[:3]])
    if fs: ex=fs[0]
print(json.dumps(ex)[:1500])
