// Street-facing tenant lettering in the shared, precomputed atlas.
export function streetMark(g,t,w,{fitted,base,ink,rect}){
  const fit=(text,x,y,size,width,color,font='Inter')=>
    fitted(text,x*w,y,'bold '+size+'px "'+font+'"',width*w,color)
  if(t==='Tim Hortons'){
    g.save()
    g.translate(0,-1)
    g.shadowColor='#29130e66'
    g.shadowOffsetX=1
    g.shadowOffsetY=3
    g.shadowBlur=1.3
    fit(t,.5,55,91,.948,ink,'Brush Script MT')
    g.restore()
  }else if(t==='PETRO-CANADA'){
    g.save()
    g.translate(w*.5,40)
    g.scale(Math.min(1,w/90),1)
    const leaf=[[0,-35],[7,-23],[13,-25],[11,-6],[20,-16],[22,-11],[33,-12],
      [29,-2],[34,0],[17,14],[20,20],[1,18],[1,28],[0,28]]
    g.beginPath()
    for(const [x,y] of leaf)g.lineTo(x,y)
    for(const [x,y] of leaf.reverse())g.lineTo(-x,y)
    g.closePath()
    g.fillStyle='#d5292f'
    g.fill()
    g.restore()
    rect(0,68,w,32,'#d5292f')
    fit(t,.5,84,17,.91,'#fff','Barlow Condensed')
  }else if(t==='Convenience Store'){
    rect(0,0,w,100,base)
    fit('Convenience',.5,36,56,.91,ink,'Georgia')
    fit('STORE',.5,77,31,.484,ink)
  }else return false
  return true
}
