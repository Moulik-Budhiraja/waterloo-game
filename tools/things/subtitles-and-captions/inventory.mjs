import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import ts from 'typescript'
import {audit as soundInventory,verify} from '../sound-asset-pipeline/pack.mjs'
import {messages} from '../../../src/things/localized-text-system/messages.ts'
import {resolver} from '../../../src/things/localized-text-system/index.ts'
import {session} from '../../../src/things/subtitles-and-captions/session.ts'
import {timeline} from '../../../src/things/subtitles-and-captions/programme.ts'
import {effectCue} from '../../../src/things/subtitles-and-captions/sounds.ts'
import {renderCatalogue} from '../localized-text-system/branches.mjs'
import {inspect} from '../localized-text-system/inventory.mjs'

const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const arrival='subtitles-and-captions.speech.arrival'
const routes={
  'wheels.channel':['vehicles','Continuous motor and tread of road traffic or train'],
  'skid.channel':['vehicles',null,'skid'],
  'constructor.channel':['ambience','Continuous rain and park, creek, road and hall beds'],
  'foot.shot':['effects','Regular player footstep'],
  'tick.tone':['effects','Player landing'],
  'picnic.piano':['music','Gazebo music'],
  'transit.tone':['interface',null,'transit'],
  'elevator.tone':['effects',null,'elevator'],
  'door.tone':['effects',null,'door'],
  'coach.bell':['effects',null,'transit'],
  'coach.reader':['effects',null,'validation'],
  'ring.shot':['effects',null,'bell'],
  'offer.read':['effects','Player turning a page'],
  'offer.consume':['effects','Player eating or drinking'],
  'q.validator':['effects',null,'validation'],
  'q.book!==undefined':['effects','Player handling a book'],
  'q.hotSauce':['effects','Player seasoning food'],
  'q.product||q.refill':['effects',null,'purchase'],
  'q.route13&&this.commute&&!this.commute.act(p)':['interface',null,'refusal'],
  'q.run&&(reserved||this.permits())':['effects/music','Sports notes or instrumental music'],
  sport:['effects','Ordinary nonbreaking sports contact']
}

export const interfaceIds='hover select back error toggle slider map-open map-close waypoint phone-raise phone-lower unlock money-in money-out notification urgent'.split(' ')
export function classify(file,source){
  let oscillator=false
  const rows=[]
  if(/\bspeechSynthesis\b|\bnew Audio\s*\(|\bcreateMediaElementSource\b/.test(source))
    throw Error('Unclassified source '+file)
  if(!/\.(?:register|shot|channel|tone|piano|createBufferSource|createOscillator)\s*\(|new Audio\b|\btextKey\s*:/.test(source))return rows
  const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true)
  function check(node){
    const call=ts.isCallExpression(node)&&ts.isPropertyAccessExpression(node.expression)?node.expression.name.text:''
    if(!call&&!(ts.isPropertyAssignment(node)&&node.name.getText(tree)==='textKey'))return
    const where=file+':'+(tree.getLineAndCharacterOfPosition(node.getStart(tree)).line+1)
    const reject=()=>{throw Error('Unclassified source '+where)}
    if(ts.isPropertyAssignment(node)&&node.name.getText(tree)==='textKey')reject()
    if(!call)return
    const args=node.arguments.map(a=>a.getText(tree))
    if(call==='register'){
      if(file==='src/things/material-impact-sounds/index.ts'){
        if(rows.length||node.expression.getText(tree)!=='audio.register'||args.length!==3||
          args[0]!=='owner'||args[1]!=='key'||args[2].replace(/\s/g,'')!==
          "{bus:'effects',kind:track?(track.shot.family==='roll'?'material-roll':'material-scrape'):'material-hit',point,gain,r:2,R:32,send:1,priority:0,asset:{instrument},mix:{role:shot.player?'player':'ordinary'}}")reject()
        for(const route of ['material-hit','material-scrape','material-roll'])rows.push({where,route,bus:'effects',excluded:'Physical contact only. Breakage belongs to the semantic owner.'})
        return
      }
      if(file==='src/things/interface-sound-set/index.ts'){
        if(rows.length||node.expression.getText(tree)!=='audio.register'||args.length!==3||
          args[0]!=='occurrence.owner'||args[1]!=='key'||args[2].replace(/\s/g,'')!==
          "{bus:'interface',kind:cue,send:0,gain:score[cue].gain,asset:{instrument},priority,mix:{occurrence:key,role:'player'}}"||
          ts.findAncestor(node,ts.isMethodDeclaration)?.name.getText(tree)!=='play')reject()
        for(const route of interfaceIds)rows.push({where,route,bus:'interface',excluded:'visible interface result'})
        return
      }
      if(file==='src/things/vehicle-audio/signals.ts'){
        if(node.expression.getText(tree)!=='audio.register'||args[0]!=='owner'||args[1]!=='key'||rows.length||
          !args[2]?.startsWith("{bus:'vehicles',kind,point,textKey,r:dash?2:4.2,R:dash?32:door?41:64,")||
          !source.includes("const textKey=kind==='belt'?'vehicle-audio.sound.belt':undefined")||
          !source.includes("const category=horn?'horn':door?'door':glass?'glass':dash?'other':'impact'"))reject()
        for(const [route,category] of Object.entries({horn:'horn',door:'door',slider:'door',trim:'impact',panel:'impact',body:'impact',crack:'glass',burst:'glass'}))
          rows.push({where,route,bus:'vehicles',channel:'sound',textKey:effectCue({},{category}).textKey})
        rows.push({where,route:'belt',bus:'vehicles',channel:'sound',textKey:'vehicle-audio.sound.belt'})
        for(const route of ['lit','dark'])rows.push({where,route,bus:'vehicles',excluded:'private relay tick'})
        return
      }
      if(file==='src/things/vehicle-audio/index.ts'){
        if(node.expression.getText(tree)!=='audio.register'||args[0]!=='owner'||args[1]!=='key'||
          !args[2]?.startsWith("{bus:'vehicles',kind,point,textKey,r:4.2,R:41,")||
          !source.includes("const textKey=kind==='hum'&&!player?'vehicle-audio.sound.approach':undefined")||
          !source.includes("category:textKey?'other':'skid'")||rows.length)reject()
        rows.push({where,route:'motor',bus:'vehicles',excluded:'continuous motor and tread'},
          {where,route:'hum',bus:'vehicles',channel:'sound',textKey:'vehicle-audio.sound.approach',excluded:'own cabin'},
          {where,route:'skid',bus:'vehicles',channel:'sound',textKey:effectCue({},{category:'skid'}).textKey})
        return
      }
      if(file==='src/things/voice-pipeline/effort.ts'){
        // An unimportant breath is deliberately uncaptioned. Keep it separate
        // from spoken player lines and every other effects registration.
        if(node.expression.getText(tree)!=='audio.register'||args[0]!=="'voice-pipeline'"||args[1]!=='key'||
          !args[2]?.startsWith("{bus:'effects',kind:'breath',point:input.point(),")||
          !args[2].includes('asset:assets.loader(asset,revision),priority:10')||/textKey|speaker|language/.test(args[2])||
          rows.some(r=>r.route==='breath'))reject()
        rows.push({where,route:'breath',bus:'effects',excluded:'unimportant player breathing'})
        return
      }
      if(file==='src/things/voice-pipeline/index.ts'){
        // One dynamic speech registration. The release gate checks every
        // permitted phrase, including fields and the asset timing digest.
        if(node.expression.getText(tree)!=='audio.register'||args[0]!=='owner'||args[1]!=='key'||
          !args[2]?.includes('asset:{instrument},point,bus,gain,r:radius,R,bed:!point,send:point?1:0,mix')||
          !source.includes('{bus,r:radius,R,gain,role}=paths[route]')||!args[2].includes('speaker:r.speaker,textKey,language:r.language')||
          !source.includes('const textKey=take.line.key')||!source.includes('const textKey=line.key')||
          rows.some(r=>r.route==='resident'))reject()
        rows.push({where,route:'resident',channel:'speech',bus:'speech',buses:['speech','radio'],phrase:'voice-pipeline',originalTag:'take.language',
          textKeys:messages.filter(m=>m.channel==='speech'&&['neighbours','connections','subtitles-and-captions'].includes(m.owner)).map(m=>m.id),
          semanticEvent:'turn',excluded:null})
        return
      }
      if(file==='src/sound.ts'){
        let owner=node.parent
        while(owner&&!ts.isMethodDeclaration(owner))owner=owner.parent
        if(!['shot','channel'].includes(owner?.name.text)||args[0]!=="'legacy'")reject()
      }else if(/\basset\b/.test(args[2])||/audio|sound/i.test(node.expression.getText(tree)))reject()
      return
    }
    if(call==='createBufferSource'||call==='createOscillator'){
      if(file==='src/things/material-impact-sounds/motion.ts'&&node.getText(tree)==='c.'+call+'()'&&
        node.parent.getText(tree)==='own(c.'+call+'())'&&
        node.parent.parent.name?.getText(tree)===(call==='createOscillator'?'osc':'src')&&
        ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.text===(call==='createOscillator'?'sustain':'layer')&&
        source.includes('osc.connect(depth).connect(sum.gain)')&&source.includes('src.connect(filter).connect(gain(shaper,a))'))return
      if(file==='src/things/material-impact-sounds/bank.ts'&&node.getText(tree)==='c.'+call+'()'&&
        node.parent.getText(tree)==='own(c.'+call+'())'&&
        node.parent.parent.name?.getText(tree)===(call==='createOscillator'?'osc':'src')&&
        ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.text==='layer')return
      if(file==='src/things/interface-sound-set/bank.ts'){
        if(oscillator||node.getText(tree)!=='c.createOscillator()'||node.parent.name?.getText(tree)!=='node'||
          ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.text!=='partial'||
          !source.includes('node.stop(off)')||!source.includes('node.connect(gain).connect(input)'))reject()
        oscillator=true
        return
      }
      if(file==='src/things/vehicle-audio/events.ts'&&node.expression.getText(tree)==='c.'+call&&
        ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.text==='play'&&
        node.parent.name?.getText(tree)===(call==='createOscillator'?'tone':'noise'))return
      if(file==='src/things/vehicle-audio/instruments.ts'&&node.expression.getText(tree)==='c.createOscillator'&&
        ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.text==='partial'&&node.parent.name?.getText(tree)==='node')return
      // A stream schedules successive chunks inside one producer instrument.
      // Only that producer registers a semantic event, never the transport.
      if(file==='src/things/voice-pipeline/transport.ts'&&call==='createBufferSource'&&
        node.expression.getText(tree)==='ctx.createBufferSource'&&node.parent.name?.getText(tree)==='node'&&
        ts.findAncestor(node,ts.isMethodDeclaration)?.name.getText(tree)==='schedule'&&
        source.includes('node.buffer=part.buffer')&&source.includes('node.connect(this.dry!)'))return
      if(file==='src/things/sound-asset-pipeline/programme.ts'&&call==='createBufferSource'&&
        node.expression.getText(tree)==='ctx.createBufferSource'&&node.parent.name?.getText(tree)==='node'&&
        ts.findAncestor(node,ts.isArrowFunction)?.parent.name?.getText(tree)==='schedule')return
      // The settings test tone answers the player's own choice of a level. The
      // row shows that level, so the tone needs no caption.
      if(file==='src/things/settings-menu/tone.ts'&&call==='createOscillator'&&
        ts.findAncestor(node,ts.isFunctionDeclaration)?.name?.getText(tree)==='schedule')return
      if(!['src/sound.ts','src/trail.ts','src/things/audio-system/index.ts'].includes(file))reject()
      return
    }
    if(!['tone','piano','shot','channel'].includes(call))return
    if(call==='channel'&&file!=='src/sound.ts'&&!/\basset\b/.test(args.join()))return
    let route
    if(file==='src/things/grt-bus-fleet/controls.ts'&&call==='tone'&&args[0]==='880')route='coach.bell'
    if(file==='src/things/grt-bus-fleet/validator.ts'&&call==='tone'&&args[5]==='pad.center')route='coach.reader'
    for(let p=node.parent;p&&!route;p=p.parent){
      if(file==='src/sound.ts'){
        if(ts.isMethodDeclaration(p))route=p.name.text+'.'+call
        if(ts.isConstructorDeclaration(p))route='constructor.'+call
      }else if(file==='src/life.ts'&&ts.isIfStatement(p)){
        const condition=p.expression.getText(tree)
        if(Object.hasOwn(routes,condition))route=condition
        if(condition.startsWith('!cricket&&!q.volley'))route='sport'
      }
    }
    // Generic oscillators take meaning from the classified caller above.
    if(route==='tone.shot'||route==='piano.shot'){
      if(args.at(-1)!=='event')reject()
      return
    }
    if(!Object.hasOwn(routes,route))reject()
    const [bus,excluded,category]=routes[route]
    if(category){
      const event=args.at(-1)
      if(!event.includes("category:'"+category+"'")&&!(event==='event'&&source.slice(0,node.pos).split('const event').at(-1).includes("category:'"+category+"'")))reject()
      if(!args.includes("'"+bus+"'")&&!args.some(a=>a.includes("bus:'"+bus+"'")))reject()
    }
    const textKey=category?effectCue({},{category}).textKey:null
    rows.push({where,route,bus,channel:category?'sound':null,semanticEvent:category??null,
      phrase:null,originalTag:null,textKey,excluded})
  }
  function visit(node){check(node);ts.forEachChild(node,visit)}
  visit(tree)
  return rows
}

function sources(){
  const rows=[]
  for(const name of readdirSync('src',{recursive:true}).sort()){
    if(!name.endsWith('.ts')||['things/audio-system/acoustic-qa.ts','things/audio-system/qa.ts'].includes(name))continue
    const file='src/'+name,source=read(file)
    if(name.startsWith('things/subtitles-and-captions/'))inspect(file,source,()=>{})
    rows.push(...classify(file,source))
  }
  for(const route of Object.keys(routes))assert(rows.some(r=>r.route===route),'Missing route '+route)
  const audioFiles=readdirSync('public',{recursive:true}).filter(f=>/\.(mp3|wav|m4a|ogg|flac|aac|opus|webm|mp4)$/i.test(f))
  const bank=soundInventory()
  verify('public',bank)
  const expected=['creek','feet','hall','park','road'].map(k=>'assets/sound/'+k+'.mp3')
  for(const d of bank.manifest.deliveries)if(!expected.includes(d.path)){
    assert.equal(d.status,'reviewed',d.path)
    assert(d.caption,d.path)
    expected.push(d.path)
  }
  assert.deepEqual(audioFiles.sort(),expected.sort())
  return rows
}

// Drive the actual caption session at registered entrances in both cities.
// These are replayed positions, not claims that a resident spoke there.
function cities(samples){
  const base='public/assets/things/landmark-register/'
  const {revision}=json(base+'placements/sites/manifest.json')
  const {records}=json(base+revision+'.json')
  const result={},book=resolver()
  for(const city of ['Waterloo','Kitchener']){
    const places=records.filter(p=>p.city===city)
    const doors=places.flatMap(p=>p.parts.flatMap(part=>part.entrances.map(e=>({place:p.id,point:e.point}))))
    assert(doors.length)
    const probes=[]
    for(const locale of ['en-CA','fr-CA']){
      const text={resolve:r=>book.resolve(r,locale),read:()=>({locale}),describe:book.describe}
      const state=session(text,undefined,()=>0,()=>{})
      state.start()
      for(const [i,[language,original]] of samples.entries()){
        const {place,point:[x,z]}=doors[Math.floor(i*doors.length/samples.length)]
        const key=String(i)
        const lease=state.service.attach('probe',key,{language,original})
        state.receive({owner:'probe',key,position:{x,y:1.6,z},gain:1,active:true,time:0,sequence:1,
          textKey:arrival,bus:'speech',phase:'start',right:0,forward:1,elevation:0})
        const [entry]=state.service.read().active
        assert.equal(entry.original.text,original)
        assert.equal(entry.runs.at(-1).lang,locale)
        assert(!entry.fallback)
        probes.push({place,x,z,locale,language,original,meaning:entry.runs.at(-1).text})
        lease.dispose()
      }
      state.stop()
    }
    result[city]={landmarks:places.length,entrances:doors.length,probes}
  }
  return {revision,...result}
}

export function negativeRoutes(){
  assert.throws(()=>classify('src/probe.ts','sound.engine.tone(123)'),/Unclassified source/)
  assert.throws(()=>classify('src/things/voice-pipeline/index.ts',"audio.register(owner,key,{asset,textKey:'unknown'})"),/Unclassified source/)
  assert.throws(()=>classify('src/things/voice-pipeline/effort.ts',"audio.register('voice-pipeline',key,{asset,bus:'speech'})"),/Unclassified source/)
  assert.throws(()=>classify('src/probe.ts','radio.register(owner,key,{asset})'),/Unclassified source/)
}

export function audit(samples){
  const rows=sources(),pending=json('tools/things/localized-text-system/fr-CA-pending.json')
  const keyed=messages.filter(m=>['sound','speech'].includes(m.channel))
  const check=(id,channel,book=keyed)=>{
    const m=book.find(r=>r.id===id)
    if(!m||!m['en-CA'])throw Error('Missing English '+id)
    if(m.channel!==channel)throw Error('Wrong channel '+id)
    if(!m['fr-CA']&&!pending.includes(id))throw Error('Unexpected French gap '+id)
  }
  assert.equal(rows.filter(row=>row.route==='resident').length,1)
  for(const row of rows)if(row.channel)for(const key of row.textKeys??[row.textKey])check(key,row.channel)
  for(const m of keyed)check(m.id,m.channel)
  check(arrival,'speech')
  const line={id:'a',onset:0,end:1,textKey:arrival}
  assert.throws(()=>check(arrival,'speech',[]),/Missing English/)
  assert.throws(()=>check(arrival,'sound'),/Wrong channel/)
  assert.throws(()=>inspect('src/probe.ts','label.textContent="raw"',()=>{}),/direct UI text/)
  negativeRoutes()
  assert.throws(()=>timeline({programme:()=>0,segments:[line,{...line,onset:1,end:2}]}),/Invalid/)
  return {rows,untranslated:keyed.filter(m=>!m['fr-CA']).map(m=>m.id),
    coverage:renderCatalogue(keyed).coverage,cities:cities(samples),
    absent:['resident-voice-barks','ambient-resident-conversations','radio-broadcast-system']}
}
