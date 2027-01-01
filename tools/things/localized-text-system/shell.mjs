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
  const say=text=>{document.getElementById('status').textContent=text[Number(fr)]}
  function fail(){
    if(document.body.classList.contains('ready'))return
    say(copy.failure)
    retry.hidden=false
    retry.onclick=()=>location.reload()
  }
  // A page never asks twice for a module address that failed, so a repeat
  // needs another one. Ask the server first: a missing file is final.
  let tries=0
  function again(url,load){
    if(++tries>45)return fail()
    say(copy['shell.play.waiting'])
    let timer,busy=false
    async function ask(){
      if(busy)return
      busy=true
      clearTimeout(timer)
      const reply=await fetch(url,{method:'HEAD'}).catch(()=>{})
      busy=false
      if(reply?.status<502||++tries>45){
        window.removeEventListener('online',ask)
        if(!reply?.ok)return fail()
        say(copy['shell.boot.loading'])
        load(url+'&again='+tries)
      }else timer=setTimeout(ask,Math.min(2000,250*2**tries))
    }
    window.addEventListener('online',ask)
    timer=setTimeout(ask,250)
  }
  if(fr)for(const n of document.querySelectorAll('[data-boot]'))n.textContent=copy[n.dataset.boot][1]
  window.addEventListener('error',event=>{
    const old=event.target
    if(!globalThis.Intl)fail()
    else if(old?.id==='game-module')again(old.src.split('&')[0],src=>{
      const script=document.createElement('script')
      old.replaceWith(Object.assign(script,{id:old.id,type:'module',src}))
    })
  },true)
  // Scripts wait for the stylesheet above them, so by now it is in or lost.
  const style=document.querySelector('link[rel=stylesheet]')
  if(style&&!style.sheet)again(style.href,href=>{style.href=href})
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
