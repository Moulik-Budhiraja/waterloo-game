// Independent recorder seconds. These controls never advance the scene.
export function exercise({check,second}){
  const qa=walk.phenologyQA,s=qa.service,c=walk.clockQA,records={}
  function expect(label,value,wanted){
    records[label]=value
    if(typeof wanted==='number'?!(Math.abs(value-wanted)<=1e-6):value!==wanted)
      throw Error(label+' '+value+' expected '+wanted)
  }
  function rejects(label,fn,kind='RangeError'){
    let error
    try{fn()}catch(e){error=e.name}
    expect(label,error,kind)
  }
  function plant(key,condition={fertility:'fertile'}){return s.plant(key,s.current(),condition)}
  if(check===1){
    if(second<=2){
      const offset=[0,2,-2][second]
      qa.setDepartures(offset,offset)
      const sugar=plant('sugar-maple')
      expect('stage',sugar.state,second===2?'dormant':'expanding')
      expect('growth',sugar.G,[0,.1,0][second])
      expect('bud',sugar.dates.B,20568.5-2*offset)
      expect('serviceberry',plant('serviceberry').flower,[3/7,1,0][second])
    }else if(second===3){
      for(const sign of [1,-1])for(const [i,m] of [.25,.75,1.25,1.75].entries()){
        const d=sign*m
        qa.setDepartures(d,d)
        expect('spring '+d,s.current().spring,-sign*(i+1))
        expect('autumn '+d,s.current().autumn,sign*(i+1))
      }
    }else{
      qa.clearOverrides()
      const a=s.current(),station=walk.comfortQA
      expect('provider',a.march.source,'temperature-and-comfort')
      expect('provider september',a.september.source,'temperature-and-comfort')
      for(const [month,values] of [['03',[-2,0,2,0,0,0,2]],['09',[2,0,0,0,0,2,0]]]){
        for(let d=1;d<=14;d++){
          const date='2026-'+month+'-'+String(d).padStart(2,'0'),pair=station.anchors(date)
          for(const k of ['low','high'])expect(date+k,pair[k].deltaC,values[(d-1)>>1])
        }
      }
      const detached=qa.attach(c.create(a.instant))
      const b=detached.service.current()
      expect('inferred',b.inferred,true)
      for(const [k,v] of [['march',8/28],['september',16/28]]){
        expect(k,b[k].mean,v)
        expect(k+' provider',a[k].mean,v)
      }
      expect('inferred spring',b.spring,-1)
      expect('inferred autumn',b.autumn,1)
      detached.stop();c.stop()
      // Extra: changing the instantaneous air pin cannot move either window.
      walk.environmentQA.replacePins('air-only',{celsius:-30})
      expect('same snapshot',s.current()===a,true)
      walk.environmentQA.clearPins('air-only')
      station.setDraw(.75)
      expect('changed anchor spring',s.current().spring,-4)
      expect('changed anchor autumn',s.current().autumn,4)
      station.setDraw(null)
      expect('restored spring',s.current().spring,-1)
    }
  }else if(check===2){
    if(second===0){
      expect('growth',plant('sugar-maple').G,.5)
      expect('redbud',plant('redbud').flower,1)
      expect('redbud growth',plant('redbud').G,0)
      expect('crabapple',plant('crabapple').flower,4/7)
      expect('pear',plant('ornamental-pear').flower,1/7)
      expect('lilac',plant('common-lilac').flower,0)
    }else if(second===1){
      expect('growth',plant('sugar-maple').G,1)
      expect('dogwood',plant('dogwood').flower,6/7)
      expect('allium',plant('allium').flower,1)
      expect('tree lilac',plant('tree-lilac').flower,0)
    }else if(second===3){
      const profile=s.profile('sugar-maple'),copy={...profile,key:'copy'},before=s.current()
      rejects('F=B',()=>s.register('test',[{...copy,F:profile.B}]))
      rejects('duplicate',()=>s.register('test',[copy,copy]))
      expect('unchanged',s.current()===before,true)
      const off=s.register('test',[copy])
      const a=plant('test/copy'),b=plant('sugar-maple')
      expect('same curves',JSON.stringify({...a,key:b.key}),JSON.stringify(b))
      const revision=s.current().revision
      rejects('active key',()=>s.register('test',[copy]))
      off();off()
      expect('retired',s.current().revision-revision,1)
      rejects('unknown key',()=>s.profile('test/copy'))
    }
  }else if(check===3){
    if(second<=2){
      qa.setDepartures(0,[0,2,-2][second])
      const maple=plant('sugar-maple')
      expect('K',maple.K,[1,10/14,1][second])
      expect('D',maple.D,[0,0,4/36][second])
      expect('Norway',plant('norway-maple').K,0)
    }else if(second===3){
      qa.setDepartures(0,0)
      expect('sugar',plant('sugar-maple').cover,10/36)
      expect('Norway',plant('norway-maple').K,5/7)
      expect('Norway drop',plant('norway-maple').D,0)
      const oak=plant('oak')
      expect('oak',oak.D,.5);expect('coloured',oak.coloured,.5);expect('dry',oak.dry,.1)
      expect('ginkgo',plant('ginkgo').cover,0)
      expect('tamarack',plant('tamarack').D,15/17)
      expect('fruit',plant('ginkgo',{sex:'female',fertility:'fertile'}).release,1)
      expect('sterile',plant('ginkgo',{fertility:'sterile'}).release,0)
    }else{
      for(const [name,value] of [['sugar-maple',0],['larch',0],['oak',.2],['spruce',1]]){
        const t=plant(name)
        expect(name,t.cover,value)
        expect(name+' state',t.state,'dormant')
      }
      expect('removed',plant('spruce',{removed:true}).cover,0)
    }
  }
  return records
}

export function skip(second){
  const qa=walk.phenologyQA,c=walk.clockQA
  const start=Date.UTC(2026,9,15,16),stop=Date.UTC(2026,9,25,16),target=Date.UTC(2026,10,10,17)
  const data=window.seasonSkip??={events:[]}
  const result={}
  function check(k,v,w){
    if(typeof w==='number'?!(Math.abs(v-w)<=1e-6):v!==w)throw Error(k+' '+v+' expected '+w)
    result[k]=v
  }
  function attach(restart){
    data.clock=c.create(start,{restart})
    data.qa=qa.attach(data.clock)
    data.qa.setDepartures(0,0)
    data.qa.service.subscribe('leaves',s=>data.events.push(s.instant))
  }
  if(second===0)attach(false)
  const {clock,qa:handle,events}=data,s=handle.service
  const request=id=>({owner:'wait',id,untilMs:target,reason:'season check'})
  const maple=(time)=>s.plant('sugar-maple',s.at(time))
  if(second===0){
    check('instant',s.current().instant,start)
    check('notices',events.length,0)
  }else if(second===1){
    check('preview',clock.preview(request('preview')).reached,target)
    check('saved',c.read().saves,0)
    check('instant',s.current().instant,start)
    check('notices',events.length,0)
  }else if(second===2){
    data.off=clock.participate('call',{snapshot:()=>({}),
      nextBoundary:(a,b)=>a<stop&&stop<=b?{id:'wake',instant:stop}:null,
      reduce(e,d,view){view.interrupt('phone')},advance(){},validate(){},commit(){},restore(){}})
    check('status',clock.skip(request('1')).status,'interrupted')
    check('first',events[0],stop)
    check('instant',s.current().instant,stop)
    check('notices',events.length,1)
    data.leaf=s.between('sugar-maple',start,stop).leaf
    check('first release',data.leaf,10/36)
  }else if(second===3){
    data.off()
    check('status',clock.skip(request('2')).status,'complete')
    check('second',events[1],target)
    const amount=s.between('sugar-maple',stop,target).leaf
    check('second release',amount,16/36)
    check('total',data.leaf+amount,26/36)
    check('direct',s.between('sugar-maple',start,target).leaf,data.leaf+amount)
    clock.skip(request('2'))
    check('notices',events.length,2)
    handle.stop()
    attach(true)
    check('restored',data.qa.service.current().instant,target)
    check('cover',data.qa.service.plant('sugar-maple').cover,10/36)
    data.clock.skip(request('2'))
    check('after reload',events.length,2)
  }else if(second===4){
    handle.stop();handle.stop()
    data.qa=handle.restart()
    let name
    try{s.current()}catch(e){name=e.name}
    check('old handle',name,'AbortError')
    check('cleared',data.qa.service.current().inferred,true)
    data.qa.setDepartures(0,0)
    const n=data.qa.notifications
    clock.step(.001)
    check('subscriptions',data.qa.notifications-n,1)
    check('old listener',events.length,2)
  }else{
    const min=946702800000,max=253402318799999
    for(const t of [min,max,Date.UTC(2028,1,29,17)])check('state '+t,maple(t).state,'dormant')
    check('gap',clock.resolve('2026-03-08',150).length,0)
    const fold=clock.resolve('2026-11-01',90)
    check('matches',fold.length,2)
    check('elapsed',s.at(fold[1]).position-s.at(fold[0]).position,1/25)
    check('drop',maple(fold[1]).D-maple(fold[0]).D,1/900)
    for(const t of [min-1,max+1]){
      let error
      try{s.at(t)}catch(e){error=e.name}
      check('outside '+t,error,'RangeError')
    }
    handle.stop();c.stop()
    delete window.seasonSkip
  }
  return result
}
