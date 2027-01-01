import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {compile} from '../../../src/things/localized-text-system/catalogue.ts'
import {accepts} from '../../../src/things/localized-text-system/preferences.ts'
import {ref,resolve} from '../../../src/things/localized-text-system/index.ts'

// Only initial HTML values and the tiny emergency path run before main.js.
function boot(valid,copy){
  const root=document.documentElement
  try{
    const record=JSON.parse(localStorage.getItem('waterloo.thing.1.localized-text-system'))
    if(record?.version===1&&valid(record.data)){
      root.lang=record.data.locale
      root.style.setProperty('--boot-text',record.data.text)
    }
  }catch{}
  const fr=root.lang==='fr-CA'
  const retry=document.getElementById('retry')
  function fail(){
    if(document.body.classList.contains('ready'))return
    document.getElementById('status').textContent=copy.failure[Number(fr)]
    retry.hidden=false
    retry.onclick=()=>location.reload()
  }
  if(fr)for(const n of document.querySelectorAll('[data-boot]'))n.textContent=copy[n.dataset.boot][1]
  let tries=0
  window.addEventListener('error',event=>{
    const script=event.target
    if(!globalThis.Intl||script?.id==='game-module'&&++tries>4)fail()
    else if(script?.id==='game-module'){
      // A browser may remember that an address failed, so each attempt has its own.
      const next=document.createElement('script')
      next.id=script.id
      next.type='module'
      next.src=script.src.replace(/&try=.*/,'')+'&try='+tries
      setTimeout(()=>script.replaceWith(next),200*2**tries*(.5+Math.random()))
    }
  },true)
  if(!globalThis.Intl?.NumberFormat||!Intl.DateTimeFormat||!Intl.PluralRules)fail()
}

export function project(html){
  const table=compile(),used=new Set(),early={}
  function values(key){
    const row=table.get(key)?.row
    if(!row||Object.keys(row.params).length||!row['fr-CA'])throw Error('Invalid shell key '+key)
    used.add(key)
    return ['en-CA','fr-CA'].map(lang=>resolve(ref(key),lang).text)
  }
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
  const source=html.replace(/(data-(copy|boot)="([^"]+)"[^>]*>)[^<]*/g,(_,tag,kind,key)=>{
    const pair=values(key)
    if(kind==='boot')early[key]=pair
    return tag+escape(pair[0])
  }).replace(/(data-(name|tip)="([^"]+)" )(aria-label|title)="[^"]*"/g,(_,slot,kind,key,attr)=>{
    if(attr!==(kind==='name'?'aria-label':'title'))throw Error('Wrong field '+key)
    return slot+attr+'="'+escape(values(key)[0])+'"'
  })
  if(source.match(/data-(?:name|tip|boot|copy)=/g)?.length!==source.match(/data-(?:name|tip|boot|copy)="[^"]+"(?: (?:aria-label|title)="[^"]+"|>)/g)?.length||
    !used.has('shell.boot.loading')||!used.has('shell.boot.retry'))throw Error('Missing shell fields')
  if(source.match(/<script id="boot-copy">[\s\S]*?<\/script>/g)?.length!==1)throw Error('Missing or duplicate boot projection')
  early.failure=values('shell.boot.connection')
  const script='('+boot.toString()+')('+accepts.toString().replace(/ +(?=\)|\r?\n|\{)/g,'')+','+JSON.stringify(early).replaceAll('<','\\u003c')+')'
  return source.replace(/<script id="boot-copy">[\s\S]*?<\/script>/,()=>'<script id="boot-copy">'+script+'</script>')
}
export function verifyShell(){
  const html=readFileSync('index.html','utf8')
  if(project(html)!==html)throw Error('Stale shell. Run node tools/things/localized-text-system/shell.mjs --write')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write')writeFileSync('index.html',project(readFileSync('index.html','utf8')))
  verifyShell()
}
