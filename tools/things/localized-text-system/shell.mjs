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
  const say=key=>{document.getElementById('status').textContent=copy[key][Number(fr)]}
  function fail(){
    if(document.body.classList.contains('ready'))return
    say('failure')
    retry.hidden=false
    retry.onclick=()=>location.reload()
  }
  // main.js retries everything it asks for, but the page has to bring in
  // main.js itself, its style sheet and its list of versions.
  const tries={},busy=new Set()
  async function again(lost){
    const main=lost.id==='game-module',key=lost.src?'src':'href',url=lost[key].split('#')[0]
    if(busy.has(url))return
    busy.add(url)
    let reply
    while(!reply?.ok){
      const n=tries[url]=(tries[url]??-1)+1
      await new Promise(resolve=>{
        setTimeout(resolve,Math.min(2000,250*2**n)*(.5+Math.random()/2))
        window.addEventListener('online',resolve,{once:true})
      })
      reply=await fetch(url,{method:'HEAD'}).catch(()=>{})
      // Silence is worth about five minutes. A server that answers and still
      // does not deliver gets ten goes, and a missing file none.
      if(reply)tries[url]+=20
      if(n>=185||reply?.status<500&&!reply.ok){
        if(main)fail()
        return
      }
      if(main&&!reply?.ok)say('shell.play.waiting')
    }
    busy.delete(url)
    if(main){
      // The server moved to a new build meanwhile, and this page is from the old one.
      const tag=reply.headers.get('etag'),v=new URL(url).searchParams.get('v')
      if(v&&tag&&!tag.includes(v))return location.reload()
      say('shell.boot.loading')
    }
    // A page keeps the failure of a module address for good. A fragment makes
    // a new address, yet names the same file to the server and the cache.
    const next=document.createElement(lost.localName)
    for(const {name,value} of lost.attributes)next.setAttribute(name,value)
    next[key]=url+'#'+tries[url]
    lost.replaceWith(next)
  }
  if(fr)for(const n of document.querySelectorAll('[data-boot]'))n.textContent=copy[n.dataset.boot][1]
  window.addEventListener('error',event=>{
    const n=event.target
    if(!globalThis.Intl)fail()
    else if(n?.localName==='script'||n?.rel==='stylesheet')again(n)
  },true)
  // Scripts wait for a style sheet above them, so this one is in or lost by now.
  const style=document.querySelector('link[rel=stylesheet]')
  if(style&&!style.sheet)again(style)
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
  early['shell.play.waiting']=values('shell.play.waiting')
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
