import {id,requireField as check} from '../sound-asset-pipeline/rights.mjs'
import {packMusic} from './pages.mjs'

// The public projection belongs inside the signed production record.
// Only the named public fields cross the boundary into release products.
const moods=['calm','bright','wistful','tense','urgent','triumphant','sombre','playful']
const label=s=>typeof s==='string'&&s.length&&s===s.trim().normalize()&&!/\p{Cc}/u.test(s)
const sorted=a=>Array.isArray(a)&&a.length&&a.every((x,i)=>id(x)&&(!i||a[i-1]<x))
export function publication(records,preview,release,proof){
  const entries=records.map(record=>{
    const {track:key,work,revision,brief,production:p}=record
    const need=(field,ok)=>check(key,field,ok)
    const {from,until}=preview.staged.find(s=>s.track===key)
    const {title,artist,genre,languages,instruments,energy,theme,role,tags,stations,variants,moods:feel}=p.public
    need('display',label(title)&&label(artist)&&id(genre)&&id(theme)&&id(role))
    need('languages',languages.length&&Intl.getCanonicalLocales(languages).join()===languages.join())
    need('facets',sorted(instruments)&&sorted(tags)&&(!stations.length||sorted(stations))&&
      Number.isInteger(energy)&&energy>=1&&energy<=5&&feel.length>=1&&feel.length<=3&&
      new Set(feel).size===feel.length&&feel.every(m=>moods.includes(m)))
    const groups=JSON.parse(Buffer.from(proof.get(p.groups)).toString())
    const routes=[],assets=new Set(),credits=new Set()
    const cuts=variants.map(({consumer,use,cut,loop,combination,clips})=>{
      need('brief route',consumer===brief.requester&&use===brief.use&&['clean','full','backing'].includes(cut))
      need('selection',(!loop||id(loop))&&(!combination||id(combination))&&clips.length>=1&&clips.length<=8)
      if(!routes.some(r=>r.cut===cut))routes.push({consumer,use,cut})
      const group=groups.find(g=>g.name===cut)
      need('approved cut',group)
      const parts=clips.map(({assetId,scope,language,spoken,rights})=>{
        const asset=group.assets.find(a=>a.assetId===assetId&&!a.unavailable&&a.region===(loop??null))
        need('approved asset',asset&&languages.includes(language)&&id(rights))
        const rows=release.manifest.deliveries.filter(d=>d.assetId===assetId&&d.revision===revision)
        need('delivery',rows.length&&rows.every(d=>d.areas.includes(scope)&&d.status==='reviewed'))
        const frames=Math.max(...rows.map(d=>d.chunk[1]))
        need('captions',Array.isArray(spoken)&&spoken.every(c=>Number.isSafeInteger(c.start)&&
          Number.isSafeInteger(c.end)&&c.start>=0&&c.end>c.start&&c.end<=frames&&label(c.text)))
        const {lufs,dbtp:peak}=asset.whole.find(r=>r.decoder==='chrome'&&r.format==='mp3').meter
        assets.add(assetId)
        for(const d of rows)for(const source of d.sources)credits.add(source)
        return {assetId,scope,language,rights,revision,lufs,peak,frames,stem:asset.stem==='mix'?undefined:asset.stem,
          spoken:spoken.map(({start,end,text})=>({start,end,text}))}
      })
      need('approved mix',combination?JSON.stringify(parts.map(c=>c.stem))===JSON.stringify(group.allowed):
        parts.length===1&&!parts[0].stem)
      return {consumer,use,cut,loop,combination,clips:parts}
    })
    need('clean mix',cuts.some(c=>c.cut==='clean'&&!c.loop&&!c.combination))
    const summary={id:key,revision,work,title,artist,genre,languages,instruments,energy,theme,role,tags,stations,
      moods:feel,tempo:brief.tempo,routes,assets:[...assets].sort(),start:from,end:until===Infinity?null:until}
    const track={id:key,revision,credits:[...credits].sort(),variants:cuts,grid:p.timeline.beats,
      sections:p.timeline.sections.map(({id,start,end})=>({id,start,end})),markers:[...p.timeline.entries,...p.timeline.exits].sort((a,b)=>a-b)}
    return {summary,track}
  })
  return packMusic(release.manifest.revision,entries)
}
