import {create,type Kind,type Routes,type Mount} from './index.ts'
export const origin={x:-23.46,y:6.788,z:38.45}
export function fixture(){
  const fire=create()
  const mounts:Mount[]=[]
  function add(kind:Kind,height:number,z:number,circuit='porter',depth=.04){
    const id='porter/'+circuit+'/'+kind
    const point={x:origin.x-.1+depth,y:origin.y+height,z:origin.z+z}
    const m={id,kind,building:43250626,level:2,parent:'qa-stand',circuit,point,base:{...point,y:origin.y},yaw:Math.PI/2}
    mounts.push(m);fire.mount(m)
  }
  add('double',1.15,0);add('bell',2.3,0);add('strobe',2.3,.30);add('horn',2.3,-.30)
  add('detector',2.46,0,'porter',.134)
  add('horn',2.3,0,'control',-.024)
  let blocked=false
  const graph:Routes={
    people:['A','B'].map((id,i)=>({id,x:i?-4.8:-3.2,z:i?1:-1,seated:!i,mobile:true,outside:false})),
    nodes:[-1,1].flatMap(z=>[{id:'exit'+z,x:0,z,links:[],exit:'hold'+z},{id:'hold'+z,x:4,z,links:[]}]),
    open:(a,b,r)=>a.z===b.z&&!(blocked&&r.id==='B')&&(!b.id.startsWith('hold')||a.x>=0),
    move:()=>{}
  }
  fire.setRoutes('porter',graph)
  return {fire,mounts,graph,block(value:boolean){blocked=value}}
}
