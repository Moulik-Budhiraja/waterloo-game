// Diagnostic only. Exercise the game entry and catalog plugin in memory; no pack/copy/promotion.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const req=require('node:module').createRequire(path.resolve('package.json'));
(async()=>{
const {catalogPlugin}=await import(pathToFileURL(path.resolve('tools/things/feature-modules/catalog.mjs')));
const {blocks}=JSON.parse(fs.readFileSync('public/assets/campus.json','utf8'));
const define={__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))};
const entryPoints={main:'src/main.ts'},worker='src/things/ambient-light-and-occlusion/worker.ts';if(fs.existsSync(worker))entryPoints['assets/things/ambient-light-and-occlusion/worker']=worker;
const result=await req('esbuild').build({plugins:[catalogPlugin()],define,preserveSymlinks:fs.lstatSync('node_modules').isSymbolicLink(),absWorkingDir:process.cwd(),entryPoints,bundle:true,external:['/assets/*'],minify:true,target:['es2022','safari16'],format:'esm',outdir:path.join(__dirname,'temp','memory'),write:false,metafile:true,logLevel:'info',legalComments:'linked',sourcemap:false});
const modules=Object.keys(result.metafile.inputs).filter(x=>x.includes('tools-and-yard-equipment'));console.log('equipment inputs',modules);assert(modules.some(x=>x.endsWith('/work.ts')));assert(modules.some(x=>x.endsWith('/custody.ts')));
})().catch(e=>{console.error(e);process.exitCode=1})
