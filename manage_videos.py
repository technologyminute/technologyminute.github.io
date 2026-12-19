import json, os, re
from pathlib import Path
p=Path('videos.json')
videos=json.loads(p.read_text())
op=os.environ['OPERATION']
m=re.fullmatch(r'https://(?:(?:www|m)\.)?facebook\.com/reel/(\d+)/?(?:\?[^\s]*)?',os.environ['REEL'].strip())
if not m:
    raise SystemExit('Please use a Facebook Reel URL')
url=f'https://facebook.com/reel/{m[1]}/'
if op=='delete':
    if not any(v['url']==url for v in videos):
        raise SystemExit('Video not found')
    videos=[v for v in videos if v['url']!=url]
elif op=='upsert':
    ar=os.environ['TITLE_AR'].strip()
    en=os.environ['TITLE_EN'].strip()
    category=os.environ['CATEGORY']
    if not ar or not en or len(ar)>160 or len(en)>160 or category not in ('phone','apps','photo','security'):
        raise SystemExit('Valid Arabic and English titles and category required')
    v=dict(url=url,ar=ar,en=en,category=category)
    for field,ext in [('mp4',r'mp4'),('poster',r'png|jpe?g|webp')]:
        val=os.getenv(field.upper(),'').strip()
        if val:
            if not re.fullmatch(r'media/[A-Za-z0-9][A-Za-z0-9_./-]*\.(?:'+ext+r')',val,re.I) or '..' in val.split('/') or not Path(val).is_file():
                raise SystemExit('Upload valid media file before assigning it')
            v[field]=val
    index=next((i for i,old in enumerate(videos) if old['url']==url),None)
    if index is None:
        videos.insert(0,v)
    else:
        videos[index]={**videos[index],**v}
else:
    raise SystemExit('Invalid operation')
p.write_text(json.dumps(videos,ensure_ascii=False,indent=2)+'\n')

