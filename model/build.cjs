const fs=require('node:fs');
const {outputFiles}=require('esbuild').buildSync({entryPoints:['can.js'],bundle:true,format:'iife',globalName:'FizzModel',minify:true,write:false});
fs.writeFileSync('../vendor/vessel.js',outputFiles[0].text);
const maps=[0,1,2,3].map(i=>'data:image/png;base64,'+fs.readFileSync('maps/ink'+i+'.png').toString('base64'));
fs.writeFileSync('../vendor/prints.js','const printMaps='+JSON.stringify(maps)+';');
