import json, pathlib, urllib.request, urllib.parse, email.utils, datetime, time
from xml.etree import ElementTree as ET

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
            items[url] = dict(url=url, title=title[:220], source=domain, ts=ts)
            found += 1
        print(domain, found)
    except Exception as exc:
        print(domain, str(exc))
if not found:
    raise RuntimeError('No valid feed entries')
news = sorted(items.values(), key=lambda v:-v['ts'])
out = [v for d in sources for v in [x for x in news if x['source']==d][:10]]
path.write_text(json.dumps(sorted(out,key=lambda v:-v['ts']), ensure_ascii=False, indent=2))
