// Run inside source-VoeJyu with local activation. Original repository used only for read-only blob retrieval.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict')
const root=process.cwd(),repo=p.join(process.env.USERPROFILE,'waterloo-game'),out=__dirname
const paths=['src/main.ts','src/trees.ts','src/things/tree-framework','tools/things/tree-framework','public/assets/things/tree-framework']
const base='94a53869df3e86d304f77aef4e9b0e9ccde73795',next='e2c2e2fdd4830ea22603c284d72d1823a2f121e4'
const read=(revision,file)=>execFileSync('git',['--no-optional-locks','-C',repo,'cat-file','blob',revision+':'+file],{maxBuffer:5000000,timeout:45000})
if(['pre','restore'].includes(process.argv[2])){
 for(const file of ['src/things/patio-and-outdoor-furniture/input.ts','tools/things/localized-text-system/writers.json']){
  const old=read(base,file),current=fs.readFileSync(file),replacement=read(next,file)
  assert.ok(old.equals(current)||replacement.equals(current));fs.writeFileSync(file,process.argv[2]==='pre'?replacement:old);console.log(process.argv[2],file)
 }
 return
}
const scratch=fs.mkdtempSync(p.join(out,'verify-')),work=p.join(scratch,'tree');fs.mkdirSync(work)
const git=(...args)=>execFileSync('git',['-c','core.autocrlf=false','-c','core.safecrlf=false',...args],{cwd:work,timeout:40000,maxBuffer:20000000})
git('init','--quiet');fs.mkdirSync(p.join(work,'src'))
for(const file of paths.slice(0,2))fs.writeFileSync(p.join(work,file),read(base,file))
git('add','--','src');const before=git('write-tree').toString().trim()
for(const file of paths)fs.cpSync(p.join(root,file),p.join(work,file),{recursive:true})
git('add','-f','--',...paths);const patch=git('diff','--cached','--full-index','--binary','--no-ext-diff',before,'--',...paths)
fs.writeFileSync(p.join(out,'build-tree-framework-m1.patch'),patch)
const stats=git('diff','--cached','--stat',before).toString();console.log(stats)
const details=git('diff','--cached',before,'--',...paths.slice(0,2)).toString();console.log(details)
for(const file of paths.slice(2))fs.rmSync(p.join(work,file),{recursive:true})
for(const file of paths.slice(0,2))fs.writeFileSync(p.join(work,file),read(base,file))
for(const mode of [['--check'],[]])git('apply','--binary','--whitespace=error',...mode,p.join(out,'build-tree-framework-m1.patch'))
const files=git('ls-files').toString().trim().split('\n');assert.equal(files.filter(f=>f.endsWith('.glb')).length,18)
for(const file of files)assert.deepEqual(fs.readFileSync(p.join(work,file)),fs.readFileSync(p.join(root,file)))
console.log({base,work,files:files.length,bytes:patch.length,sha256:require('node:crypto').createHash('sha256').update(patch).digest('hex'),result:'git apply --check + apply + byte-for-byte PASS'})
