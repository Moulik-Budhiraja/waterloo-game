import {publication} from './publication.mjs'
import {compile} from '../sound-asset-pipeline/catalogue.mjs'
import {verifyMastering} from '../sound-asset-pipeline/approval.mjs'
import {requireField as check,sha,json} from '../sound-asset-pipeline/rights.mjs'
import {stageMusic} from './review.mjs'
import {listening} from '../sound-asset-pipeline/master.mjs'
import {grid,level} from './edit.mjs'

// Bind the private authoring review to the exact per-file reviews before
// merging. Even isolated compile() skips mastering, so check each row here.
export function stageEdits(records,proof,now,{bank,files,deliveries,fixture=false}){
  const preview=stageMusic(records,proof,now,{fixture})
  const remaining=new Set(deliveries)
  const index=[]
  for(const {work,track,revision,production,sources} of records){
    const owner=work+'/'+track+' r'+revision
    const need=(field,ok)=>check(owner,field,ok)
    const bytes=proof.get(production?.groups)
    need('grouped proof',bytes&&sha(bytes)===production.groups)
    grid(production.timeline)
    const groups=JSON.parse(Buffer.from(bytes).toString())
    const review=preview.staged.find(r=>r.track===track)
    const approved=new Set(production.reviews)
    need('reviewed edits',approved.size>0&&approved.size===production.reviews.length)
    const assets=[]
    for(const group of groups){
      need('group identity',group.track===track&&group.revision===revision&&Number.isFinite(group.db))
      for(const asset of group.assets){
        if(asset.unavailable)continue
        const rows=deliveries.filter(d=>d.assetId===asset.assetId)
        need(asset.assetId+' complete chunk list',rows.length>0&&rows.length===asset.chunks.length)
        const loop=production.timeline.loops.find(l=>l.id===asset.region)
        const frames=loop?loop.end-loop.start:production.timeline.end
        need(asset.assetId+' region',asset.region===null||loop)
        const formats=new Set(rows.map(d=>d.mastering.recipe.format))
        for(const format of formats)for(const decoder of ['chrome','ffmpeg']){
          const report=asset.whole.find(r=>r.format===format&&r.decoder===decoder)
          need(asset.assetId+' '+format+' '+decoder,report?.meter.frames===frames)
          level(rows[0].category,report.meter)
          if(!fixture)need(asset.assetId+' listening',listening(report.listening,report.digest))
          if(loop&&decoder==='chrome')need(asset.assetId+' loop render',report.renders?.length===2&&report.renders.every(r=>
            r.joins===7&&r.exact.frames===8*frames&&r.exact.error<=.00001&&
            Math.abs(r.other.frames-8*frames*44100/48000)<=1&&r.other.error<=.001&&r.other.offsets.every(x=>x===0)))
        }
        const expected=new Set(asset.chunks.map(c=>json(c)))
        for(const d of rows){
          need(d.path+' signed delivery',remaining.delete(d)&&approved.delete(d.reviewDigest)&&
            d.revision===revision&&d.owner==='original-music-pipeline'&&d.status==='reviewed'&&
            d.category===d.bus&&d.kind==='bed'&&d.set==='single'&&!d.conditions.includes('likely')&&
            d.parents.every(p=>sources.some(s=>s.id===p))&&expected.delete(json({chunk:d.chunk,mastering:d.mastering})))
          need(d.path+' rights window',review.until===Infinity||Date.parse(d.expires)<=review.until)
          verifyMastering(d)
          if(!d.chunk[0]&&!loop)continue
          const previous=rows.filter(a=>a.chunk[1]===(d.chunk[0]||frames))
          need(d.path+' predecessor',previous.length)
          for(const a of previous){
            const e=d.mastering.boundaries.find(b=>b.frame===d.chunk[0]&&b.left===a.digest&&b.right===d.digest)
            need(d.path+' transition from '+a.path,e&&e.previousMaster===a.master&&e.master===d.master&&
              e.error>=0&&e.error<=.00001&&e.markers&&e.transition&&Number.isFinite(e.peak)&&e.peak<=-2&&
              ['chrome','ffmpeg'].every(k=>e[k].channels.length===2&&e[k].channels.every(c=>c.pass))&&
              (fixture||listening(e.listening,d.digest)))
          }
        }
        assets.push(asset.assetId)
      }
    }
    need('clean mix',groups.some(g=>g.name==='clean'&&g.assets.some(a=>a.stem==='mix'&&a.region===null&&!a.unavailable)))
    need('unmatched review',!approved.size)
    index.push({track,work,revision,assets:assets.sort()})
  }
  check('music','unreviewed delivery',!remaining.size)
  const catalogue={fixture,sources:[...bank.sources,...records.flatMap(r=>r.sources)],deliveries:[...bank.deliveries,...deliveries]}
  const release=compile(catalogue,files,{proof,now,fixture,view:fixture})
  const music=fixture&&records.every(r=>!r.production.public)?undefined:publication(records,preview,release,proof)
  return {catalogue,release,music,reverse:preview.reverse,index:{release:release.manifest.revision,tracks:index.sort((a,b)=>a.track<b.track?-1:1)}}
}
