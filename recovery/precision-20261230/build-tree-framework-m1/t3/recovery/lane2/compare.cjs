const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), assert=require('node:assert/strict');
process.chdir(__dirname);
const hash=(file,alg='sha256')=>crypto.createHash(alg).update(fs.readFileSync(file)).digest('hex');
const patch=fs.readFileSync('../build-tree-framework-m1.patch');
const blob=crypto.createHash('sha1').update(`blob ${patch.length}\0`).update(patch).digest('hex');
console.log('patch blob',blob); assert.equal(blob,'0f1f02062f621ca7d8cd1236b9dda575641471fe');
const roots=['../verify-0RnxWo/tree','../saved','../../source-VoeJyu','stage'];
const assets='public/assets/things/tree-framework';
function list(dir){return fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>path.relative(dir,path.join(x.parentPath,x.name)).split(path.sep).join('/')).sort()}
const files=list('../saved'); assert.equal(files.length,31);
const outputs=files.filter(f=>f.startsWith(assets+'/')); assert.equal(outputs.length,24);
for(const dir of roots)assert.deepEqual(list(dir+'/'+assets).map(f=>assets+'/'+f),outputs);
console.log(roots.join('\t')+'\tpath');
const priorDiffs=[],currentDiffs=[];
for(const f of files){
 const sums=roots.map(dir=>dir==='stage'&&!outputs.includes(f)&&!f.endsWith('/grow.py')?'-':hash(dir+'/'+f));
 console.log([...sums,f].join('\t'));
 if(sums[0]!==sums[1])priorDiffs.push(f);
 if(sums[0]!==sums[2]||(sums[3]!=='-'&&sums[0]!==sums[3]))currentDiffs.push(f);
}
console.log('Original backup differences from patch:',priorDiffs.join(', '));
console.log('Current source or regenerated differences from patch:',currentDiffs.length);
assert.deepEqual(priorDiffs,['src/things/tree-framework/growth.test.mjs','tools/things/tree-framework/check.mjs']);
assert.deepEqual(currentDiffs,[]);
