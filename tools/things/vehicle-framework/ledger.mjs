// A pack reorder is a migration, never regenerate in place without mapping old IDs.
export function encode(rows){
  const ledger=[]
  for(const [id,v] of rows){
    const n=Number(id.slice(7))
    const alias=[v.x.toFixed(2),v.z.toFixed(2),v.body].join('/')
    if(v.key&&v.key!==alias||!Number.isSafeInteger(n)||ledger[n])throw Error(id)
    ledger[n]=[alias,v.y.toFixed(4),v.coat,Number(!!v.key)].join(',')
  }
  if(ledger.length!==rows.size)throw Error('Non-contiguous v1 placements')
  return ledger.join('\n')
}
