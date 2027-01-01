// The largest distance in plan from each anchor to the edge of its model,
// including the swept bound of the hydrant and the rim around a grate.
export const reach={hydrant:.28,drain:.43,'drain-double':.66}
export const adopted=post=>post[3]==='hydrant'||post[3]==='drain'
export function fixtureRow({id,post:[,,a,kind,label],p}){
  const family=label==='double'&&kind==='drain'?'drain-double':kind
  const row=id.startsWith('posts:')?Number(id.slice(6)):-1
  return {row,reach:reach[family],value:{family,p,a,...(kind==='hydrant'?{code:label??null}:{})}}
}
