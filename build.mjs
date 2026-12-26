import * as es from 'esbuild';import fs from 'fs';process.chdir(import.meta.dirname);
const app=(await es.build({absWorkingDir:import.meta.dirname,entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2022',charset:'utf8',legalComments:'none'})).outputFiles[0].text;
const f=(p,fam,w)=>`@font-face{font-family:"${fam}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/'+p).toString('base64')}) format("woff2")}`;
const it=f('instrument-serif/files/instrument-serif-latin-400-italic.woff2','Instrument Serif',400).replace('font-weight','font-style:italic;font-weight');
const fonts=f('instrument-serif/files/instrument-serif-latin-400-normal.woff2','Instrument Serif',400)+it+[400,500,600].map(w=>f(`instrument-sans/files/instrument-sans-latin-${w}-normal.woff2`,'Instrument Sans',w)).join('');
const esc=s=>s.replaceAll('</','<\\/');const data=JSON.stringify({photos:JSON.parse(fs.readFileSync('assets/photos.json')),avatars:JSON.parse(fs.readFileSync('assets/avatars.json'))});
let h=fs.readFileSync('src/index.html','utf8');const put=(k,v)=>{if(!h.includes(k))throw k;h=h.replace(k,()=>v)};
put('/*FONTS*/',fonts);put('/*CFG*/',esc(JSON.stringify(JSON.parse(fs.readFileSync('src/config.json','utf8')))));put('/*APP*/',app.replaceAll('</script','<\\/script'));put('/*DATA*/',esc(data));
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/Our Museum.html',h);console.log('dist/Our Museum.html',(h.length/1e6).toFixed(1)+' MB');
// public website copy: finished (no edit button) and hidden from search engines
const web=h.replace(/(<script id="cfg"[^>]*>)([\s\S]*?)(<\/script>)/,(_,a,c,b)=>a+JSON.stringify({...JSON.parse(c),sealed:true}).replace(/</g,'\\u003c')+b).replace('<title>',()=>'<meta name="robots" content="noindex,nofollow"><title>');
fs.mkdirSync('site',{recursive:true});fs.writeFileSync('site/index.html',web);fs.writeFileSync('site/.nojekyll','');console.log('site/index.html');
