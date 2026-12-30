// Optional live cross-check. Count source rows, including historical rows and unknown uses.
for(const [city,layer,field] of [
 ['Kitchener','https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0','CATEGORY'],
 ['Waterloo','https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3','BUILDING_USE']
]){
 const query=new URLSearchParams({where:'1=1',groupByFieldsForStatistics:field,
  outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}]),
  returnGeometry:'false',f:'json'})
 const url=layer+'/query?'+query
 const result=await fetch(url,{signal:AbortSignal.timeout(20000)})
 const {features,error,exceededTransferLimit}=await result.json()
 if(!result.ok||error||!features||exceededTransferLimit)throw Error(city+' incomplete '+JSON.stringify(error))
 const counts=features.map(({attributes:a})=>[a[field],a.n??a.N])
 console.log(city,url,counts,counts.reduce((n,[,v])=>n+v,0))
}
