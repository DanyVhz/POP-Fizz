// Build a standalone public folder only when its final HTTPS address is known.
const fs=require('node:fs');
const path=require('node:path');
process.chdir(__dirname);
const address=new URL(process.argv[2]);
if(address.protocol!=='https:'||address.search||address.hash||address.username||address.password||!address.pathname.endsWith('/'))throw Error('Provide an HTTPS directory URL ending in /');
const base=address.href,card=new URL('social.jpg',base).href;
const out=path.join(__dirname,'dist');
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync('index.html','utf8')
 .replaceAll('content="social.jpg"','content="'+card+'"')
 .replace('</head>','<link rel="canonical" href="'+base+'">\n<meta property="og:url" content="'+base+'">\n</head>')
 .replace('"@type":"WebSite"', '"@type":"WebSite","url":'+JSON.stringify(base));
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.js')||['style.css','social.jpg','vendor','assets'].includes(f))){
 fs.cpSync(file,path.join(out,file),{recursive:true});
}
fs.writeFileSync(path.join(out,'index.html'),html);
fs.writeFileSync(path.join(out,'sitemap.xml'),'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+base.replaceAll('&','&amp;')+'</loc></url></urlset>');
if(address.pathname==='/')fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n');
else fs.rmSync(path.join(out,'robots.txt'),{force:true});
