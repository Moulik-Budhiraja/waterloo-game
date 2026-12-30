// Probes exercise a missing owner's inputs, without registering a fake feature
// or pretending that seasonal events have already been drawn or deposited.
export function contracts(ids,s=walk.phenologyQA.service){
  const trees={
    'norway-maple':'crimson-king','sugar-maple':'green-mountain','red-and-freeman-maple':'autumn-blaze',
    'silver-maple':'silver-maple','small-maples':'amur-maple','honey-locust':'skyline',
    'linden-and-basswood':'linden','ash-survivors-and-snags':'green-ash',hackberry:'hackberry',
    serviceberry:'smooth-serviceberry','tree-lilac':'ivory-silk','kentucky-coffeetree':'espresso',
    'ironwood-and-hornbeam':'ironwood',ginkgo:'princeton-sentry','mountain-ash':'american-mountain-ash',
    'red-oak':'red-oak','bur-and-white-oaks':'bur-oak','english-oak':'english-oak',
    'ornamental-pear':'chanticleer',elms:'accolade','white-spruce':'white-spruce',
    'colorado-and-norway-spruce':'colorado-spruce','eastern-white-cedar':'eastern-white-cedar',
    pines:'austrian-pine',tamarack:'tamarack','eastern-hemlock':'eastern-hemlock','tulip-tree':'tulip-tree',
    'plane-and-sycamore':'bloodgood',crabapple:'harvest-gold','eastern-redbud':'redbud',
    dogwoods:'pagoda-dogwood','yellowwood-katsura-and-specialty':'yellowwood',cherries:'shubert',
    'black-walnut':'black-walnut',birches:'river-birch',beech:'american-beech','hickory-and-buckeye':'ohio-buckeye',
    'hawthorn-and-small-natives':'witch-hazel',willows:'crack-willow','poplars-and-aspen':'cottonwood',
    'buckthorn-and-invasives':'glossy-buckthorn','catalpa-mulberry-and-russian-olive':'white-mulberry',
    'firs-junipers-and-specialty-conifers':'dawn-redwood'
  }
  const beds={
    'cedar-hedges':'eastern-white-cedar','formal-hedges':'boxwood','foundation-shrubs':'hydrangea',
    'institutional-shrub-beds':'red-osier-dogwood','perennial-flower-beds':'hosta',
    'annual-flower-beds-and-baskets':'begonia','spring-bulbs':'tulip','roses-and-climbers':'climbing-rose',
    'vegetable-and-community-gardens':'tomato','naturalized-meadows':'goldenrod','wetland-vegetation':'sedge',
    'woodlots-and-understory':'trillium','riparian-creek-vegetation':'jewelweed','weeds-and-volunteer-plants':'thistle'
  }
  const jan=Date.UTC(2026,0,15,17),end=Date.UTC(2027,0,15,17)
  const summer=s.at(Date.UTC(2026,6,10,16)),winter=s.at(jan),spring=s.at(Date.UTC(2026,3,29,16))
  const release=key=>s.between(key,jan,end)
  const results={}
  for(const id of ids){
    const tree=id.startsWith('tree-')&&trees[id.slice(5)],key=tree||beds[id]
    if(key){
      const row=s.profile(key),temp=id+'/probe'
      if(tree&&s.identify({latin:row.aliases[0]}).key!==key)throw Error('Taxon '+key)
      const off=s.register(id,[{base:key,key:'probe',name:id}])
      try{
        const plant=s.plant(temp,summer),cold=s.plant(temp,winter),amount=release(temp)
        const g=s.ground(temp,summer,{liquidMm:0,inundated:true})
        if(plant.G!==s.plant(key,summer).G||cold.state!=='dormant'||!Number.isFinite(plant.flower+plant.release+g.S)||
           amount.seed!==(row.nonfruiting?0:row.release.length)||amount.petal!==row.flowers.length||
           amount.leaf!==Number(row.form==='deciduous')||g.S!==Number(row.form!=='wetland'))throw Error(id)
        results[id]=key
      }finally{off()}
      continue
    }
    const now=s.current(),maple=s.plant('sugar-maple'),oak=s.plant('oak',winter)
    const bloom=s.plant('serviceberry',spring)
    let ok
    switch(id){
      case 'young-planted-trees':{
        const young=s.plant('oak',winter,{juvenile:true})
        ok=young.juvenile&&!young.seedAvailable&&young.state==='dormant'&&young.dates.B>winter.position
        break
      }
      case 'tree-stumps-and-removals':
        ok=s.plant('spruce',now,{removed:true}).cover===0&&s.ground('sod',summer).V===1;break
      case 'tree-pruning-and-utility-clearance':
        ok=maple.state==='shedding'&&s.between('sugar-maple',now.instant,end).leaf===1;break
      case 'fall-colour':ok=maple.K===1&&maple.coloured===1&&maple.green+maple.dry===0;break
      case 'winter-trees':ok=oak.cover===oak.h&&oak.state==='dormant'&&s.plant('spruce',winter).evergreen;break
      case 'spring-bloom-sequence':ok=bloom.showy&&bloom.flower===1&&bloom.dates.flowers[0].peak===spring.position;break
      case 'fallen-leaves':ok=release('oak').leaf===1;break
      case 'fallen-branches-and-tree-litter':ok=release('spruce').seed===1;break
      case 'airborne-seeds-and-petals':ok=release('cottonwood').seed===1&&release('serviceberry').petal===1;break
      case 'residential-lawns':ok=s.ground('turf',summer,{liquidMm:5,irrigationMm:15}).growth===1;break
      case 'waterloo-park-plantings':case 'victoria-park-plantings':case 'cemetery-trees-and-grounds':
        ok=s.plant('willow',summer).cover===1&&s.ground('lawn',summer,{liquidMm:20}).growth===1;break
      case 'spring-melt':ok=s.ground('path',spring).melt&&s.ground('turf',spring).V>0;break
      case 'mushrooms-moss-and-lichen':
        ok=s.plant('fungus',s.at(Date.UTC(2026,9,10,16))).release===1&&s.ground('soil',summer,{liquidMm:0}).S===1&&
          s.plant('lichen',winter).cover===1&&s.plant('moss',winter).cover===1;break
      case 'farm-fields-at-city-edge':
        ok=s.ground('corn',summer).V>0&&s.plant('corn').harvest===1&&!s.plant('corn',now,{harvested:true}).cover;break
      case 'night-insect-glow-under-lights':ok=s.ground('meadow',summer).U===1&&s.plant('milkweed',summer).flower===1;break
    }
    if(!ok)throw Error('Uncovered contract '+id)
    results[id]=true
  }
  if(s.identify({id:'oak',latin:'Acer saccharum'}).key!=='oak'||!s.identify({type:1}).inferred)
    throw Error('Inventory/private identity handoff')
  return results
}
