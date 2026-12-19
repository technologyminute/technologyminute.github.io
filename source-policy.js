// Keep this list in sync with sources.json, the GitHub-managed source catalog.
window.newsDomains=['aitnews.com','tech-wd.com','techcrunch.com','theverge.com','openai.com','blog.google','arstechnica.com','devblogs.microsoft.com'];
window.safeNewsUrl=function(url){
 try{let u=new URL(url);return u.protocol==='https:'&&window.newsDomains.includes(u.hostname.replace(/^www\./,''))&&!u.username&&!u.password}catch{return false}
};
