import re,html
def load(f):
    t=open(f,encoding='utf8').read()
    t=t[t.find('<text'):]
    return html.unescape(t)
def clean(s):
    s=re.sub(r'<ref[^>]*/>','',s); s=re.sub(r'<ref[^>]*>.*?</ref>','',s,flags=re.S)
    s=re.sub(r'\{\{efn[^{}]*(\{\{[^{}]*\}\}[^{}]*)*\}\}','',s)
    s=re.sub(r'\{\{(?:flag|flagcountry|Flagcountry|flagu)\|([^|}]*)[^}]*\}\}',r'\1',s)
    for _ in range(3): s=re.sub(r'\{\{[^{}]*\}\}','',s)
    s=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',s)
    s=re.sub(r"'''?",'',s); s=re.sub(r'<[^>]+>','',s)
    return s.strip()
def cellval(c):
    # remove attributes "style=... |"
    m=re.match(r'^\s*((?:[a-z-]+\s*=\s*(?:"[^"]*"|[^\s|]+)\s*)+)\|(?!\|)(.*)$',c,re.S)
    attrs=''
    if m: attrs=m.group(1); c=m.group(2)
    return attrs,clean(c)
def table_after(t,marker,start=0,inside=False):
    i=t.find(marker,start)
    if i<0: raise Exception('no '+marker)
    j=t.rfind('{|',0,i) if inside else t.find('{|',i)
    k=t.find('\n|}',j)
    return t[j:k]
def rows(tbl):
    out=[]
    for r in re.split(r'\n\|-[^\n]*',tbl)[1:]:
        cells=[]
        for line in r.split('\n'):
            if not line.strip(): continue
            if line[0] in '|!':
                for c in re.split(r'\|\||!!',line[1:]):
                    cells.append(cellval(c))
            elif cells:
                a,v=cells[-1]; cells[-1]=(a,v+' '+clean(line))
        out.append(cells)
    return out
def num(s):
    s=s.replace(',','').replace('%','').strip()
    m=re.match(r'^-?[\d.]+',s)
    return float(m.group(0)) if m else None
