import unittest
from manage_ads import edit
class Ads(unittest.TestCase):
 def setUp(self):
  self.v={"OPERATION":"upsert","AD_ID":"test-ad","TITLE":"Test","SPONSOR":"Test advertiser","DESCRIPTION":"Test only","DESTINATION":"https://example.com","IMAGE":"","PLACEMENT":"home","START_DATE":"2026-12-19","END_DATE":"2026-12-20"}
 def test_crud(self):
  a=edit([],self.v);self.assertTrue(a[0]["enabled"]);self.assertEqual(a[0]["placement"],"home")
  a=edit(a,{"OPERATION":"pause","AD_ID":"test-ad"});self.assertFalse(a[0]["enabled"])
  a=edit(a,{"OPERATION":"resume","AD_ID":"test-ad"});self.assertTrue(a[0]["enabled"])
  self.assertEqual(edit(a,{"OPERATION":"delete","AD_ID":"test-ad"}),[])
 def test_reject(self):
  for patch in [{"DESTINATION":"javascript:alert(1)"},{"DESTINATION":"https://user:password@example.com"},{"PLACEMENT":"admin"},{"IMAGE":"../secret.png"},{"AD_ID":"../bad"},{"END_DATE":"2026-12-01"}]:
   with self.assertRaises(ValueError):edit([],self.v|patch)
if __name__=="__main__":unittest.main()
