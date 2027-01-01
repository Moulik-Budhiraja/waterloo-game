// Explicit expectations independent of the browser timezone and Intl implementation.
export const vectors=[
  ['decimal',12345.67,'12,345.67','12 345,67'],
  ['decimal',-0,'0','0'],['decimal',-1.995,'-2','-2'],
  ['percent',0,'0%','0 %'],['percent',.5,'50%','50 %'],['percent',1,'100%','100 %'],
  ['unread',0,'0 new messages','0 nouveau message','other','one'],
  ['unread',1,'1 new message','1 nouveau message','one','one'],
  ['unread',2,'2 new messages','2 nouveaux messages','other','other'],
  ['unread',999999,'999,999 new messages','999 999 nouveaux messages','other','other'],
  ['unread',1000000,'1,000,000 new messages','1 000 000 nouveaux messages','other','many'],
  ['unread',1000001,'1,000,001 new messages','1 000 001 nouveaux messages','other','other'],
  ['unread',Number.MAX_SAFE_INTEGER,'9,007,199,254,740,991 new messages','9 007 199 254 740 991 nouveaux messages','other','other'],
  ['quantity',1.5,'1.5 units','1,5 unité','other','one'],
  ['quantity',1.994,'1.99 units','1,99 unité','other','one'],
  ['quantity',1.995,'2 units','2 unités','other','other'],
  ...[[1,'st','one'],[2,'nd','two'],[3,'rd','few'],[11,'th','other'],[12,'th','other'],[13,'th','other'],[21,'st','one']]
    .map(([n,suffix,category])=>['position',n,n+suffix,n+(n===1?'er':'e'),category,n===1?'one':'other']),
  ['money',-123456,'-$1,234.56','-1 234,56 $'],
  ['money',-1,'-$0.01','-0,01 $'],['money',0,'$0.00','0,00 $'],['money',1,'$0.01','0,01 $'],
  ...[-1,1].flatMap(sign=>{
    const s=sign<0?'-':''
    return [['money',sign*1e12,s+'$10,000,000,000.00',s+'10 000 000 000,00 $'],
      ['money',sign*Number.MAX_SAFE_INTEGER,s+'$90,071,992,547,409.91',s+'90 071 992 547 409,91 $']]
  }),
  ['instant',946702800000,'January 1, 2000','1er janvier 2000'],
  ['instant',253402318799999,'December 31, 9999','31 décembre 9999'],
  ['instant',Date.parse('2026-12-20T04:59Z'),'December 19, 2026','19 décembre 2026'],
  ['instant',Date.parse('2026-12-20T05:00Z'),'December 20, 2026','20 décembre 2026'],
  ['instant',Date.parse('2026-07-01T04:00Z'),'July 1, 2026','1er juillet 2026'],
  ['date','2026-12-20','December 20, 2026','20 décembre 2026'],
  ...[[0,'12:00 AM','0 h 00','00:00'],[719,'11:59 AM','11 h 59','11:59'],[720,'12:00 PM','12 h 00','12:00'],
    [721,'12:01 PM','12 h 01','12:01'],[1439,'11:59 PM','23 h 59','23:59']]
    .flatMap(([n,en,fr,clock])=>[['time',n,en,fr],['clock',n,clock,clock]])
]
export const invalid=[['date','2026-02-29'],['decimal',NaN],['decimal',-Infinity],['decimal',Infinity],['money',.5],
  ['money',Number.MAX_SAFE_INTEGER+1],['unread',-1],['position',1.1],['instant',946702799999],['instant',253402318800000]]
export const descriptor=(name,value)=>name==='unread'?{key:'messaging-backend.inbox.unread',args:{count:value}}:
  {key:'localized-text-system.value.'+name,args:{value}}
export const selectors={unread:'count',quantity:'decimal',position:'ordinal'}
