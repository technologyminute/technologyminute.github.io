import datetime,email.utils,json,os,pathlib,runpy,tempfile,unittest
from unittest.mock import patch
SCRIPT=pathlib.Path(__file__).resolve().parents[1]/'news.py'
class News(unittest.TestCase):
 def test_duplicate_archive(self):
  cwd=os.getcwd()
  with tempfile.TemporaryDirectory() as d:
   os.chdir(d)
   try:
    pathlib.Path('sources.json').write_text(json.dumps([dict(domain='example.com',feed='https://example.com/feed',lang='en',kind='media')]))
    now=email.utils.format_datetime(datetime.datetime.now(datetime.timezone.utc),usegmt=True)
    rss=f'<rss><channel><item><title>Same title</title><link>https://example.com/alpha?utm_source=x</link><pubDate>{now}</pubDate><description>A summary</description></item><item><title>Same title!</title><link>https://example.com/beta</link><pubDate>{now}</pubDate><description>Another summary</description></item></channel></rss>'.encode()
    class Response:
     def __enter__(self):return self
     def __exit__(self,*a):pass
     def read(self,*a):return rss
    with patch('urllib.request.urlopen',return_value=Response()):runpy.run_path(str(SCRIPT))
    data=json.loads(pathlib.Path('news.json').read_text());self.assertEqual(len(data),1);self.assertNotIn('utm_source',data[0]['url'])
    index=json.loads(pathlib.Path('archive-index.json').read_text());self.assertEqual(len(index),2);self.assertEqual(len(list(pathlib.Path('archive').glob('*.json'))),1)
   finally:os.chdir(cwd)
