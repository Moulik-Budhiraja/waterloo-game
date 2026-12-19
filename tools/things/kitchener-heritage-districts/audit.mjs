export function audit(r){
  function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({actual:a,expected:b}))}
  const rows=r.records
  eq(rows.length,1359)
  eq(rows.filter(a=>a.conflict).map(a=>a.id),[150,184,198,225,260,486,525,584,595,630,672,752,1105,1231,1803,2235,2236])
  eq(['PART V','PART IV AND V','LISTED','PART IV','INTENT TO DESIGNATE'].map(c=>rows.filter(a=>a.raw.CATEGORY===c).length),[1027,7,175,149,1])
  eq(rows.filter(a=>a.partV&&!a.raw.HERITAGE_ADDRESS).length,35)
  eq(rows.filter(a=>a.partV&&a.partIV).map(a=>a.id),[33,621,1754,1812,1893,1902,1942])
  eq(r.districts.map(d=>{
    const a=rows.filter(p=>p.district===d.id)
    for(const [i,path] of d.rings.entries())for(const [x,z] of path)
      eq(r.districtsAt(x/100,z/100).some(a=>a.id===d.id),i===0)
    return [d.id,d.rings.length,d.rings.flat().length,a.length,a.filter(p=>p.raw.PRESENT_USE==='SINGLE DETACHED').length,
      ...['A','B','C','D',null].map(c=>a.filter(p=>p.raw.DISTRICT_SIGNIFICANCE===c).length)]
  }),[[3763,2,155,112,86,17,0,0,0,95],[3764,1,113,303,144,41,113,111,26,12],
    [3766,16,314,386,208,34,0,0,0,352],[3765,1,72,233,208,10,0,0,0,223]])
  for(const a of rows){
    for(const n of a.buildings)eq(r.forBuilding(n).includes(a),true)
    for(const s of a.aliases)eq(r.byAddress('Kitchener',s).includes(a),true)
    eq(a.review,a.conflict||a.distance<=8)
  }
  eq(r.byAddress('Kitchener','57 Courtland Avenue West').map(a=>a.id),[2236])
  eq(r.byAddress('Waterloo','27 Mansion St'),[])
  eq(r.property(486).partV,true)
  return rows.filter(a=>a.conflict).map(a=>[a.id,a.raw.HERITAGE_ADDRESS,a.reason])
}
