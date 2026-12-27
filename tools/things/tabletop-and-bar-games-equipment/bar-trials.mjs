import {Bar,barStock} from '../../../src/things/tabletop-and-bar-games-equipment/bar.ts'
function check(ok,label){if(!ok)throw Error(label)}
export function barTrials(n,hz){
 const events=[],result=[]
 let b,p,serial=0,blocked=false
 const shot=label=>result.push({label,state:structuredClone(b.state)})
 function fresh(kind,setup=()=>{}){
  b?.dispose()
  const s=barStock('fixture',kind)
  setup(s)
  b=new Bar(s,()=>!blocked)
  b.subscribe(e=>events.push(e))
  p=b.state.pieces[0];b.advance(2)
 }
 function wait(test){
  for(let i=0;i<30*hz&&!test();i++)for(let j=0;j<120/hz&&!test();j++)b.advance(1/120)
  check(test(),JSON.stringify(p))
 }
 function release(pos,v=[0,0,0],id=p.id){
  check(b.reserve('P',id,++serial),'reserve')
  b.advance(.05);b.advance(.15);b.advance(.1);check(b.drive('P'),'drive')
  b.advance(.25);check(b.launch('P',serial,pos,v),'launch')
 }
 if(n===3)for(const kind of ['bristle','electronic']){
  fresh(kind);shot(kind+'-start')
  check(b.reserve('P',p.id,++serial),'access')
  b.advance(.19);blocked=true;b.advance(.01);blocked=false;b.advance(.2)
  check(p.status==='stored'&&events.at(-3).phase==='cancelled','blocked')
  for(const y of [.103,0,.107]){
   fresh(kind)
   const from=events.length
   release([0,1.73+y,.01],[0,0,-5])
   wait(()=>events.slice(from).some(e=>['lodged','wire'].includes(e.phase)))
   if(y===.107){
    check(p.status==='free'&&p.v[2]>0,'bounce');shot(kind+'-wire');continue
   }
   check(p.hit?.ring===(y?'triple':'inner')&&p.hit.sector===(y?20:0)&&p.pos[2]===-.008,'face')
   check(events.slice(from).filter(e=>e.phase==='lodged').length===1,'attach')
   check(events.slice(from).filter(e=>e.phase==='pulse').length===Number(kind==='electronic'),'power')
   shot(kind+(y?'-triple':'-bull'))
   b.advance(1)
   if(y){
    release([0,1.833,.17],[0,0,-5],'dart-1')
    wait(()=>events.slice(from).some(e=>e.phase==='obstructed'))
    check(p.status==='lodged','blocked by shaft')
    b.advance(.25)
   }
   check(b.reserve('P',p.id,++serial),'pluck');b.advance(.2)
   check(p.status==='held'&&p.pos[2]>.001&&events.slice(from).filter(e=>e.phase==='retrieved').length===1,'retrieve')
   shot(kind+(y?'-pluck':'-centre-pluck'))
  }
  fresh(kind);b.state.power=false
  const from=events.length
  release([0,1.833,.01],[0,0,-5]);wait(()=>p.status==='lodged')
  check(!events.slice(from).some(e=>e.phase==='pulse'),'unpowered')
  shot(kind+'-off');b.loseSupport()
  check(b.state.pieces.filter(q=>q.status==='free').length===1&&p.status==='free'&&!p.hit&&!p.holder,'detach');shot(kind+'-removed')
 }
 if(n===4){
  for(const x of [1.679,1.68,1.78]){
   fresh('shuffleboard',s=>{s.pieces[0].pos=[x,.811,0]})
   release([x,.811,0]);wait(()=>p.status!=='free')
   const m=b.read(p)
   check(m&&Math.abs(m.lines[2]-(x*1000-1679))<.001&&Math.abs(m.overhang-(x===1.78?9:0))<.001,JSON.stringify({m,p}))
   shot('line-'+x)
  }
  fresh('shuffleboard',s=>{s.pieces[1].pos=[0,.811,0]})
  shot('lane-start');release([-.2,.811,0],[1,0,0])
  const other=b.state.pieces[1]
  wait(()=>other.v[0]>0)
  check(p.v[0]<1&&other.pos[0]>0,'collision')
  shot('collision')
  fresh('shuffleboard',s=>{s.pieces[0].pos=[0,.811,.285]});release([0,.811,.285]);wait(()=>p.status!=='free')
  check(p.status==='felt'&&Math.abs(p.pos[1]-.751)<.001&&!b.read(p),'gutter');shot('gutter')
 }
 b.dispose();return {events,result}
}
