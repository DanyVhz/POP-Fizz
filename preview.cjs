process.chdir(__dirname);
const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
const inline=file=>'data:'+({'svg':'image/svg+xml','webp':'image/webp','png':'image/png','woff2':'font/woff2'}[file.split('.').pop()])+';base64,'+fs.readFileSync(file).toString('base64');
const html=read('index.html').replace('<!-- volume modules -->','<script src="vendor/vessel.js"></script><script src="vendor/prints.js"></script>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+read(src)+'</script>').replace(/assets\/[\w.-]+/g,inline);
fs.writeFileSync('POP-Audit-Preview.html',html+'\n<!--\n'+read('vendor/three-LICENSE.txt')+read('vendor/LICENSE')+read('assets/big-shoulders-display-OFL.txt')+read('assets/space-grotesk-OFL.txt')+read('assets/anybody-OFL.txt')+read('assets/ibmplexmono-OFL.txt')+'\n-->');
