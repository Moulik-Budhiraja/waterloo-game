import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {exportRows,importRows} from './roundtrip.mjs'

// Redirect stdout to an external file. Never overwrite the table on a failed import.
if(typeof process!=='undefined'&&process.argv[1]===fileURLToPath(import.meta.url)){
  const path=process.argv[2]
  const result=path?await importRows(JSON.parse(readFileSync(path,'utf8'))):await exportRows()
  console.log(JSON.stringify(result,null,2))
}
