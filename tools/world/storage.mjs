// The original queue is a single SQLite row. Keep its first page and
// transaction boundary, even as reports grow past the per-row size limit.
export function changeQueue(sql,change,changed=()=>{}){
 const rows=sql.exec('SELECT value FROM queue ORDER BY id').toArray()
 const before=rows.map(row=>row.value).join('')
 const state=JSON.parse(before)
 const result=change(state)
 const after=JSON.stringify(state)
 if(after===before)return result
 changed()
 let page=0
 for(let start=0;start<after.length;){
  let end=Math.min(start+256000,after.length)
  if(/[\uD800-\uDBFF]/.test(after[end-1]))end--
  const value=after.slice(start,end)
  if(value!==rows[page]?.value)sql.exec('INSERT OR REPLACE INTO queue VALUES (?,?)',page+1,value)
  page++
  start=end
 }
 if(page<rows.length)sql.exec('DELETE FROM queue WHERE id>?',page)
 return result
}
