// Real centre intersections are read independently from the GPU mask.
export async function survey(page,id,setup,save,check){
  const rows=[]
  for(let i=0;i<25;i++){
    const v=setup.wide.slice()
    v[3]+=(i-12)*.08
    const data=await page.evaluate(async pose=>{
      glareQA.setEye(pose)
      await glareQA.ready()
      const shot=await solar.shot()
      shot.hit=glareQA.hit()
      return shot
    },v)
    const row=save(id+'-sweep-'+i,data)
    rows.push(row)
    const s=row.layers[0]
    console.log(id,i,row.pixel,row.hit?.code,s.material,s.sourcePixel)
  }
  if(id==='G'){
    const glass=i=>rows[i].layers[0].material[1]>0
    check(!glass(7)&&glass(8)&&glass(12)&&!glass(13),'glazing boundaries')
  }else{
    check(rows.some(r=>r.layers[0].sourcePixel[0]>0),'lit snow')
    check(rows.some(r=>r.layers[0].material[1]<0&&r.layers[0].sourcePixel[0]===0),'shade')
  }
  const full={eye:[0,1,0],normal:[0,1,0],sun:[0,1,0],snow:0,glass:1,roughness:.5,transmission:1,coverage:1,Y:.72}
  const values=id==='G'?[.4,.1,0,0,0,.4]:[0,.09,.18,.29,0]
  const measured=rows[12].hit
  for(const [i,expected] of values.entries()){
    const sample={...full}
    if(id==='G'){
      // Reflect the measured eye in the pane, then express the entire
      // basis relative to that light. The normal bisects sun and eye.
      const half=Math.acos(Math.max(0,Math.min(1,measured.incidence)))
      const t=2*half-(i<=2?i*1.375*Math.PI/180:0)
      sample.normal=[Math.sin(half),Math.cos(half),0]
      sample.eye=[Math.sin(t),Math.cos(t),0]
      if(i===3)sample.coverage=0
      if(i===4)sample.glass=0
    }else{
      sample.snow=i<3?1:i===3?.5:0
      sample.glass=Number(i===3)
      sample.Y=[.18,.45,.72,.72,.72][i]
    }
    const data=save(id+'-test-'+i,await page.evaluate(sample=>{
      glareQA.forceSource({gain:1})
      glareQA.forceSurface(sample)
      try{return solar.readAfterDraw()}finally{glareQA.forceSource()}
    },sample))
    const raw=data.layers[0].sourcePixel.slice(0,3)
    console.log(id,'sample',i,raw,data.gpu)
    check([...raw,...data.gpu].every(v=>expected?Math.abs(v-expected)<.003:v===0),id+' reflection '+i)
  }
  await page.evaluate(()=>solar.eye('near'))
  save(id+'-restored',await page.evaluate(()=>solar.shot()))
}
