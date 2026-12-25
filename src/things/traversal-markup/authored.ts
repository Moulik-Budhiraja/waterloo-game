import type {Point} from './index.ts'
type Example=
  |{kind:'ladder',width:number,rungs:number[],top:number,missing:number[]}
  |{kind:'fence'|'rail',width:number,height:number,radius:number,spiked:boolean}
  |{kind:'branch',axes:[Point,Point][],radius:number}
  |{kind:'ground',length:number,width:number,clear:number}
  |{kind:'lean',height:number,width:number}
  |{kind:'hide',width:number,depth:number,height:number,closed:boolean}
  |{kind:'water-entry',width:number,surface:number,bed:number|null,frozen:boolean}

export function authored(e:Example){
  for(const n of Object.values(e))if(typeof n==='number'&&!Number.isFinite(n))throw Error('nonfinite profile')
  if('width' in e&&e.width<=0)throw Error('empty span')
  for(const key of ['height','depth','length','top'] as const)
    if(key in e&&Number(Reflect.get(e,key))<=0)throw Error('empty extent')
  if('radius' in e&&!(e.radius>0||e.kind==='fence'&&e.radius===0))throw Error('invalid radius')
  switch(e.kind){
    case 'ladder':{
      const rung=e.rungs.flatMap((y,i)=>{
        if(!(y>(e.rungs[i-1]??0)&&y<e.top))throw Error('unordered rung')
        const pair=[.25,.75].map(f=>[f*e.width,y,0])
        return e.missing.includes(i)?[]:[{i,y,hands:pair,shoes:pair,ends:[[0,y,0],[e.width,y,0]]}]
      })
      return {rung,links:rung.flatMap(({i},j)=>rung[j-1]?.i===i-1?[[i-1,i]]:[]),
        rails:[0,e.width].map(x=>[[x,0,0],[x,e.top,0]]),mounts:[0,e.top].map(y=>[e.width/2,y,.3])}
    }
    case 'rail':case 'fence':{
      const crown=e.height+e.radius
      return {hazard:e.spiked,crown,path:[[-e.width/2,crown,0],[e.width/2,crown,0]],radius:e.radius,
        directions:e.spiked||e.width<.6?[]:[1,-1].map(side=>({side,stance:[0,0,side*(.3+e.radius)],
          hands:[-.2,.2].map(x=>[x,crown,0]),exit:[0,0,-side*(.3+e.radius)]}))}
    }
    case 'branch':{
      for(const axis of e.axes){
        if(axis.length!==2||axis.some(p=>p.length!==3||!p.every(Number.isFinite))||
          axis[0].every((x,i)=>x===axis[1][i]))throw Error('invalid branch')
      }
      const nodes=e.axes.map((axis,i)=>({i,axis,radius:e.radius,attachment:axis[0],load:null}))
      return {nodes,links:nodes.flatMap(a=>nodes.filter(b=>a.i<b.i&&a.axis.some(p=>b.axis.some(q=>
        Math.hypot(...q.map((x,i)=>x-p[i]))<=.001))).map(b=>[a.i,b.i]))}
    }
    case 'ground':return {lie:e.length>=1.8&&e.width>=.6&&e.clear>=.6?
      {center:[0,0,0],size:[1.8,.6,.6],head:[1,0,0]}:null,seat:e.length>=.6&&e.width>=.6?[0,0,0]:null}
    case 'lean':return {point:[0,e.height/2,0],interval:[0,e.height],normal:[0,0,1],stance:[0,0,.3]}
    case 'hide':return {volume:[e.width,e.height,e.depth],entry:[0,0,.3],exit:[0,0,.3],
      poses:[.58,1.74].map(height=>({height,margin:e.height-height,
        clear:!e.closed&&Math.min(e.width,e.depth)>=.58&&height<=e.height}))}
    case 'water-entry':{
      const depth=e.bed===null?null:Math.max(0,e.surface-e.bed)
      return {depth,status:e.frozen?'covered':depth===null?'unknown':depth?'clear':'dry',
        shore:[[-e.width/2,e.surface,0],[e.width/2,e.surface,0]],dry:[0,e.surface,-.3],wet:[0,e.surface,.3],
        inward:[0,0,1],surface:e.surface,bed:e.bed}
    }
    default:throw Error('unknown example')
  }
}
