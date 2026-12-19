"""Manage the public creative catalog. Only run via a write-authorized GitHub workflow."""
import os, json, re, datetime, pathlib
from urllib.parse import urlparse

PATH = pathlib.Path("ads.json")
def valid_url(s):
    u=urlparse(s)
    return u.scheme=="https" and bool(u.hostname) and not u.username and not u.password and not any(c.isspace() for c in s)
def date(s):
    if not s:return ""
    return datetime.date.fromisoformat(s).isoformat()
def edit(ads, inputs):
    op=inputs.get("OPERATION","")
    aid=inputs.get("AD_ID","").strip()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,49}",aid): raise ValueError("Use a lowercase ID, e.g. sponsor-01")
    old=next((a for a in ads if a["id"]==aid),None)
    if op=="delete":
        return [a for a in ads if a["id"]!=aid]
    if op in ("pause","resume"):
        if not old:raise ValueError("Ad not found")
        old["enabled"]=op=="resume"
        return ads
    if op not in ("upsert","validate"):raise ValueError("Unknown operation")
    title=inputs.get("TITLE","").strip()
    sponsor=inputs.get("SPONSOR","").strip()
    desc=inputs.get("DESCRIPTION","").strip()
    destination=inputs.get("DESTINATION","").strip()
    image=inputs.get("IMAGE","").strip()
    placement=inputs.get("PLACEMENT","home")
    starts=date(inputs.get("START_DATE","").strip())
    ends=date(inputs.get("END_DATE","").strip())
    if not (1<=len(title)<=100 and 1<=len(sponsor)<=70 and len(desc)<=220):raise ValueError("Invalid title, sponsor or description length")
    if len(destination)>1000 or not valid_url(destination):raise ValueError("HTTPS destination required")
    if image and (not re.fullmatch(r"ads-assets/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:png|jpg|jpeg|webp)",image,re.I) or not pathlib.Path(image).is_file()):raise ValueError("Upload image to ads-assets/ first (PNG, JPEG, WebP)")
    if placement not in ("home","news","videos","article"):raise ValueError("Invalid placement")
    if starts and ends and starts>ends:raise ValueError("End date precedes start date")
    if len(ads)>=100 and not old:raise ValueError("Maximum 100 creatives")
    ad=dict(id=aid,title=title,sponsor=sponsor,description=desc,url=destination,image=image,placement=placement,start=starts,end=ends,enabled=True)
    return [a for a in ads if a["id"]!=aid]+[ad]
if __name__=="__main__":
    ads=json.loads(PATH.read_text(encoding="utf-8"))
    updated=edit(ads,os.environ)
    if os.environ.get("OPERATION")=="validate":
        print("Validation passed: no changes saved")
    else:
        PATH.write_text(json.dumps(updated,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        print("Catalog updated; entries:",len(updated))
