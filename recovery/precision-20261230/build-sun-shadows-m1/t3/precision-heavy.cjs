// From any private working folder after activate.cmd: node <this-file> node script.mjs args...
const { DatabaseSync } = require('node:sqlite');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');
const [program,...args] = process.argv.slice(2);
if (!program) throw Error('Supply executable and arguments');
const lock = new DatabaseSync(join(__dirname,'precision-heavy.sqlite'),{timeout:35*60*1000});
try {
  lock.exec('BEGIN IMMEDIATE');
  const result = spawnSync(program,args,{stdio:'inherit',env:{...process.env,WORLD_SLOTS:'2'}});
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally { lock.close(); }
