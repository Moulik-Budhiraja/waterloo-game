// Cushman & Wakefield, Vimeo 1101097790. The opening orbit moves left
// across the parking lot. The end view is completely reserved.
export const westFace=(()=>{
  const obs={
    3170:{A:[342,295],B:[955,213],C:[1235,293],D:[953,618],E:[335,430],F:[535,433],G:[534,602],H:[334,562],
      J:[379,498],K:[448,504],L:[669,525],M:[955,440],N:[1196,282],P:[816,439],Q:[1036,439],R:[1100,435]},
    6924:{A:[271,308],B:[958,245],C:[1180,319],D:[956,653],E:[283,457],F:[519,467],G:[519,642],H:[284,601],
      J:[344,535],K:[426,541],L:[659,563],M:[957,475],N:[1150,309],P:[801,468],Q:[1024,469],R:[1074,465]},
    11803:{A:[242,334],B:[1007,293],C:[1165,347],D:[1005,704],E:[280,501],F:[555,518],G:[554,700],H:[280,647],
      J:[361,589],K:[459,597],L:[700,615],M:[1006,524],N:[1138,340],P:[839,514],Q:[1055,511],R:[1091,498]}
  }
  const anchors={
    A:[-31.047,20.43,0],B:[31.047,20.43,0],C:[31.047,20.43,-46.993],D:[30.882,-.463,-.357],
    E:[-10.892,8.986,11.325],F:[10.822,8.986,11.325],G:[10.822,-.282,11.325],H:[-10.892,-.282,11.325],
    J:[-.098,5.024,14.593],K:[7.662,5.024,14.593],L:[17.117,3.915,7.166]
  }
  const test=11803,start=3170,controls=[],held=[]
  for(const [id,marks] of Object.entries(obs)){
    for(const [key,p] of Object.entries(marks))if(key in anchors)
      (+id===test?held:controls).push([+id,...anchors[key],...p,key])
  }
  return {tag:'westFace',rig:'westLocked',source:'https://vimeo.com/1101097790',ref:'50 Westmount',origin:[376.31568,0,1001.22687],yaw:-.8892163,
    start,test,controls,held,obs,checks:{rms:2.5,heldRms:4.55},noise:2.33,frames:Object.keys(obs).map(Number)}
})()
