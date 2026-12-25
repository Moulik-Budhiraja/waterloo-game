export const extracts={
  "Kitchener 2026-01":{"dguid": "2016A00053530013", "counts": [[257, 0, 14, 86, 17, 0], [931, 1, 118, 304, 50, 0], [177, 33, 8, 32, 0, 0], [77, 1, 8, 22, 0, 0]]},
  "Kitchener 2026-04":{"dguid": "2016A00053530013", "counts": [[310, 0, 44, 146, 26, 0], [1061, 2, 198, 457, 53, 0], [245, 46, 5, 39, 0, 0], [114, 8, 2, 44, 0, 0]]},
  "Kitchener 2026-07":{"dguid": "2016A00053530013", "counts": [[303, 0, 132, 112, 13, 0], [994, 2, 207, 435, 62, 0], [247, 30, 3, 63, 0, 0], [65, 4, 4, 42, 0, 0]]},
  "Ontario 2025":{"dguid": "2021A000235", "counts": [[3048071, 35817, 58456, 100469, 19290, 15], [3851768, 37190, 93107, 193264, 40225, 0], [1147887, 92494, 6327, 20452, 0, 8], [570593, 20348, 1050, 15986, 3103, 108]]},
  "Waterloo 2026-01":{"dguid": "2016A00053530016", "counts": [[106, 0, 8, 47, 17, 0], [465, 2, 86, 152, 47, 0], [83, 10, 9, 13, 0, 0], [15, 1, 1, 10, 0, 0]]},
  "Waterloo 2026-04":{"dguid": "2016A00053530016", "counts": [[137, 0, 20, 51, 18, 0], [564, 0, 116, 244, 60, 0], [106, 21, 10, 17, 0, 0], [38, 2, 3, 28, 0, 0]]},
  "Waterloo 2026-07":{"dguid": "2016A00053530016", "counts": [[130, 0, 80, 56, 2, 0], [546, 3, 101, 217, 53, 0], [104, 21, 1, 22, 0, 0], [28, 1, 0, 22, 0, 0]]}
}
const csv='https://www150.statcan.gc.ca/n1/tbl/csv/'
export const evidence={
  stock:{url:csv+'23100308-eng.zip',sha256:'09397af821ad73962b555b558d8547fa75ff8c22c28a9d383e20ed58ff43d608',
    query:'Number of vehicles, Ontario 2025, <=4536 kg',all:9356875,residual:847},
  new:{url:csv+'20100025-eng.zip',sha256:'c66829e3be9fe1a4863dd26799c0a671f6cb0edec4c5162c859e46b0507ddc1d',
    query:'Number of vehicles by DGUID, 2026 Q1–Q3, exclude all-fuel and ZEV totals'},
  ages:{url:'https://data.ontario.ca/dataset/vehicle-population-data/resource/36dd48e7-f8a8-43e6-a7fa-3d88d356ebf1',
    query:'2025 Report A FIT-ACTIVE, passenger and commercial including heavy trucks, inferred proxy',
    passenger:[733109,4109214,3381390],commercial:[230006,746849,839608]},
  preference:{url:'https://media.toyota.ca/en/releases/2025/record-electrified-vehicle-sales-power-toyota-canada-inc--to-rec.html',
    wishlist:77566,manufacturer:77556,status:'inferred local shares from national preferences and chosen tickets'},
  paint:{url:'https://www.basf.com/dam/jcr%3A44cf0790-52d7-4ae7-a754-5d3ddfeb927e/basf/coatings/global/Press-Releases/2026/01/BASF-Color-Report-2025/BASF_Color_Report_2025_EN.pdf#page=4',
    status:'chosen Americas 2025 proxy, tickets and sRGB in palette order'},
  local:{unit:'Number of vehicles',status:'measured cells, inferred age, model and year allocations',
    classes:['car','multi-purpose','pickup','van'],columns:['petrol','diesel','electric','hybrid','plug-in','unknown']},
  plannedDefaults:{status:'chosen',unit:'m WHL, kg unladen, CAD cents, mL and Wh rated, handling profile targets only',
    conversion:'litres × 1000, CAD × 100, dimensions reordered from LWH, latest eligible year'},
  date:'2026-12-25',extracts
}
export const classes=['car','multi-purpose','pickup','van']
const stock=extracts['Ontario 2025'].counts
function combined(city:string){
  const parts=Object.entries(extracts).filter(([key])=>key.includes('2026')&&key.startsWith(city))
  return stock.map((r,i)=>r.map((_,j)=>parts.reduce((n,[,p])=>n+p.counts[i][j],0)))
}
export const matrices={stock,Waterloo:combined('Waterloo'),Kitchener:combined('Kitchener'),joint:combined('')}
export type Pool=keyof typeof matrices
export const pools=Object.keys(matrices) as Pool[]
