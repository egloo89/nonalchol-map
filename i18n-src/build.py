import json, re, sys, importlib, os
sys.path.insert(0, os.path.dirname(__file__))
from keys import KEYS
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','l10n')
os.makedirs(OUT, exist_ok=True)
def tags(s): return sorted(re.findall(r'<[^>]+>', s))
def ph(s): return sorted(set(re.findall(r'\{#?(\d)\}', s)))
ok=True
for code in sys.argv[1:]:
    mod=importlib.import_module('l_'+code.replace('-','_'))
    T=mod.T
    if len(T)!=len(KEYS):
        print(code,'COUNT',len(T),'vs',len(KEYS)); ok=False; continue
    d={}
    for i,(k,v) in enumerate(zip(KEYS,T)):
        if tags(k)!=tags(v): print(code,i,'TAGS',k[:50],'|',v[:60]); ok=False
        if ph(k)!=ph(v): print(code,i,'PH',k[:50],'|',v[:60]); ok=False
        if re.search('[가-힣]',v): print(code,i,'HANGUL',v[:60]); ok=False
        d[k]=v
    json.dump(d,open(f'{OUT}/{code}.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
    print(code,'written',len(d))
print('OK' if ok else 'ISSUES')
