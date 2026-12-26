import * as es from 'esbuild';import http from 'http';import fs from 'fs';
process.chdir(import.meta.dirname);
const ctx=await es.context({absWorkingDir:import.meta.dirname,loader:{'.woff2':'dataurl'},entryPoints:['src/viewer.js'],bundle:true,write:false});
http.createServer(async(q,s)=>{const u=q.url.split('?')[0];try{
 if(u==='/viewer'){s.setHeader('content-type','text/html');const r=await ctx.rebuild();return s.end('<!doctype html><meta charset=utf8><body><script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')}
 s.setHeader('content-type','text/html');s.end(fs.readFileSync('dist/Our Museum.html'))}catch(e){s.end('<pre>'+e)}}).listen(4173);
