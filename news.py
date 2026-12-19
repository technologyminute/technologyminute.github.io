import json, pathlib, urllib.request, urllib.parse, email.utils, datetime, time
from html.parser import HTMLParser
import re, hashlib
from xml.sax.saxutils import escape
from email.utils import formatdate
from xml.etree import ElementTree as ET

class TextOnly(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'):
            self.skip += 1
    def handle_endtag(self, tag):
        if tag in ('script', 'style') and self.skip:
            self.skip -= 1
    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

def excerpt(raw):
    parser = TextOnly()
    parser.feed(raw[:80000])
    text = re.sub(r'\s+', ' ', ' '.join(parser.parts)).strip()
    words = text.split()
    return ' '.join(words[:25]) + ('…' if len(words) > 25 else '')

sources = {s['domain']:s for s in json.loads(pathlib.Path('sources.json').read_text())}
health = []
path = pathlib.Path('news.json')
items = {v['url']: v for v in json.loads(path.read_text())} if path.exists() else {}
found = 0
for domain, source in sources.items():
    count = 0
    try:
        req = urllib.request.Request(source['feed'], headers={'User-Agent':'TechnologyMinute/2.0 (+https://technologyminute.github.io/)'})
        with urllib.request.urlopen(req, timeout=16) as res:
            root = ET.fromstring(res.read(6000000))
        for entry in (root.findall('.//item') or root.findall('{*}entry'))[:12]:
            link = entry.find('{*}link')
            if link is None:
                continue
            url = (link.get('href') or link.text or '').strip()
            title = (entry.findtext('{*}title') or '').strip()
            url = urllib.parse.urljoin(source['feed'], url)
            parsed = urllib.parse.urlparse(url)
            if parsed.scheme != 'https' or parsed.hostname not in (domain, 'www.'+domain) or not title:
                continue
            try:
                date = entry.findtext('pubDate')
                dt = email.utils.parsedate_to_datetime(date) if date else datetime.datetime.fromisoformat(entry.findtext('{*}updated'))
                ts = int(dt.timestamp())
            except (TypeError, ValueError, OverflowError):
                continue
            if ts > time.time()+3600:
                continue
            raw = entry.findtext('description') or entry.findtext('{*}summary') or entry.findtext('{*}content') or ''
            summary = excerpt(raw)
            parsed = parsed._replace(fragment='',query=urllib.parse.urlencode([(k,v) for k,v in urllib.parse.parse_qsl(parsed.query,keep_blank_values=True) if not k.lower().startswith('utm_') and k.lower() not in ('fbclid','gclid')]))
            url=urllib.parse.urlunparse(parsed)
            items[url] = dict(url=url, title=title[:220], source=domain, ts=ts,
                              summary=summary or items.get(url, {}).get('summary', ''),
                              article_id=hashlib.sha256(url.encode()).hexdigest()[:20])
            found += 1
            count += 1
        health.append({'domain':domain,'status':'ok' if count else 'empty','entries':count})
        print(domain, count)
    except Exception as exc:
        health.append({'domain':domain,'status':'error','entries':0})
        print(domain, str(exc))
if not found:
    raise RuntimeError('No valid feed entries')
news = sorted([x for x in items.values() if x.get('source') in sources], key=lambda v:-v['ts'])
for item in news:
    item.setdefault('article_id', hashlib.sha256(item['url'].encode()).hexdigest()[:20])
    item.setdefault('summary', '')
    item['lang'] = sources[item['source']]['lang']
    item['kind'] = sources[item['source']]['kind']
# Preserve old article IDs and monthly shards before limiting the live listing.
archive=pathlib.Path('archive');archive.mkdir(exist_ok=True)
index_path=pathlib.Path('archive-index.json')
archive_index=json.loads(index_path.read_text()) if index_path.exists() else {}
months={}
for item in news:
    key=datetime.datetime.fromtimestamp(item['ts'],datetime.timezone.utc).strftime('%Y-%m')
    months.setdefault(key,[]).append(item)
    archive_index[item['article_id']]=key
for key, rows in months.items():
    shard=archive/(key+'.json')
    stored={x['article_id']:x for x in json.loads(shard.read_text())} if shard.exists() else {}
    stored.update({x['article_id']:x for x in rows})
    shard.write_text(json.dumps(sorted(stored.values(),key=lambda v:-v['ts']),ensure_ascii=False,indent=2))
index_path.write_text(json.dumps(archive_index,ensure_ascii=False,sort_keys=True))
out=[];seen=set();counts={}
for item in news:
    normalized=re.sub(r'[^\w]+',' ',item['title'].casefold()).strip()
    key=(item['lang'],normalized)
    if key in seen or counts.get(item['source'],0)>=50:continue
    seen.add(key);counts[item['source']]=counts.get(item['source'],0)+1;out.append(item)
path.write_text(json.dumps(out,ensure_ascii=False,indent=2))



pathlib.Path('news-status.json').write_text(json.dumps({'updated_at':int(time.time()),'sources':health},ensure_ascii=False,indent=2))
base='https://technologyminute.github.io/'
entries=[]
for item in sorted(out,key=lambda v:-v['ts'])[:40]:
    entries.append('<item><title>'+escape(item['title'])+'</title><link>'+base+'article.html?id='+item['article_id']+'</link><guid>'+base+'article.html?id='+item['article_id']+'</guid><pubDate>'+formatdate(item['ts'],usegmt=True)+'</pubDate><description>'+escape(item['source']+' — '+item.get('summary',''))+'</description></item>')
pathlib.Path('feed.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Technology Minute</title><link>'+base+'</link><description>Technology news feed</description>'+''.join(entries)+'</channel></rss>')

