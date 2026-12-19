window.loadContent=async function(path){
 const allowed=['videos.json','news.json','editorial.json','sources.json','news-status.json'];
 if(!allowed.includes(path))throw Error('Invalid catalog path');
 for(const base of ['https://raw.githubusercontent.com/technologyminute/technologyminute.github.io/main/','./']){
  try{const r=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(6000)});if(r.ok)return await r.json()}catch{}
 }
 throw Error('Catalog unavailable');
};

