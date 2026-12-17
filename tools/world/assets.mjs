import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const read=p=>readFileSync(new URL(p,import.meta.url))
const require=createRequire(import.meta.url)
export function files(){
 const items=new Map()
 const add=(path,bytes,type)=>items.set('/'+path,[bytes,type])
 add('',read('web/index.html'),'text/html; charset=utf-8')
 for(const [file,mime] of [['style.css','text/css'],['board.js','text/javascript']])add(file,read('web/'+file),mime)
 for(const v of ['before','candidate'])for(const view of ['approach','bench','reverse','wide','control','overhead']){
  const path=v+'/'+view+'.jpg'
  add(path,read('web/'+path),'image/jpeg')
 }
 for(const w of [400,500,600,700])add(w+'.woff2',readFileSync(require.resolve('@fontsource/inter/files/inter-latin-'+w+'-normal.woff2')),'font/woff2')
 add('inter-license.txt',readFileSync(require.resolve('@fontsource/inter/LICENSE')),'text/plain')
 const {blocks,streets,areas,trees}=JSON.parse(read('../../public/assets/campus.json'))
 const shape=({id,p,type,w,sky})=>({id,p,type,w,sky})
 add('map.json',Buffer.from(JSON.stringify({blocks:blocks.map(shape),streets:streets.map(shape),areas:areas.map(shape),trees})),'application/json')
 return items
}
