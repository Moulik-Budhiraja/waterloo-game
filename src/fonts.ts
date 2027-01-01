// The stylesheet asks for a face only once, and a face that failed stays failed.
// Fetch its file again before giving up.
export async function font(file:string,family:string){
  try{await document.fonts.load('700 15px "'+family+'"')}
  catch{
    const r=await fetch('/assets/'+file)
    if(!r.ok)throw Error('Could not load '+file)
    document.fonts.add(await new FontFace(family,await r.arrayBuffer(),{weight:'700'}).load())
  }
}
