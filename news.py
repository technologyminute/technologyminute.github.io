import json, pathlib, urllib.request, urllib.parse, email.utils, datetime, time
from html.parser import HTMLParser
import re, hashlib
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

sources = {'aitnews.com':'feed/', 'tech-wd.com':'wd/feed/', 'techcrunch.com':'feed/', 'theverge.com':'rss/index.xml'}
path = pathlib.Path('news.json')
items = {v['url']: v for v in json.loads(path.read_text())} if path.exists() else {}
found = 0
for domain, feed in sources.items():
    try:
        req = urllib.request.Request('https://' + domain + '/' + feed, headers={'User-Agent':'TechnologyMinute/2.0 (+https://technologyminute.github.io/)'})
        with urllib.request.urlopen(req, timeout=16) as res:
            root = ET.fromstring(res.read(6000000))
        for entry in (root.findall('.//item') or root.findall('{*}entry'))[:12]:
            link = entry.find('{*}link')
            if link is None:
                continue
            url = (link.get('href') or link.text or '').strip()
            title = (entry.findtext('{*}title') or '').strip()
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
            items[url] = dict(url=url, title=title[:220], source=domain, ts=ts,
                              summary=summary or items.get(url, {}).get('summary', ''),
                              article_id=hashlib.sha256(url.encode()).hexdigest()[:20])
            found += 1
        print(domain, found)
    except Exception as exc:
        print(domain, str(exc))
if not found:
    raise RuntimeError('No valid feed entries')
news = sorted(items.values(), key=lambda v:-v['ts'])
out = [v for d in sources for v in [x for x in news if x['source']==d][:50]]
for item in out:
    item.setdefault('article_id', hashlib.sha256(item['url'].encode()).hexdigest()[:20])
    item.setdefault('summary', '')
path.write_text(json.dumps(sorted(out,key=lambda v:-v['ts']), ensure_ascii=False, indent=2))

