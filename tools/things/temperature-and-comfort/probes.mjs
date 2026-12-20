// Shared by the running game and the focused Node tests. No external bindings.
export function normals(qa){
  const rows=[
    [-10.3,-10.3,-5.6,.1,6.2,11.5,13.7,12.7,8.7,3.4,-1.6,-6.3],
    [-2.3,-1.4,4.1,11.6,19,24.1,26.6,25.5,21.6,14.1,6.8,.7],
    [85.2,82.5,83.2,83.7,87.3,87.6,95.6,96.3,95.9,91.7,86.7,85.1],
    [75.3,67.4,61.1,55.4,53.4,55.5,55.5,57,55.8,60.5,66.5,76.7]
  ]
  qa.setDraw(.5)
  const result=[]
  for(let m=0;m<12;m++)for(const i of [0,1]){
    const s=qa.curve(Date.UTC(2026,m,15,i?20:11))
    if(s.weight!==0||s.celsius!==rows[i][m]||s.humidityPct!==rows[i+2][m])throw Error(JSON.stringify(s))
    result.push([s.from.date,s.celsius,s.humidityPct])
  }
  return result
}

export function extremes(qa){
  const checks=[]
  const sample=qa.current()
  function check(t,r,v,w,h,e,d){
    const s=qa.derive({...sample,celsius:t,humidityPct:r,wind:[v/3.6,0]})
    for(const [key,value] of Object.entries({windChill:w,humidex:h,vapourHPa:e,dewPointC:d,apparent:w??h??t})){
      if(value===undefined)continue
      if(value===null?s[key]!==null:!Number.isFinite(s[key])||Math.abs(s[key]-value)>.0001)
        throw Error(key+' '+s[key]+' vs '+value)
    }
    checks.push([t,r,v,s.windChill,s.humidex,s.vapourHPa,s.dewPointC])
  }
  check(0,0,0,null,null,0,null)
  check(0,0,1,-.318,null)
  check(0,0,5,-1.589424,null)
  check(-70,100,90,-110.762252,null,.004525,-70)
  check(.001,100,90,null,null)
  check(19.999,100,0,null,null)
  check(20,50,0,null,null,11.674157)
  check(20,1180/(6.112*10**(150/257.7)),0,null,21,11.8)
  check(20,100,0,null,27.415730,23.348314,20)
  check(70,0,0,null,null,0,null)
  check(70,100,0,null,237.075205,310.735370,70)
  return checks
}
