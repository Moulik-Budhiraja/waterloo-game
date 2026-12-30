// Self-contained navigation. The images remain local and lossless.
export function gallery({entries,digest}){
  const names={bench:'Arts Quad bench',light:'Concrete street light',stop:'Ontario stop sign',bay:'Brick window bay',sedan:'Compact sedan',person:'Campus walker'}
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
  const figure=(path,label)=>`<figure><a href="${path}"><img loading="lazy" src="${path}" alt="${escape(label)}"></a><figcaption>${escape(label)}</figcaption></figure>`
  const turn=(id,j)=>'turns/'+id+'/'+String(j).padStart(2,'0')+'.png'
  const plates=entries.map(({id,compare,digest,entry,observations},index)=>{
    const record=observations[0],{model,views}=record
    const cost=views[0],reduced=record.pairs[0].triangles
    const max=Math.max(...observations.flatMap(o=>[...o.pairs,...o.edges].map(p=>p.max)))
    return `<section id="${id}"><small>0${index+1} / 06 · Candidate</small><h2>${names[id]}</h2>
    <div class="triptych">${figure('photos/candidate-'+id+'.png','Source · '+entry.source.credit)}
    ${figure(turn(id,0),names[id])}${figure(turn(compare,0),'Comparison · '+names[compare])}</div>
    <p><a href="${escape(entry.source.url)}">Source image</a> · consulted ${entry.source.consulted}
    ${entry.source.references.map((url,i)=>' · <a href="'+escape(url)+'">Reference '+(i+1)+'</a>').join('')}</p>
    <dl>${Object.entries({
      'Width × height × depth':model.dimensions.map(n=>n.toFixed(4)).join(' × ')+' m',
      'Triangles · full / reduced':cost.triangles+' / '+reduced,
      'Colour draws':cost.calls,
      'Parts':entry.parts.length,
      'Material bytes':model.bytes.toLocaleString('en-CA'),
      'Maximum channel error':max+' / 255'
    }).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}</dl>
    <details><summary>Studio orbit and measurement views</summary><div class="grid">${Array.from({length:26},(_,j)=>
      figure(turn(id,j),j<24?j*15+'°':j===24?'Front elevation':'Side elevation')).join('')}</div></details>
    ${observations.map(({name,views})=>'<details><summary>Game camera · '+(name==='lit'?'lamp on':'daylight')+'</summary><div class="grid">'+
      views.map(({radius,i},j)=>figure('game/'+name+'-'+j+'.png',radius+' m · '+i*90+'°')).join('')+'</div></details>').join('')}
    <details><summary>Parts and finishes</summary><ul>${entry.parts.map(p=>'<li>'+escape(p.id)+' · '+escape(p.slots.join(', '))+'</li>').join('')}</ul></details>
    <p><a href="models/${id}.glb" download>Full GLB</a> · <a href="models/${id}-reduced.glb" download>Reduced GLB</a></p>
    <p>Candidate digest <code>${digest}</code></p></section>`
  }).join('')
  return `<!doctype html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Waterloo Walk · Candidate review</title><style>
  body{margin:0 auto;padding:4vw;max-width:1360px;background:#f6f4ed;color:#202c29;font:16px/1.45 system-ui}
  a{color:#125748}nav{display:flex;gap:1.2rem;flex-wrap:wrap}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.1}
  h1{font-size:clamp(38px,5vw,76px);margin:12px 0}h2{font-size:clamp(28px,3vw,52px);margin:6px 0 24px}
  small,dt{font-size:12px;text-transform:uppercase;letter-spacing:.09em}small{background:#ffcf47;padding:4px 8px}
  section{border-top:2px solid #203b35;padding:30px 0;margin-top:40px}.triptych,.grid,dl{display:grid;gap:14px}
  .triptych,dl{grid-template-columns:repeat(3,1fr)}.grid{grid-template-columns:repeat(4,1fr)}
  figure{margin:0}img{width:100%;object-fit:contain;background:#e6e4dc}.triptych img{aspect-ratio:1}
  figcaption,code{font-size:13px;overflow-wrap:anywhere}dd{margin:0;font-weight:600}dl{padding:20px 0}
  details{border-top:1px solid #abb8b0}summary{cursor:pointer;padding:14px 0;font-weight:600}
  ul{columns:3;font-size:14px}li{break-inside:avoid} @media(max-width:750px){.triptych,dl{grid-template-columns:1fr}.grid{grid-template-columns:1fr 1fr}ul{columns:1}}
  </style><body><small>Waterloo Walk / Art review</small><h1>Six candidate models</h1>
  <p>Awaiting Moulik’s decision on all six. Open any image at full size. The studio comparisons use the next candidate in sequence.</p>
  <p><a href="packet.json">Packet data</a> · <code>${digest}</code></p>
  <nav>${entries.map(({id})=>'<a href="#'+id+'">'+names[id]+'</a>').join('')}</nav>
  ${plates}<section><h2>Existing Arts Quad</h2><div class="triptych">${['close','wide','normal'].map(p=>figure('game/'+p+'.jpg',p+' chase camera')).join('')}</div></section></body></html>`
}
