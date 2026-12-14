// Merge the classroom inventory with labels segmented from the plans.
// The schedule lists the number and type of places, never their layout.
// A rectangle is retained only if there is enough space for that capacity.
import {field,spaces} from './spaces.mjs'
import inventory from './inventory.json' with {type:'json'}

const adjustments={
  B1:{271:{fan:true}},
  B2:{350:{box:[-220.196,85.42,-209.635,95.684],a:-1,rows:2,level:3}},
  EV1:{
    132:{level:1,box:[-24.651,-7.301,-15.845,2.261],a:0,rows:6},
    350:{level:3,box:[-26.317,-7.4,-15.223,2.241],a:-1,rows:6},
    225:{level:2,rows:4}
  },
  EV2:{2002:{level:2,box:[-.213,-5.668,10.717,6.331],a:0,rows:7}},
  EV3:{1408:{fan:true}},
  ML:{
    242:{box:[-13.96,21.12,-5.978,27.85],a:1,level:2,rows:4},
    246:{box:[4.06,21.12,13.952,27.85],a:-1,level:2,rows:6},
    349:{box:[-16.01,21.12,-5.975,27.85],a:1,level:3,rows:7},
    354:{box:[4.06,21.12,11.677,27.85],a:-1,level:3,rows:5}
  },
  PAS:{
    1229:{level:1,box:[.02,-24.77,12.64,-13.86],a:1},
    1241:{level:1,box:[25.32,-24.771,37.59,-13.831],a:0},
    2083:{fan:true},2084:{fan:true},2085:{fan:true},2086:{fan:true}
  },
  RCH:{
    101:{fan:true},301:{fan:true},302:{fan:true},
    103:{a:-1,rows:10,rise:.563},105:{a:1,rows:9,rise:.563},106:{a:1},109:{a:1},
    110:{a:1,rows:9,rise:.563},112:{a:-1,rows:10,rise:.563},
    204:{a:1,rows:7,rise:.648},205:{a:2},206:{a:2},207:{a:1},208:{a:1},209:{a:1},
    211:{a:-1,rows:9,rise:.811},212:{a:0},305:{a:1,rows:7,rise:.584},
    306:{a:1},307:{a:-1,rows:10,rise:.758},308:{a:1},309:{a:1,rows:7,rise:.584}
  }
}

export function classrooms(ref,n,box,marks,candidates){
  const inventoryHere=inventory[ref]
  if(!inventoryHere||ref==='STC')return []
  const all=candidates??spaces(field(box,marks),marks)
  const topics=[]
  for(const [id,[capacity,layout]] of Object.entries(inventoryHere)){
    const rule=adjustments[ref]?.[id]||{}
    if(rule.fan||rule.level!==undefined&&rule.level!==n)continue
    const found=all.filter(q=>q.id===id&&q.box).sort((a,b)=>b.score-a.score)[0]
    if(!found&&!rule.box)continue
    if(found?.issue&&!rule.box)continue
    const [x,z,u,v]=rule.box||found.box
    if((u-x)*(v-z)/capacity<.68||Math.min(u-x,v-z)<2.83)continue
    const doors=(found?.doors||[]).map(([i,yaw])=>[...marks.doors[i].slice(0,2),yaw])
    const angle=rule.a??(u-x>v-z?1:0)
    topics.push({id,capacity,layout,box:[x,z,u,v],doors,a:angle,rows:rule.rows,rise:rule.rise})
  }
  return topics
}
