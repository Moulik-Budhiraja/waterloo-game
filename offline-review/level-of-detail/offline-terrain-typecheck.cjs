const path = require('node:path')
const ts = require(require.resolve('typescript', {paths:[process.cwd()]}))
const base = process.cwd()
const target = path.join(process.env.A,'source-asBf5h')
const files = new Set(['src/things/world-streaming/ground.ts','src/things/ground-surfaces/atlas.ts','src/things/ground-surfaces/index.ts'])
const config = ts.readConfigFile('tsconfig.json',ts.sys.readFile)
if(config.error)throw Error(config.error.messageText)
const parsed=ts.parseJsonConfigFileContent(config.config,ts.sys,base)
const host=ts.createCompilerHost(parsed.options)
const get=host.getSourceFile.bind(host),seen=new Set()
host.getSourceFile=(filename,lang,...args)=>{
 const rel=path.relative(base,filename)
 if(!files.has(rel))return get(filename,lang,...args)
 seen.add(rel)
 return ts.createSourceFile(filename,ts.sys.readFile(rel.endsWith('/world-streaming/ground.ts') ? path.join(process.env.L,'offline-terrain-ground.ts') : path.join(target,rel)),lang,true)
}
const program=ts.createProgram(parsed.fileNames,parsed.options,host)
const errors=[...parsed.errors,...ts.getPreEmitDiagnostics(program)]
if(seen.size!==files.size)throw Error('Missing a replacement file')
console.log('Terrain-only TypeScript overlay:',[...seen],errors.length,'diagnostics')
if(errors.length){
 console.log(ts.formatDiagnostics(errors,host))
 process.exitCode=1
}
