const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'package.cjs'),'utf8');
assert.equal(script.split('writeFileSync(patch,data)').length,2);
new Function('require','__dirname',script.replace('writeFileSync(patch,data)','assert(data.equals(readFileSync(patch)),"original patch differs")'))(require,__dirname);
