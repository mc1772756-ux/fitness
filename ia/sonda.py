import json, urllib.request, zipfile, collections
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent':'passo-e-prato-research/1.0','Accept':'*/*'}), timeout=600)
base='https://data.mendeley.com/public-api/datasets/7n36jtcpv3'
for u in [base+'/files?folder_id=root&version=2', base+'/folders/2']:
    try: print(u, get(u).read()[:3000])
    except Exception as e: print(u, e)
try:
    open('/tmp/d.zip','wb').write(get('https://prod-dcd-datasets-cache-zipfiles.s3.eu-west-1.amazonaws.com/7n36jtcpv3-2.zip').read())
    n=zipfile.ZipFile('/tmp/d.zip').namelist()
    print(len(n)); print(n[:80]); print(collections.Counter('/'.join(x.split('/')[:-1]) for x in n))
except Exception as e: print('zip',e)
