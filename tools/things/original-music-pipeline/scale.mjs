import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fixture,seal,epoch} from '../sound-asset-pipeline/fixture.mjs'
import {compile} from '../sound-asset-pipeline/catalogue.mjs'
import {encode,interleave} from '../sound-asset-pipeline/codecs.mjs'
import {measure} from '../sound-asset-pipeline/meter.mjs'
import {sha} from '../sound-asset-pipeline/rights.mjs'
import {session} from './controls.mjs'
import {packMusic} from './pages.mjs'

const station='radio-station-',broadcast='radio-broadcast-system',dance='music-and-dancing'
const formats={
  hits:'pop dance rap',country:'modern classic',rock:'mainstream classic','classic-hits':'era-1980',
  'adult-contemporary':'ballad holiday','news-talk':'bed sting',public:'bed sting',community:'show',
  campus:'local experimental',christian:'worship','hip-hop':'rap late-set',electronic:'transition-bars',
  classical:'ensemble movement','jazz-and-standards':'ensemble movement',french:'quebec',
  'south-asian':'punjabi',chinese:'mandopop',arabic:'levantine',latin:'salsa'
}
const roles={'busker-and-live-music':'player-part duo arrangement set-1 phase',
  'dynamic-score':'escape arrest knockout','menu-and-title-music':'title pause loading credits',
  'festival-and-holiday-sounds':'event winter ensemble singalong','television-channels':'bed ending',
  'venue-and-event-music':'venue dj-cue backing'}
const counts={hits:40,country:30,rock:30,'classic-hits':30,'adult-contemporary':30,
  'news-talk':8,public:18,campus:18,community:18,electronic:18}
const scope='programme:qa',size=192000
export function inventory(consumers){
  const dials=[...readFileSync('design/specs/radio-broadcast-system.md','utf8')
    .matchAll(/^\| [0-9].*?\x60([^\x60]+)\x60.*? (radio-station-[\w-]+) /gm)].map(m=>m.slice(1))
  const records=[],allocations={}
  for(const consumer of consumers.filter(c=>c!==broadcast&&c!==dance).sort()){
    const key=consumer.slice(station.length),radio=consumer.startsWith(station),score=consumer==='dynamic-score'
    const n=radio?counts[key]??24:score?16:8
    allocations[consumer]=n
    const tags=(radio?formats[key]:roles[consumer]).split(' ')
    for(let i=0;i<n;i++){
      const id='qa-'+String(records.length+1).padStart(4,'0'),stations=dials.filter(d=>d[1]===consumer).map(d=>d[0]).sort()
      const role=tags[i%tags.length],use=radio?['bed','sting'].includes(role)?role:'song':'music'
      const languages=[({french:'fr','south-asian':'pa',chinese:'zh',arabic:'ar',latin:'es'})[key]??(radio?'en':'zxx')]
      if(radio&&!i&&key==='adult-contemporary')languages.push('fr')
      const routes=[consumer,...radio?[broadcast]:consumer==='busker-and-live-music'?[dance]:[]].map(consumer=>({consumer,use,cut:'clean'}))
      if(consumer==='venue-and-event-music')routes.push({consumer,use,cut:'backing'})
      const frames=use==='song'?54*size:3*size
      const clip={assetId:id,revision:1,scope,frames,lufs:radio?-22:-23,peak:-12,rights:id+'-grant',language:languages[0],spoken:[]}
      const variants=routes.map(r=>({...r,clips:[clip]}))
      if(score)variants.push({...routes[0],combination:'duo',intensity:1+i%2,
        clips:['bass','keys'].map(stem=>({...clip,stem,assetId:id+'-'+stem}))})
      const assets=[...new Set(variants.flatMap(v=>v.clips.map(c=>c.assetId)))]
      const summary={id,work:id,revision:1,title:'Transport '+id,artist:'QA',genre:radio?key:'instrumental',
        languages,moods:['calm'],instruments:['bass','keys'],energy:2,tempo:120000,
        theme:score?'score-'+Math.floor(i/2):consumer,role,tags,stations,routes,start:epoch,end:null,assets}
      const track={id,revision:1,credits:[id+'-credit'],variants,sections:[{id:'main',start:0,end:frames}],
        grid:Array.from({length:frames/24000},(_,j)=>j*24000),markers:[0,96000,frames]}
      records.push({summary,track})
    }
  }
  assert.equal(records.length,512)
  assert.equal(dials.length,21)
  assert.equal(consumers.length,27)
  return {records,dials,allocations,installed:consumers.filter(id=>existsSync('src/things/'+id+'/thing.ts')),
    absent:consumers.filter(id=>!existsSync('src/things/'+id+'/thing.ts'))}
}

// Transport only. Preserve phase over each eight-second stem. Distinct MP3
// ID3v1 chunk labels give the two periodic halves different byte identities.
export function transport(out){
  const rows=[],files=new Map(),meters=[]
  const clean=session().reference.clean.map(ch=>ch.map(x=>x*10**(.735968/20)))
  function add(assetId,index,hz,format='mp3'){
    const wave=Float32Array.from({length:size},(_,i)=>.01*Math.cos(2*Math.PI*hz*i/48000))
    const pcm=assetId==='qa-mix'?clean.map(ch=>ch.slice(index*size,(index+1)*size)):[wave,wave]
    const result=encode(out,pcm,format),path='assets/things/original-music-pipeline/'+assetId+'-'+index+'.'+format
    if(index&&assetId.startsWith('qa-layer')){
      const tag=Buffer.alloc(128)
      tag.write('TAG'+assetId+' part 2')
      result.bytes=Buffer.concat([result.bytes,tag])
    }
    const meter=measure(result.pcm)
    rows.push({assetId,revision:1,areas:[scope],owner:'original-music-pipeline',path,conditions:['isolated'],
      category:'music',bus:'music',chunk:[index*size,(index+1)*size],channels:2,decoded:size,trimmed:size,
      trim:[0,size],loop:null,bytes:result.bytes.length,digest:sha(result.bytes),status:'reviewed',expires:'perpetual',...meter})
    files.set(path,result.bytes);meters.push({path,hz,...meter})
    return {input:interleave(pcm),master:interleave(pcm),bytes:result.bytes,tool:'QA transport',...meter,decoded:size,trim:[0,size],gain:0}
  }
  const audio=add('qa-mix',0,null)
  add('qa-mix',1,null);add('qa-mix',2,null)
  for(let i=0;i<13;i++){
    add('qa-layer-'+i,0,250+i*50)
    if(i<8)add('qa-layer-'+i,1,250+i*50)
  }
  add('qa-loop',0,500,'ogg');add('qa-loop',0,500)
  assert.equal(new Set(rows.filter(r=>r.assetId.startsWith('qa-layer')).map(r=>r.digest)).size,21)
  writeFileSync(out+'/meters.json',JSON.stringify(meters,null,2))
  return {rows,files,audio}
}

// One transport placeholder per slot, no invented repertoire. Measure the
// actual packer output for a clean alias and one credit per chunk.
export function scale(out,consumers){
  const {records,...report}=inventory(consumers),{rows,files,audio}=transport(out)
  const f=fixture(audio),sources=[],deliveries=[],bank=new Map()
  for(const {summary:s,track} of records){
    const source=s.id+'-credit'
    sources.push(seal({...f.catalogue.sources[0],id:source,title:s.title,expires:'perpetual'}))
    for(const assetId of s.assets){
      const frames=track.sections[0].end,bus=s.stations.length?'radio':'music'
      for(let j=0;j<frames/size;j++){
        const path='assets/things/original-music-pipeline/'+assetId+'-'+j+'.mp3'
        bank.set(path,audio.bytes)
        deliveries.push(seal({...f.catalogue.deliveries[0],assetId,path,owner:'original-music-pipeline',kind:'bed',
          parents:[source],spans:[{source,range:[0,size],frames:size}],category:bus,bus,channels:2,take:assetId,
          chunk:[j*size,(j+1)*size],trimmed:size,changes:'Repeated QA placeholder'}))
      }
    }
  }
  const run=()=>compile({fixture:true,sources,deliveries},bank,{fixture:true,now:epoch,proof:f.proof}).products
  const products=run(),sound=JSON.parse(products['manifest.json']).revision
  sources.reverse();deliveries.reverse()
  const reverse=run()
  const sizes={}
  for(const [name,raw] of Object.entries(products)){
    assert.equal(sha(raw),sha(reverse[name]))
    sizes[name]={bytes:Buffer.byteLength(raw),sha:sha(raw)}
    writeFileSync(out+'/'+name,raw)
  }
  const pack=packMusic(sound,records)
  assert.deepEqual(pack,packMusic(sound,records.reverse()))
  const total=pages=>pages.reduce((a,b)=>a+Buffer.byteLength(b),0)
  const index=pack.summaries.map(p=>p.raw),details=Object.values(pack.details)
  Object.assign(report,{sizes,slots:deliveries.length,index:total(index),details:total(details),
    maximum:Math.max(...[...index,...details].map(p=>Buffer.byteLength(p)))})
  writeFileSync(out+'/capacity.json',JSON.stringify(report,null,2))
  return {pack,report,rows,files}
}
