import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {market} from './service.ts'
import {panel} from './panel.ts'
import {example} from './supply.ts'
import {eligible} from './market.ts'
import {explain} from './payment.ts'
import {refused,said} from './words.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createClock} from '../game-clock/index.ts'
import {resolve} from '../localized-text-system/index.ts'

const plain=text=>text.replaceAll('\u00a0',' ')
const read=(field,locale)=>{
  if(typeof field==='function')field=field()
  if(typeof field==='string')return field
  const {text,fallback}=resolve(field,locale)
  assert.equal(fallback,undefined,text)
  return plain(text)
}
// The pages as the player sees them in one language.
function site(t,lang){
  const before=Object.getOwnPropertyDescriptor(globalThis,'document'),inputs=[]
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{lang},createElement(tag){
    const node={tag,style:{},nodes:[],append(...nodes){this.nodes.push(...nodes)},focus(){}}
    if(tag==='input')inputs.push(node)
    return node
  }}})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'document',before);else delete globalThis.document})
  let now=Date.parse('2026-04-24T17:30:00Z'),page,notice
  const clock=createClock(now),inv=createInventory(undefined,()=>{},new AbortController().signal)
  const service=market(undefined,{},{usable:(s,t)=>eligible(s,inv,t),free:()=>true,working:v=>v,available:()=>true,online:()=>true},()=>now,()=>{},()=>{})
  const session=actor=>service.session({actor,device:'Computer',connected:()=>true})
  const city={panel:{scrollTop:0,querySelector:()=>({after(node){page.fields.unshift(plain(node.nodes[0]))}})},listings(){},
    show(title,lines,choices){
      inputs.length=0
      page={title:read(title,lang),lines:lines.map(l=>read(l,lang)),choices,names:choices.map(c=>read(c.field??c[0],lang)),fields:[]}
    },
    notify(field){notice=read(field,lang)}}
  const ui=panel(city,()=>session('player'),()=>now,()=>false)
  return {ui,inputs,page:()=>page,notice:()=>notice,advance:n=>service.advance(now+=n*60000),session,
    seed(kind,actor){
      const s=example(inv,clock,now,kind,actor),c=session(actor)
      assert.ok(service.registerSource(s))
      return c.submit(c.command({op:'publish',target:s.id,expected:1}))
    },
    choose(name){
      const at=page.names.indexOf(name)
      assert.ok(at>=0,name+' in '+page.names.join(' | '))
      page.choices[at][1]()
    }}
}

test('a French player reads Classifieds in French, with French prices, dates and times',t=>{
  const s=site(t,'fr-CA')
  s.seed('book','seller');s.seed('sublet','seller');s.seed('pet','seller')
  s.ui.open()
  assert.equal(s.page().title,'Petites annonces')
  assert.deepEqual(s.page().lines,['Waterloo et Kitchener'])
  assert.deepEqual([...s.page().names].sort(),['Course book · 30 $','Mes annonces et messages · 0 non lu','Missing cat · Avis',
    'One month sublet · 800 $ par mois','Publier une annonce','Rechercher','Retour'].sort())
  s.choose('Missing cat · Avis')
  assert.deepEqual(s.page().lines,['Avis · University of Waterloo, Waterloo','Brown coat and white paws. Last seen by Dana Porter Library.',
    'Vu pour la dernière fois le 24 avr. à 13 h 30','Se termine le 24 mai à 13 h 30'])
  assert.deepEqual(s.page().names,['Se renseigner','Signaler une observation','Retour'])
  s.choose('Signaler une observation')
  assert.deepEqual(s.page().fields,['Message'])
  assert.equal(plain(s.inputs[0].value),'Vu près de University of Waterloo le 24 avr. à 13 h 30')
  s.choose('Retour');s.choose('Retour')
  s.choose('Course book · 30 $')
  assert.equal(s.page().lines[0],'30 $ · University of Waterloo, Waterloo')
  s.choose('Faire une offre')
  assert.deepEqual(s.page().lines,['Prix demandé : 30 $','Offrez un montant en dollars entiers, sans dépasser le prix demandé.'])
  s.inputs[0].value='45';s.choose('Envoyer l’offre')
  assert.equal(s.notice(),'Offrez un montant en dollars entiers, sans dépasser le prix demandé')
  s.inputs[0].value='24';s.choose('Envoyer l’offre')
  assert.match(s.page().lines[0],/^Vous · 24 avr\., 13 h 30.*\nOffre : 24 \$ · valide jusqu’à \d+ h( \d\d)?$/)
  s.choose('Retour')
  assert.deepEqual([s.page().title,s.page().names],['Mes annonces et messages',['Course book','Retour']])
})

test('the search takes the kind of ad in either language',t=>{
  const s=site(t,'fr-CA')
  s.seed('book','seller');s.seed('bike','seller')
  for(const kind of ['vélo','bike']){
    s.ui.open();s.choose('Rechercher')
    assert.deepEqual(s.page().fields,['Mots clés','Prix maximum','Ville','Catégorie'])
    // The fields are added from the last to the first.
    s.inputs[0].value=kind;s.inputs[2].value='150'
    s.choose('Appliquer')
    assert.equal(s.page().lines[1],'vélo · Jusqu’à 150 $')
    assert.deepEqual(s.page().names[0],'Folding bike · 100 $')
    s.ui.leave()
  }
})

test('the same pages keep their English',t=>{
  const s=site(t,'en-CA')
  s.seed('book','seller');s.seed('sublet','seller')
  s.ui.open()
  assert.deepEqual([...s.page().names].sort(),['Back','Course book · $30','My ads & messages · 0 unread','One month sublet · $800/month','Post an ad','Search'].sort())
  s.choose('Course book · $30')
  assert.deepEqual(s.page().lines,['$30 · University of Waterloo, Waterloo','Bent cover, clean pages. Pickup on campus.','Closes May 1, 1:30 PM'])
})

test('every refusal and automatic reply of the market has French words',()=>{
  // Faults that no player can cause. They read « Non disponible ».
  const internal=new Set(['Stale request','Unknown action','Invalid response','Cannot register ','University of Waterloo',
    // The stored text of an offer, which the page writes again from its price.
    'Offer: $'])
  const missing=[]
  for(const name of ['market','service','arrange','payment','exchange','thing']){
    const source=readFileSync(new URL(`./${name}.ts`,import.meta.url),'utf8')
    for(const [,text] of source.matchAll(/'([A-Z][^'\n]* [^'\n]*)'/g))if(!internal.has(text)&&!said(text))missing.push(name+': '+text)
  }
  assert.deepEqual(missing,[])
  assert.equal(read(said('You’re $1.50 short'),'fr-CA'),'Il vous manque 1,50 $')
  assert.equal(read(said('They’re $3 short'),'fr-CA'),'Il lui manque 3 $')
  assert.equal(read(refused(explain('permission')),'fr-CA'),'La vente ne peut pas avoir lieu')
  assert.equal(read(refused(Error('Conflict')),'fr-CA'),'Non disponible')
})
