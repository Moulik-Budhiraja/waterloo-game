// Evaluated in a fresh loopback context. Expected windows use a civil-day expansion,
// independent of schedule registration, merging and the service's active reads.
export async function coverage({catalogue,n}){
 const q=window.survey,live=q.live
 const require=(ok,context)=>{if(!ok)throw Error(JSON.stringify(context))}
 const config={catalogue,clock:q.now(),storage:sessionStorage,batch:{people:[],households:[],fleet:[],edges:[]}}
 await capture.prepare({'site-probe':config},12345)
 const {time,reader:r}=q.world(),now=q.now()
 const library='waterloo-public-library-main',mall='conestoga-mall',market='kitchener-market'
 let boundaries=0,queries=0
 for(const p of catalogue.records){
  const a=live.publicView(p.id,now),b=r.publicView(p.id,now)
  require(a&&JSON.stringify(a)===JSON.stringify(b),p.id)
  if(n===8)for(const term of [p.name,...p.aliases]){
   require(live.search(term).some(q=>q.id===p.id),[term,p.id])
   queries++
  }
 }
 require(q.observe().requests===0,q.observe())
 if(n===7){
  const hq='waterloo-fire-2',at=m=>time.boundary('2026-12-14',m)
  require(r.forItem('waterloo-fire-stations').length===4&&r.forItem('kitchener-fire-stations').length===7,'fire stations')
  require(catalogue.records.filter(p=>p.category==='platform').length===19,'stations')
  require(r.access(hq,'entry',{},at(720)).allowed&&!r.access(hq,'bay',{},at(720)).allowed,'staff bay')
  require(!r.access(hq,'entry',{},at(960)).allowed&&r.bases('response','Waterloo',at(960)).some(p=>p.id===hq),'response coverage')
  const clinic=r.get('waterloo-walk-in-clinic')
  for(const item of ['medical-clinics','university-shops-plaza'])require(r.forItem(item).filter(p=>p===clinic).length===1,item)
  const venues=r.search('125 King St W','Kitchener').map(p=>p.id)
  require(venues.includes('bobby-obriens')&&venues.includes('the-hub'),venues)
  require(r.get(market)!==r.get('ion-station-kitchener-market')&&r.get('ion-station-kitchener-market').category==='platform','market')
  const day=86400000,iso=t=>new Date(t).toISOString().slice(0,10)
  for(const p of catalogue.records){
   const h=p.hours,parent=p.commonRoute?r.get(p.commonRoute).hours:null,first=Date.parse('2026-09-13')
   const dates=new Set([...Array.from({length:7},(_,d)=>iso(first+d*day)),...Object.keys(h.exceptions)])
   if(h.season)for(const d of [h.season.first,h.season.last])for(const offset of [-7,0,7])dates.add(iso(Date.parse(d)+offset*day))
   const list=date=>{
    const d=new Date(date).getUTCDay()
    return h.exceptions[date]??(h.season?.weekday===d&&(date<h.season.first||date>h.season.last)?[]:h.week[d])
   }
   const spans=date=>list(date).map(([a,b])=>[time.boundary(date,a),time.boundary(iso(Date.parse(date)+Math.floor(b/1440)*day),b%1440)])
   const open=t=>{
    const date=time.at(t).date
    if(h.exceptions[date]?.length===0)return false
    return [date,iso(Date.parse(date)-day)].some(d=>spans(d).some(([a,b])=>t>=a&&t<b))
   }
   const times=new Set()
   if(parent)for(const date of [...dates,...Object.keys(parent.exceptions)]){
    for(const pair of parent.exceptions[date]??parent.week[new Date(date).getUTCDay()])for(const m of pair){
     const t=time.boundary(date,m);times.add(t);times.add(t-1)
    }
   }
   for(const date of dates){
    const night=['bar','nightclub'].includes(p.category)
    for(const instant of [time.boundary(date,0),...spans(date).flat(),...night?[time.boundary(date,1320)]:[]]){
     times.add(instant-1);times.add(instant)
    }
   }
   for(const t of times){
    const posted=open(t),zone=p.zones.find(z=>z.kind==='public'&&(!z.phase||z.phase===p.phase))
    for(const service of p.services){
     const v=r.availability(p.id,service,t),response=p.category==='response'&&service==='response'
     const local=time.at(t)
     const common=!parent||(parent.exceptions[local.date]??parent.week[local.dayOfWeek]).some(([a,b])=>a<=local.minute&&local.minute<b)
     const allowed=response||!!zone&&posted&&common
     let late=false
     if(allowed&&['bar','nightclub'].includes(p.category)){
      const {date,minute}=time.at(t),midnight=time.boundary(date,0)
      late=minute>=1320||open(midnight-1)&&[...spans(date),...spans(iso(Date.parse(date)-day))].flat()
       .filter(x=>x>=midnight&&x<=t).every(x=>open(x)&&open(x-1))
     }
     require(v.posted===(posted||response)&&v.open===allowed&&v.late===late,[p.id,service,time.at(t),v,posted,allowed,late])
     boundaries++
    }
    for(const z of p.zones.filter(z=>z.level===0)){
     const local=time.at(t)
     const expected=(!parent||(parent.exceptions[local.date]??parent.week[local.dayOfWeek]).some(([a,b])=>a<=local.minute&&local.minute<b))&&z.kind==='public'&&(!z.phase||z.phase===p.phase)&&posted
     require(r.access(p.id,z.portal,{},t).allowed===expected,[p.id,z,t])
    }
   }
  }
 }else{
  const rects=[[1280,256,1536,512],[1024,-3328,1280,-3072],[4608,2304,4864,2560]]
  for(const [i,id] of [library,mall,market].entries()){
   const handle=await live.near(rects[i])
   try{
    require(handle.places.filter(p=>p.id===id).length===1,id)
    if(!i)for(const target of [mall,market])require(live.search(live.get(target).name).includes(live.get(target)),target)
    require(q.observe().requests===i+1&&q.observe().cells===1&&q.observe().readers===1,q.observe())
    for(const row of handle.rows)require(handle.supportY(row.id,false)===undefined,'unloaded height')
   }finally{handle.release()}
   require(!q.observe().cells&&!q.observe().readers,q.observe())
  }
  const original=window.fetch
  let failed=0
  try{
   window.fetch=(url,opts)=>String(url).includes('/sites/18_9_')?(failed++,Promise.resolve(new Response(null,{status:500}))):original(url,opts)
   const rejected=await live.near(rects[2]).then(h=>{h.release();return false},()=>true)
   require(rejected&&failed===2&&!q.observe().readers&&live.search('Kitchener Market').includes(live.get(market)),[failed,q.observe()])
  }finally{window.fetch=original}
  const retry=await live.near(rects[2])
  require(retry.places.includes(live.get(market)),'retry')
  retry.release()
 }
 q.dispose()
 require(!q.observe().cells&&!q.observe().readers,q.observe())
 return {boundaries,queries,...q.observe()}
}
