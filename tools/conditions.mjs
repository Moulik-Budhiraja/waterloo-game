const campus='https://api.open-meteo.com/v1/forecast?latitude=43.470&longitude=-80.543&current=relative_humidity_2m,visibility,snow_depth,temperature_2m,precipitation,rain,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&timeformat=unixtime'
const station='https://aviationweather.gov/api/data/metar?ids=CYKF&format=json'
const minute=60_000

function check(r,now,maxAge){
  if(![r.time,r.celsius,r.code,r.wind,r.direction,r.cloud,r.rate].every(Number.isFinite)
    ||r.time>now+minute*10||now-r.time>maxAge||Math.abs(r.celsius)>70||
    r.code<0||r.code>99||r.wind<0||r.wind>400||r.cloud<0||r.cloud>100||r.rate<0)throw Error('Invalid weather report')
  return r
}
export function current(c,now){
  if(!Number.isFinite(c.interval)||c.interval<=0||!Number.isFinite(c.precipitation)||c.precipitation<0)throw Error('Invalid precipitation')
  const rate=c.precipitation*3600/c.interval
  const optional={}
  for(const [field,value,max] of [['humidityPct',c.relative_humidity_2m,100],['visibilityM',c.visibility,200000],['snowDepthM',c.snow_depth,20]])
    if(Number.isFinite(value)&&value>=0&&value<=max)optional[field]=value
  return check({...optional,source:'Open-Meteo',time:c.time*1000,celsius:c.temperature_2m,
    code:c.weather_code,wind:c.wind_speed_10m,direction:c.wind_direction_10m,cloud:c.cloud_cover,
    // Report the rate in mm/h even when the provider uses 15-minute totals.
    rate:Math.min(rate,1000),...(rate>1000?{saturated:true}:{})},now,55*minute)
}
export function observation(c,now){
  if(c.icaoId!=='CYKF')throw Error('Unexpected station')
  const wx=c.wxString||'',snow=/SN|SG|PL/.test(wx),wet=/DZ|RA|SH/.test(wx)
  const cloud={CLR:0,SKC:0,CAVOK:0,NSC:0,FEW:20,SCT:45,BKN:80,OVC:100,VV:100}[c.cover]
  return check({source:'CYKF',time:c.obsTime*1000,celsius:c.temp,cloud,wind:c.wspd*1.852,
    direction:c.wdir==='VRB'?0:c.wdir??0,rate:wet||snow?(wx.includes('+')?6:wx.includes('-')?.4:2):0,
    code:snow?73:wx.includes('TS')?95:wet?63:/FG|BR/.test(wx)?45:cloud>=75?3:cloud>18?2:0},now,92*minute)
}

export function weatherFeed(read=fetch,now=Date.now){
  let latest=null,next=0,loading
  async function fetchReport(url,parse){
    const response=await read(url,{signal:AbortSignal.timeout(4800),headers:{'User-Agent':'Waterloo Walk/1.0'}})
    if(!response.ok)throw Error('Weather service unavailable')
    return parse(await response.json(),now())
  }
  async function update(){
    try{
      latest=await fetchReport(campus,(data,t)=>current(data.current,t))
    }catch{
      try{latest=await fetchReport(station,(data,t)=>observation(data[0],t))}
      catch{next=now()+2*minute;return}
    }
    next=now()+(latest.source==='CYKF'?5:9)*minute
  }
  return async()=>{
    if(now()>=next){
      loading??=update().finally(()=>loading=undefined)
      await loading
    }
    const clock=now(),age=latest?clock-latest.time:Infinity
    return {clock,report:age<=3*60*minute?latest:null,stale:age>(latest?.source==='CYKF'?92:55)*minute}
  }
}
