// From source, run this with Node to reproduce the exception and land review.
import {offline} from '../../../things/kitchener-heritage-districts/offline.mjs'
import {audit} from '../../../things/kitchener-heritage-districts/audit.mjs'
const data=await offline()
audit(data)
const exceptions=data.records.filter(r=>r.conflict).map(r=>({
  id:r.id,address:r.raw.HERITAGE_ADDRESS,original:r.raw.HERITAGE_DISTRICT,
  mapped:r.mapped,resolved:r.district,metres:+r.distance.toFixed(3),
  statusDate:r.raw.STATUS_DATE,updated:r.raw.UPDATE_DATE,reason:r.reason
}))
const unmatched=data.records.filter(r=>r.partV&&!r.buildings.length).map(r=>({
  id:r.id,address:r.raw.HERITAGE_ADDRESS,aliases:r.aliases,pointCm:r.point,
  use:r.raw.PRESENT_USE,district:r.district,
  review: /^(COMMERCIAL|INSTITUTIONAL|SINGLE DETACHED|MULTIPLE)/.test(r.raw.PRESENT_USE)
    ? 'Check parcel and occupation against dated views. No active address match.'
    : 'Land use inferred from register. No active address match.'
}))
const inferred=data.records.filter(r=>r.inferred.length).map(r=>({id:r.id,addresses:r.aliases,outlineIds:r.inferred}))
console.log(JSON.stringify({revision:data.revision,exceptions,unmatched,inferred},null,2))
