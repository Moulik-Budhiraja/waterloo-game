import assert from 'node:assert/strict'
import {visit} from './spatial.mjs'

export const originals=[
  ['zh-Hans','公交车到了。'],['ar','وصلت الحافلة.'],['hi','बस आ गई है।'],['es','Llegó el autobús.'],
  ['pa-Guru','ਬੱਸ ਆ ਗਈ ਹੈ।'],['sr-Cyrl','Аутобус је стигао.'],['sr-Latn','Autobus je stigao.'],['ro','A sosit autobuzul.']
]
const reset=page=>page.evaluate(()=>captionProbe.reset())
const words=e=>e.runs.map(r=>r.text).join('')
const compact=s=>s.replace(/\s+/gu,'')
const accessible=row=>row.accessibility.filter(([role])=>role==='StaticText').map(([,text])=>text).join('')

// Read the actual platform fallback path. Also compare cluster ink metrics
// against the missing-glyph box in this browser, independently of font names.
async function fonts(cdp,page,lang,original){
  const {root}=await cdp.send('DOM.getDocument')
  const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#cc-band bdi[lang="'+lang+'"]'})
  assert(nodeId,lang)
  const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
  assert(fonts.length&&fonts.every(f=>f.glyphCount>0&&!/lastresort/i.test(f.familyName)),JSON.stringify(fonts))
  const missing=await page.evaluate(({original,lang})=>{
    const canvas=document.createElement('canvas')
    canvas.lang=lang
    const pen=canvas.getContext('2d')
    pen.font='700 '+getComputedStyle(document.querySelector('#cc-band')).fontSize+' Inter, sans-serif'
    function ink(s){
      const m=pen.measureText(s)
      return [m.width,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent,m.actualBoundingBoxLeft,m.actualBoundingBoxRight]
    }
    const box=ink('\u{10ffff}')
    const segments=Array.from(new Intl.Segmenter(lang).segment(original),r=>r.segment)
    return segments.filter(s=>s.trim()&&ink(s).every((v,i)=>v===box[i]))
  },{original,lang})
  assert.deepEqual(missing,[])
  return fonts
}

async function pages(frame,prefix,first){
  assert(first.pages>0&&first.pages<32)
  const all=[first]
  for(let i=1;i<first.pages;i++)all.push(await frame(prefix+'-page'+i,first.now+1200*i))
  return all
}

function translated(rows,lang,original,locale,size){
  const meaning=locale==='en-CA'?'The bus is here.':'L’autobus est là.'
  const entry=rows[0].active[0]
  const first=rows[0]
  const {act,map}=first.ui.occupied
  if(act&&map)assert(act.y>=map.y+map.height+7.9||act.x>=map.x+map.width+7.9||act.y+act.height+7.9<=map.y)
  assert(first.lines.some(l=>l.parts.some(p=>p.lang===locale&&!p.name&&/\p{L}/u.test(p.text))),first.text)
  if(locale==='fr-CA')assert(first.lines.some(l=>l.text.includes('L’autobus')),first.text)
  if(act&&first.primary?.width)assert(act.height>=44&&act.width>=44)
  assert.equal(entry.runs.at(-1).text,meaning)
  assert.equal(entry.runs.at(-1).lang,locale)
  assert.deepEqual(entry.original,{lang,text:original,isolate:true})
  const lines=rows.flatMap(r=>r.lines),parts=lines.flatMap(l=>l.parts)
  assert.equal(compact(lines.map(l=>l.text).join('')),compact(words(entry)+original))
  assert.equal(parts.filter(p=>p.name).map(p=>p.text).join(''),entry.name)
  assert.equal(compact(parts.filter(p=>p.lang===lang).map(p=>p.text).join('')),compact(original))
  for(const p of parts){
    if(p.lang===lang)assert.equal(p.dir,lang==='ar'?'rtl':'ltr')
    if(p.name||p.lang===lang)assert.equal(p.isolate,'isolate')
    if(p.name)assert.equal(p.dir,'ltr')
  }
  for(const row of rows){
    assert.equal(row.recent.length,1)
    assert.equal(row.active[0].token,entry.token)
    assert(row.lines.every(l=>l.size===size+'px'))
    const ax=compact(accessible(row))
    assert(ax.includes(compact(meaning))&&ax.includes(compact(original)),ax)
    assert(row.aria.includes(original))
  }
}

export async function languages({page,width,frame,save,cdp}){
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const size=width===960?16:14
  for(const site of ['Q','L']){
    await reset(page)
    if(site==='L')assert.equal((await frame('library',0,()=>page.evaluate(visit,true))).level,2)
    for(const [lang,original] of originals){
      await reset(page)
      const prefix=site+'-'+lang
      const start=()=>page.evaluate(([language,original])=>{
        captionProbe.describe('A',{language,original})
        captionProbe.emit('A')
      },[lang,original])
      const disclose=()=>page.evaluate(()=>{
        captionProbe.knowledge('A','Alex')
        textProbe.configure({locale:'fr-CA'})
      })
      const english=await frame(prefix+'-en',40,start)
      const french=await frame(prefix+'-fr',80,disclose)
      const double=await frame(prefix+'-large',120,()=>page.evaluate(()=>textProbe.configure({text:1.5,subtitle:2})))
      assert.equal(english.active[0].name,'Speaker')
      assert.equal(french.active[0].name,'Alex')
      assert.equal(double.active[0].onset,40)
      assert.equal(double.active[0].token,english.active[0].token)
      translated(await pages(frame,prefix+'-large',double),lang,original,'fr-CA',size*2)
      const trace=await page.evaluate(()=>captionProbe.trace())
      assert.equal(trace.filter(e=>e.type==='start').length,1)
      save(prefix,{trace,fonts:await fonts(cdp,page,lang,original)})
      // Preserve the 40/80/120 transition above even if the first language
      // needed more space. Replay that exact state for its full reading time.
      for(const [locale,row] of [['en-CA',english],['fr-CA',french]]){
        let first=row
        if(row.pages>1){
          await reset(page)
          first=await frame(prefix+'-'+locale+'-again',40,start)
          if(locale==='fr-CA')first=await frame(prefix+'-again-fr',80,disclose)
        }
        translated(await pages(frame,prefix+'-'+locale,first),lang,original,locale,size)
      }
    }
    await reset(page)
    const french=await frame(site+'-same',40,()=>page.evaluate(()=>{
      textProbe.configure({locale:'fr-CA'})
      captionProbe.describe('A',{language:'fr',original:'Voilà le bus.'})
      captionProbe.emit('A')
    }))
    assert.equal(french.active[0].runs.at(-1).text,'Voilà le bus.')
    assert(!french.active[0].original)
    const switched=await frame(site+'-switch',80,()=>page.evaluate(()=>{
      const p=captionProbe
      p.reset()
      p.describe('A',{exchange:'one',language:'en-CA',original:'It’s here.'});p.emit('A')
      p.clock(40);p.emit('A','end')
      p.describe('B',{exchange:'one',language:'pa-Guru',original:'ਬੱਸ ਆ ਗਈ ਹੈ।'})
      p.clock(80);p.emit('B','start',{speaker:'private-A'})
    }))
    assert.equal(switched.recent[1].runs.at(-1).text,'It’s here.')
    assert.equal(switched.active[0].original.lang,'pa-Guru')
    const clusters=Array.from({length:41},(_,i)=>['é','👩🏽‍💻','क्ष','车'][i%4])
    await reset(page)
    const mixed=await frame(site+'-mixed',40,()=>page.evaluate(original=>{
      captionProbe.describe('A',{name:'<b>{name}</b>',language:'und',original})
      captionProbe.emit('A')
    },clusters.join('')))
    const full=await pages(frame,site+'-mixed',mixed)
    const chunks=full.flatMap(r=>r.lines.flatMap(l=>l.parts.filter(p=>p.lang==='und').map(p=>p.text)))
    assert.equal(chunks.join(''),clusters.join(''))
    const segmented=chunks.map(c=>Array.from(new Intl.Segmenter().segment(c),r=>r.segment))
    assert.deepEqual(segmented.flat(),clusters)
    assert(segmented.every(c=>c.length<=40))
    assert(mixed.aria.includes('&lt;b&gt;{name}&lt;/b&gt;'))
    assert(!await page.locator('#cc-band b,.cc-log b').count())
  }
}

export async function fallback({page,frame,save}){
  const later=await frame('later',0,()=>page.evaluate(()=>{
    captionProbe.fault('later')
    textProbe.configure({locale:'fr-CA'})
    captionProbe.describe('A',{name:'Alex'})
    captionProbe.emit('A','start',{textKey:'neighbours.speech.later'})
  }))
  assert.equal(words(later.active[0]),'Alex : I’m expecting Ivo later.')
  assert.equal(later.active[0].fallback,'translation')
  assert.deepEqual(later.active[0].runs.map(r=>r.lang),['fr-CA','fr-CA','en-CA'])
  const original=await frame('unknown',40,()=>page.evaluate(()=>{
    captionProbe.interrupt('A')
    captionProbe.describe('B',{language:'ar',original:'وصلت الحافلة.'})
    captionProbe.emit('B','start',{textKey:undefined})
  }))
  assert.equal(original.active[0].original.text,'وصلت الحافلة.')
  assert.equal(original.active[0].runs.at(-1).text,'Paroles indisponibles')
  const missing=await frame('missing',80,()=>page.evaluate(()=>{
    captionProbe.interrupt('B')
    captionProbe.emit('C','start',{textKey:undefined})
  }))
  assert(!missing.active[0].original)
  assert.equal(missing.active[0].runs.at(-1).text,'Paroles indisponibles')
  const sound=await frame('wrong-channel',120,()=>page.evaluate(()=>{
    captionProbe.interrupt('C')
    captionProbe.describe('fx',{channel:'sound',category:'glass'})
    captionProbe.emit('fx','start',{bus:'effects'})
  }))
  assert.equal(words(sound.active[0]),'[Son indisponible]')
  const bad=await frame('arguments',160,()=>page.evaluate(()=>{
    captionProbe.interrupt('fx')
    captionProbe.describe('bad',{fields:{extra:'private'}})
    captionProbe.emit('bad')
  }))
  const diagnostics=()=>page.evaluate(()=>captionProbe.diagnostics())
  const first=await diagnostics()
  assert.equal(first.recorded.count,1)
  assert(first.text.normal.keys.includes('subtitles-and-captions.speech.arrival'))
  const twice=await frame('again',200,()=>page.evaluate(()=>{
    captionProbe.emit('bad','start',{sequence:2})
  }))
  assert.deepEqual(await diagnostics(),first)
  save('faults',first)
  for(const row of [bad,twice]){
    assert.equal(row.active[0].runs.at(-1).text,'Paroles indisponibles')
    assert(!/private|speech\.arrival/.test(row.aria))
    assert.equal(row.world.length,0)
  }

  // Three scripted speakers plus a real radio-bus instrument with a silent
  // test buffer. The mixer starts once. Seeking never starts a second sound.
  await reset(page)
  await page.click('#audio')
  await page.evaluate(()=>walk.sound.engine.ready)
  const zero=await frame('zero',0,()=>page.evaluate(()=>{
    const p=captionProbe,{engine,service}=walk.sound
    for(const [key,role] of [['phone','phone'],['pa','announcement'],['near','resident']]){
      p.describe(key,{role,addressee:role==='resident'?'other':'player'})
      p.emit(key)
    }
    let offset=0
    const programme=()=>offset,key='station'
    const lease=p.describe(key,{role:'radio',programme,segments:[
      {id:'news',onset:1,end:2,language:'pt-BR',original:'O ônibus chegou.',textKey:'subtitles-and-captions.speech.arrival'}
    ]})
    const asset=engine.ctx.createBuffer(1,engine.ctx.sampleRate*3,engine.ctx.sampleRate)
    const h=service.register('probe-ui',key,{asset,bus:'radio'})
    if(!h.start({loop:true,programme}))throw Error('Radio refused')
    const {sequence}=service.activeCues().find(e=>e.key===key&&e.bus==='radio')
    window.station={h,lease,sequence,step(t,revision){
      offset=t
      if(revision)return lease.seek(sequence,revision)
      p.tick()
    }}
  }))
  assert.equal(zero.active.length,3)
  const radio=r=>r.active.find(e=>e.name==='Radio')
  const start=await frame('onset',40,()=>page.evaluate(()=>station.step(1)))
  assert.deepEqual(start.active.map(e=>e.name).sort(),['Announcement','Phone','Radio','Speaker'])
  assert.equal(radio(start).original.lang,'pt-BR')
  const inside=await frame('inside',80,()=>page.evaluate(()=>station.step(1.999)))
  assert.equal(radio(inside).token,radio(start).token)
  const end=await frame('end',120,()=>page.evaluate(()=>station.step(2)))
  assert(!radio(end))
  const seek=await frame('seek',160,()=>page.evaluate(()=>station.step(1.5,1)))
  assert(radio(seek).token>radio(start).token)
  const stale=await page.evaluate(()=>station.step(1.5,1))
  assert.equal(stale,false)
  const final=await frame('disposed',200,()=>page.evaluate(()=>{
    station.h.dispose();station.lease.dispose()
    delete window.station
  }))
  assert(!radio(final))
  assert.equal(final.recent.length,5)
  await page.click('#audio')
}

function contrast(color,background){
  function luminance(rgb){
    assert.match(rgb,/^rgb\(/)
    const values=rgb.match(/\d+/g).map(n=>Number(n)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
    return .2126*values[0]+.7152*values[1]+.0722*values[2]
  }
  const ratio=(luminance(color)+.05)/(luminance(background)+.05)
  const expected={'rgb(255, 255, 255)':16.30,'rgb(211, 221, 220)':11.76,'rgb(255, 207, 54)':11.05}
  assert(ratio>=4.5&&Math.abs(ratio-expected[color])<=.01,[color,ratio])
  return ratio
}

async function unchanged(page,saturated){
  return page.evaluate(saturated=>{
    const p=captionProbe,s=walk.sound.service,prior=p.snapshot(),observer=new MutationObserver(()=>{})
    const gl=WebGL2RenderingContext.prototype,restore=[]
    const result={mutations:0,uploads:0,fonts:0}
    const fonts=()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('.woff')).length
    const before=fonts()
    for(const node of document.querySelectorAll('#cc-band,.cc-log'))
      observer.observe(node,{childList:true,attributes:true,characterData:true,subtree:true})
    try{
      for(const key of ['texImage2D','texSubImage2D','bufferData','bufferSubData']){
        const original=gl[key]
        gl[key]=function(...args){result.uploads++;return original.apply(this,args)}
        restore.push(()=>gl[key]=original)
      }
      for(let i=1;i<=10;i++){
        p.clock(prior.now+i*40)
        if(saturated)s.commit(s.pose)
        else p.emit('A','update')
      }
      result.mutations=observer.takeRecords().length
      result.fonts=fonts()-before
      return result
    }finally{
      observer.disconnect()
      for(const undo of restore)undo()
    }
  },saturated)
}

export async function budget({page,frame,save}){
  for(const site of ['Q','L']){
    await reset(page)
    if(site==='L')assert.equal((await frame('library',0,()=>page.evaluate(visit,true))).level,2)
    const shot=(name,ms,fn)=>frame(site+'-'+name,ms,fn)
    const pair=await shot('pair',0,()=>page.evaluate(()=>{
      const p=captionProbe
      p.emit('A')
      p.describe('dog',{category:'bark'})
      p.emit('dog','start',{bus:'effects',textKey:undefined})
    }))
    assert.equal(pair.active.length,2)
    const known=await shot('known',40,()=>page.evaluate(()=>{
      captionProbe.knowledge('A','Alex')
      textProbe.configure({locale:'fr-CA'})
    }))
    assert.equal(known.active[0].name,'Alex')
    await shot('large',80,()=>page.evaluate(()=>textProbe.configure({text:1.5,subtitle:2})))
    const behind=await shot('behind',120,()=>page.evaluate(()=>{
      captionProbe.outside(true)
      captionProbe.emit('A','update',{forward:-4,position:{x:0,y:0,z:4}})
      captionProbe.describe('B',{addressee:'other'})
      captionProbe.emit('B')
    }))
    assert.equal(behind.active[0].sector,4)
    const ratios=[]
    let time=120
    for(let i=0;i<behind.pages;i++){
      for(const background of ['white','black']){
        const row=await shot(background+i,time,()=>page.evaluate(color=>{
          document.querySelector('#cc-band').style.backgroundColor=color
        },background))
        for(const line of row.lines){
          for(const color of new Set([line.color,line.arrowColor,...line.parts.map(p=>p.color)].filter(Boolean)))
            ratios.push({i,background,color,ratio:contrast(color,line.background),arrow:color===line.arrowColor})
        }
      }
      time+=1200
    }
    for(const bg of ['white','black']){
      const group=ratios.filter(r=>r.background===bg)
      assert.equal(new Set(group.map(r=>r.color)).size,3)
      assert(group.some(r=>r.arrow))
    }
    await page.evaluate(()=>document.querySelector('#cc-band').style.removeProperty('background-color'))
    if(site==='L'){
      for(const [name,action,key] of [['open','down','e'],['repeat','down','e'],['release','up','e'],['return','press','Escape']]){
        const row=await shot(name,time,()=>page.keyboard[action](key))
        assert.equal(row.ui.owner,name==='return'?'play':'lift')
        assert.equal(row.level,2)
        assert(row.text?.trim()&&row.active.length===3)
        time+=40
      }
    }
    await reset(page)
    await page.evaluate(()=>{
      captionProbe.emit('A')
      captionProbe.describe('dog',{category:'bark'})
      captionProbe.emit('dog','start',{bus:'effects',textKey:undefined})
    })
    await page.evaluate(()=>captionProbe.settled())
    const idle=await unchanged(page,false)
    await reset(page)
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    const selected=await page.evaluate(async()=>{
      const p=captionProbe,{engine,service:s}=walk.sound
      const handles=[],asset=engine.ctx.createBuffer(1,engine.ctx.sampleRate,engine.ctx.sampleRate)
      let candidates=[]
      const remove=s.setPolicy(list=>{
        candidates=list.filter(e=>e.owner==='probe-ui').map(e=>e.key).sort()
        return candidates
      })
      const pose=s.pose
      s.batching=true
      try{
        for(let i=0;i<49;i++){
          const key='slot'+String(i).padStart(2,'0'),urgent=i>=16&&i<32
          p.describe(key,urgent?{category:'glass'}:{addressee:i<16?'player':'other'})
          const h=s.register('probe-ui',key,{asset,bus:urgent?'effects':'speech',
            textKey:urgent?undefined:'subtitles-and-captions.speech.arrival'})
          handles.push(h)
          h.start({loop:true})
        }
      }finally{s.commit(pose)}
      window.finishSlots=()=>{
        s.batching=true
        try{for(const h of handles)h.dispose();remove()}finally{s.commit(pose)}
      }
      return candidates
    })
    assert.equal(selected.length,49)
    await page.waitForFunction(()=>captionProbe.snapshot().active.length===48)
    const full=await shot('full',0)
    const keys=await page.evaluate(()=>walk.sound.service.activeCues().map(e=>e.key).sort())
    assert.deepEqual(keys,selected.slice(0,48))
    assert.equal(full.recent.length,48)
    assert.equal(full.active.filter(e=>e.direct).length,16)
    assert.equal(full.active.filter(e=>e.urgent).length,16)
    assert.equal(full.active.filter(e=>!e.direct&&e.channel==='speech').length,16)
    assert.equal(await page.locator('.cc-log>div').count(),48)
    assert(full.lines.length&&full.lines.length<=3)
    const busy=await unchanged(page,true)
    save(site+'-budget',{ratios,keys,selected,idle,busy})
    for(const sample of [idle,busy])assert.deepEqual(sample,{mutations:0,uploads:0,fonts:0})
    await page.evaluate(()=>{finishSlots();delete window.finishSlots;captionProbe.reset()})
    await page.click('#audio')
  }
}
