export const pose=(x=0,y=0,z=0)=>({center:[x,y,z],rotation:[0,0,0,1]})
export const box=(id,center,size)=>({...pose(),type:'box',id,center,size,kind:'solid'})
export function chair(){
  const sockets=[]
  function socket(id,center,size=[.01,.01,.01],part='frame'){sockets.push({...pose(),id,center,size,part});return id}
  const bearings=[-.25,.25].flatMap((x,i)=>[-.25,.25].map((z,j)=>socket('foot-'+i+'-'+j,[x,0,z])))
  socket('seat',[0,.45,0],undefined,'seat')
  socket('left',[-.1,0,.35]);socket('right',[.1,0,.35])
  socket('approach',[0,1,.75],[.5,2,1]);socket('body',[0,.75,.125],[.5,1.5,.75])
  socket('a',[-.25,.45,0]);socket('b',[.25,.45,0])
  const parts=['frame','seat'].map((id,i)=>({id,parent:i?'frame':null,slots:['wood'],pivot:[0,0,0],mass:3,anchor:'free',
    status:'solid',intact:id,replacement:null,shapes:[i?box('board',[0,.425,0],[.5,.05,.5]):box('outer',[0,.45,0],[.5,.9,.5])]}))
  const cost={triangles:12,colourDraws:1,shadowDraws:1},outputs=[0,1,2].map(i=>'oak-l'+i+'.glb')
  const asset={version:1,item:'tables-and-chairs-home',model:'chair',reference:'fixture',origin:'floor',budget:'prop',seed:0,
    sources:[{date:'2026-12-19',url:'https://world.moulik.dev/',dimensions:[.5,.9,.5]}],inputs:[],
    variants:[{id:'oak',outputs,tint:{}}],levels:outputs.map(()=>({bounds:[.5,.9,.5],eligible:true,maxInstances:1})),
    parts,slots:[{id:'wood'}],sockets,joints:[],clips:[],
    files:Object.fromEntries(outputs.map(name=>[name,{sha256:'0'.repeat(64),bytes:1,textureBytes:0,parts:{frame:cost,seat:cost}}]))}
  const data={version:1,variant:'oak',revision:1,family:asset.item,kind:'chair',mount:'free',supports:['floor'],bearings,
    installation:[],size:[500,900,500],hands:2,dryGrams:6000,cents:4000,valuationRevision:1,
    roles:parts.map(({id})=>({id,component:id,grams:3000,profile:'wood',children:[],breakable:true,removable:id==='seat'})),
    points:[{id:'sit',verb:'sit',part:'seat',socket:'seat',handler:'sit',profiles:['adult'],entry:['approach'],exit:['approach'],
      body:'body',required:['seat','frame'],spaces:['seat'],targets:{pelvis:'seat',left:'left',right:'right',facing:'seat'}}],
    stores:[],grips:[{id:'lift',operators:[['a','b']]}],slots:[],levels:outputs.map(()=>structuredClone(sockets))}
  return {asset,data}
}
export function room(){
  return {instance:'chair-a',support:{id:'floor',pose:pose(),ancestors:[],gap:([x,y,z])=>Math.max(Math.abs(x),Math.abs(z))<=10?y:undefined},
    obstacles:[],required:['sit'],connected:true,route:()=>true}
}
