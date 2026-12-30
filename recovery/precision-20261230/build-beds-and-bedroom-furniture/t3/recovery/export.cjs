const fs=require('node:fs'), path=require('node:path'),cp=require('node:child_process'), assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=path.resolve(__dirname,process.argv[2]==='old'?'../source-7drby1':'qa'),git=path.join(process.env.USERPROFILE,'waterloo-game','.git'),base='2d508b46ab4987d062e5d5049b6336f553dd69ae',id='beds-and-bedroom-furniture';
const obj=path.join(__dirname,'objects'); fs.mkdirSync(obj,{recursive:true});
const env={...process.env,GIT_DIR:git,GIT_WORK_TREE:src,GIT_INDEX_FILE:path.join(__dirname,'private.index'),GIT_OBJECT_DIRECTORY:obj,GIT_ALTERNATE_OBJECT_DIRECTORIES:path.join(git,'objects'),GIT_OPTIONAL_LOCKS:'0'};
const g=(...args)=>cp.execFileSync('git',['-c','core.autocrlf=false','-c','core.fsmonitor=false',...args],{cwd:src,env});
const file=path.join(__dirname,process.argv[2]==='old'?'original.patch':'bedroom-m3.patch');
if(process.argv[2]==='old')assert(!fs.existsSync(file));
const allowed=['src','tools'].map(p=>`${p}/things/${id}`);
g('read-tree',base);g('add','--',...allowed);const diff=g('diff','--cached','--binary','--full-index','--no-ext-diff','--no-textconv',base,'--',...allowed);assert(diff.length);fs.writeFileSync(file,diff);
const sha=crypto.createHash('sha256').update(diff).digest('hex');console.log(base,file,sha);console.log(String(g('diff','--cached','--stat',base)));
g('read-tree',base);g('apply','--cached','--check','--whitespace=error-all',file);g('apply','--cached',file);g('diff','--cached','--check',base);const files=String(g('diff','--cached','--name-only',base)).trim().split('\n');
for(const p of files){assert(allowed.some(a=>p.startsWith(a+'/')));assert.deepEqual(g('show',':'+p),fs.readFileSync(path.join(src,p)),p)}
assert.deepEqual(g('diff','--cached','--binary','--full-index','--no-ext-diff','--no-textconv',base),diff);console.log('verified private index round-trip, byte match:',files.length);
