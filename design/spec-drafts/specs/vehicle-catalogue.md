# One catalogue of every vehicle model with stats and real shares

## Summary

This item supplies one frozen table of every vehicle model in Waterloo and Kitchener. It has 158 rows for cars, SUVs, vans and pickups, each covering one generation of a fictional model with its size, mass, powertrain, prices, theft appeal, colours and share of the local fleet, and 49 rows for buses, trucks, machines, cycles and trains. Shares come from Canadian sales and registration figures, so the Broadwell Drover (the F-Series stand-in) and the Seyori Fen (the RAV4 stand-in) are common and a supercar is a rare sight. Every parked and moving car is given a row, a model year and a powertrain by a fixed calculation, so the same parked car is always the same model and drives like it. The catalogue adds no meshes: the vehicle family items draw the models, and other items read their numbers here.

## References

Pages were read between 20 and 23 December 2026. "Search summary" means that the page itself could not be opened and only the search engine's extract was read.

- [Statistics Canada, new registrations in 2023](https://www150.statcan.gc.ca/n1/daily-quotidien/240312/dq240312c-eng.htm), 12 March 2024. Ontario registered 677,043 new vehicles, 7.4% of them zero-emission. Take the 7.4% as the test of the 2023 model year.
- [Statistics Canada, vehicles registered in 2023](https://www150.statcan.gc.ca/n1/daily-quotidien/241021/dq241021c-eng.htm), 21 October 2024. Ontario had 8.1 million light-duty vehicles, 34.2% of Canada's. The page warns that the end of a registration exemption and of plate renewal fees affected the count.
- [Statistics Canada, vehicles registered in 2025](https://www150.statcan.gc.ca/n1/daily-quotidien/260922/dq260922c-eng.htm), 22 September 2026. Canada had 25.3 million light vehicles, 44.0% multi-purpose and 33.3% cars, with 772,562 hybrids, 623,481 battery-electric and 251,520 plug-in hybrids. Ontario held 37.0%, which is 9.361 million. Take the class split, which is the newest.
- [The Car Guide, best sellers of 2024](https://www.guideautoweb.com/en/articles/77027/top-10-best-selling-vehicles-in-canada-in-2024/). F-Series 133,857, RAV4 77,556, Sierra 59,912, Ram 56,992, CR-V 55,363, Silverado 52,078, Rogue 32,737, Civic 31,774, Escape 31,037, Kona 30,020. The wishlist gives the RAV4 as 77,566. The page says 77,556, and the ten vehicles make no difference to any share here.
- [AutoTrader, best sellers of 2015](https://www.autotrader.ca/editorial/car-news/canada-s-25-best-selling-cars-in-2015/). F-150 118,837, Ram 91,195, Civic 64,950, Escape 47,726, Elantra 47,722, Corolla 47,198, Grand Caravan 46,927. Take the size of the older half of the fleet, when cars outsold crossovers.
- [Transport Canada, Canadian Vehicle Specifications](https://open.canada.ca/data/en/dataset/913f8940-036a-45f2-a5f2-19bde76c1252), files for 2011 to 2023. Length, width, height, wheelbase, kerb mass and front axle share. Take these for 144 of the 158 light rows.
- [Natural Resources Canada, fuel consumption ratings](https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64), battery-electric file. Range and consumption, from which usable battery size is worked out.
- [Transportation Tomorrow Survey 2022, Region of Waterloo](https://dmg.utoronto.ca/wp-content/uploads/2025/08/2022-TTS-Travel-Summaries-TTS-Area-v5.pdf), pages 93 and 94. 227,000 households with 1.62 vehicles each, so 367,740 household vehicles. By household: 8% have none, 41% one, 37% two, 9% three and 4% four or more.
- [CBC, Ontario's most stolen vehicles of 2024](https://www.cbc.ca/news/canada/toronto/top-10-stolen-vehicles-2024-9.6982137), search summary of figures from Équité Association. CR-V 1,309, Ram 1500 1,159, Civic 1,113, Wrangler 1,094, F-150 1,094, Tundra 987, Lexus RX 966, RAV4 904, Highlander 815, Range Rover 708, each with its most stolen model year.
- [Axalta 2025 colour report](https://ir.axalta.com/news/press-releases/detail/673/axalta-releases-2025-global-automotive-color-popularity-report), search summary. North America: white 31%, grey 21, black 19, blue 10, silver 8, red 7, green 2, yellow or gold 1, brown or beige 1.
- [Used car market report, third quarter of 2026](https://spinny.ca/blog/used-car-market-report-canada-bc-q3-2026). The average used listing in Ontario was $35,829 in September 2026. This is a dealer average, weighted towards newer cars, so it is higher than the mean value of the whole fleet below.
- `src/fleet-market.ts` in this project holds 52 listings from Maple Auto Sales in Kitchener, recorded on 17 December 2026: mean asking price $7,638, mean distance 180,208 km, mean model year 2013.8. Take these as the local test of used prices.

Project code was read at commit `f70c840`, and the code facts, counts and sums were run again at `d59661e5` on 24 December 2026.

## Player experience

The player walks through a campus lot and gets into a small crossover. It pulls away steadily and leans on its tyres. The electric crossover two rows over jumps forward at the first touch of the pedal, and the fifteen-year-old subcompact beside it takes twelve seconds to reach 100 km/h. The player learns to look at what a car is before taking it.

Coming back the next day, the same stall holds the same model of the same year, and it drives as it did yesterday. When a dealer quotes a price, the number suits the age and distance of the car. When a thief chooses between two driveways, the truck or luxury SUV goes first, as in the news.

The bad version is a random hat. The same car is quick today and slow tomorrow. One in eight sports cars is a supercar and one car in five is electric, as in the current code. A label shows a real brand. A dealer, a mechanic and a police report each give the same car a different name, mass or price, because each keeps its own table.

## Behaviour and numbers

### One row

A row is one generation of one model. Its id is `make-model-firstyear` in lower case, for example `kazuno-linnet-2016`. An id never changes and is never reused.

|Field|Meaning|
|---|---|
|`id`, `revision`|stable id, and a positive whole number that starts at 1 and rises with any value change|
|`make`, `model`, `from`, `to`|fictional make id and name, model name, first and last model year|
|`segment`, `body`|segment code below, and the current mesh: 0 sedan, 1 utility, 2 hatch, 3 sport, or none|
|`length`, `width`, `height`, `wheelbase`|cm, width without mirrors|
|`kerb`, `front`|kg empty, and the share of it on the front axle|
|`power`|`G` petrol, `H` hybrid, `D` diesel or `E` electric, then kW, then drive: `F` front, `R` rear, `A` all wheels|
|`capacity`|litres of fuel, or usable kWh for `E`. The API returns whole mL or whole Wh, as `vehicle-framework` requires|
|`seats`, `newPrice`|belted seats including the driver, and the price new in thousands of dollars before tax|
|`launch`, `top`|seconds from 0 to 100 km/h with the driver alone, and top speed in km/h|
|`mix`|percent of the row sold as hybrids, then as plug-in hybrids|
|`theft`|expected thefts per 10,000 vehicles a year|
|`share`|share of the light fleet in thousandths of a percent. The 158 rows sum to exactly 100,000|
|`source`|year of the Transport Canada file, or `I` for inferred size and mass|

Eras are bands of model year, not of rows: before 2008, 2008 to 2015, 2016 to 2020, and 2021 on. These limits are chosen because they match the vehicle family items and the change from halogen to LED lamps in `vehicle-lights`.

### Makes

These 24 names are chosen here, because `fictional-vehicle-makes` has no spec yet. The code uses the make id only, so that item can change a displayed name without touching a row. The names have not been searched for trademarks, and that item must do so.

Seyori, Kazuno, Isekiam, Broadwell, Onaru, Hoshiro, Lakeshire, Corrigan, Daevon, Wendlau, Cairnway, Tanemori, Halbrook, Stagmoor, Aurelis, Falkenau, Sternholt, Varngart, Norrvik, Hartmere, Evarra, Tokagi, Reinhart, Casarotti.

A model name is the middle of the id in title case, with `hd`, `rs`, `h3`, `d3`, `s40` and `s50` in capitals. `broadwell-drover-hd-2008` shows as "Broadwell Drover HD". The player sees "2018 Kazuno Linnet", never the id.

The real vehicle behind each row is kept only in `tools/things/vehicle-catalogue/sources.json`. It never enters the shipped bundle.

### The light vehicles

The columns are id without the year, from, to, segment, body, length, width, height, wheelbase, kerb, front %, power, capacity, seats, new price, launch, top, hybrid/plug-in %, theft, share, source. This block is data to copy as it stands.

```text
seyori-fen|2006|2012|ccuv|1|455|182|175|266|1579|57|G132A|60|5|28|9.1|200|0/0|15|377|2011
seyori-fen|2013|2018|ccuv|1|456|185|166|266|1600|58|G131A|60|5|31|9.3|200|2/0|15|1049|2015
seyori-fen|2019|2025|ccuv|1|459|185|170|269|1583|57|G151A|55|5|37|8.3|200|13/5|20|3427|2021
seyori-fen|2026|2026|ccuv|1|459|186|170|269|1680|-|H169A|55|5|41|7.9|200|100/15|15|563|I
kazuno-vale|2007|2011|ccuv|1|452|182|168|262|1604|57|G134A|58|5|30|9.1|200|0/0|16|267|2011
kazuno-vale|2012|2016|ccuv|1|456|182|165|262|1586|58|G138A|58|5|31|8.9|200|0/0|16|695|2015
kazuno-vale|2017|2022|ccuv|1|459|185|168|266|1580|58|G142A|57|5|35|8.6|200|0/0|16|1666|2021
kazuno-vale|2023|2026|ccuv|1|469|187|168|270|1690|-|G142A|53|5|42|9.1|200|13/0|63|1549|I
isekiam-rill|2008|2013|ccuv|1|465|180|168|269|1574|59|G127A|60|5|27|9.4|200|0/0|6|236|2011
isekiam-rill|2014|2020|ccuv|1|463|184|172|270|1610|57|G127A|55|5|31|9.5|200|0/0|6|1245|2017
isekiam-rill|2021|2026|ccuv|1|464|184|169|270|1608|58|G150A|55|5|37|8.4|200|0/0|6|1341|2021
broadwell-firth|2008|2012|ccuv|1|444|181|173|262|1609|59|G128A|62|5|28|9.5|200|1/0|6|496|2011
broadwell-firth|2013|2019|ccuv|1|454|184|168|269|1713|57|G134A|58|5|31|9.6|200|0/0|6|1366|2015
broadwell-firth|2020|2026|ccuv|1|459|188|168|271|1571|58|G135A|55|5|37|8.9|200|7/8|6|1484|2021
onaru-fold|2010|2015|ccuv|1|440|182|166|264|1529|59|G131A|58|5|28|9.0|200|0/0|6|211|2011
onaru-fold|2016|2021|ccuv|1|448|185|165|267|1634|58|G122A|62|5|30|9.9|199|0/0|6|875|2019
onaru-fold|2022|2026|ccuv|1|463|186|163|276|1573|58|G140A|54|5|36|8.7|200|12/6|6|1244|2023
hoshiro-sorrel|2013|2016|ccuv|1|455|184|167|270|1604|56|G138A|58|5|30|8.9|200|0/0|6|305|2015
hoshiro-sorrel|2017|2025|ccuv|1|455|184|168|270|1630|57|G139A|58|5|34|9.0|200|0/0|6|1354|2021
lakeshire-quarry|2010|2017|ccuv|1|479|184|170|286|1782|58|G136A|71|5|30|9.7|200|0/0|6|675|2011
lakeshire-quarry|2018|2024|ccuv|1|465|184|166|273|1572|57|G130A|59|5|33|9.2|200|0/0|6|846|2021
daevon-wick|2011|2022|ccuv|1|448|186|165|267|1696|59|G135A|62|5|29|9.4|200|0/0|6|706|2021
daevon-wick|2023|2026|ccuv|1|466|187|166|276|1680|-|G140A|54|5|37|9.1|200|9/5|6|563|I
wendlau-hain|2009|2017|ccuv|1|446|181|169|260|1647|57|G149A|63|5|32|8.6|200|0/0|6|273|2011
wendlau-hain|2018|2024|ccuv|1|472|183|169|279|1749|56|G137A|60|5|37|9.5|200|0/0|6|719|2021
cairnway-scree|2014|2023|ccuv|1|462|186|169|270|1788|57|G137A|60|5|34|9.7|200|0/0|6|1143|2017
cairnway-tor|2018|2026|ccuv|1|462|188|187|301|1999|52|G213A|81|5|56|7.6|200|0/20|114|1023|2019
cairnway-knap|2007|2017|ccuv|1|441|176|164|264|1474|56|G128A|51|5|24|8.9|200|0/0|6|307|2011
tanemori-grove|2009|2026|ccuv|1|460|180|174|264|1649|57|G127A|60|5|32|9.7|200|0/0|6|1046|2015
tanemori-burl|2013|2023|scuv|1|445|178|162|263|1455|59|G113A|60|5|28|9.7|190|0/2|3|774|2017
tanemori-burl|2024|2026|scuv|1|448|180|161|267|1530|-|G136A|63|5|33|8.7|190|0/0|3|687|I
onaru-mote|2018|2023|scuv|1|417|180|150|260|1399|56|G110A|50|5|26|9.6|190|0/0|3|884|2019
onaru-mote|2024|2026|scuv|1|435|183|158|266|1480|-|G110A|47|5|30|10.0|190|0/0|3|644|I
kazuno-pell|2016|2026|scuv|1|429|178|160|261|1389|60|G105A|50|5|29|9.9|190|0/0|3|790|2017
lakeshire-skerry|2013|2022|scuv|1|426|178|167|256|1382|60|G103A|53|5|25|10.0|188|0/0|3|583|2015
lakeshire-skerry|2024|2026|scuv|1|454|182|156|270|1390|-|G102F|50|5|25|10.1|190|0/0|3|472|I
isekiam-drift|2017|2023|scuv|1|438|164|159|265|1518|59|G105A|55|5|28|10.5|190|0/0|3|600|2019
seyori-copse|2022|2026|scuv|1|446|183|164|264|1480|-|G126A|47|5|32|9.0|190|10/0|3|622|2023
onaru-nib|2020|2026|scuv|1|404|177|159|252|1201|60|G90F|45|5|23|10.0|183|0/0|3|557|2021
seyori-moorland|2014|2019|suv3|1|489|193|173|279|2030|55|G220A|73|8|46|7.5|200|4/0|97|270|2017
seyori-moorland|2020|2026|suv3|1|495|193|173|285|1870|54|G220A|68|8|54|7.0|200|13/0|94|649|2021
kazuno-warden|2016|2026|suv3|1|495|203|177|282|1930|57|G209A|74|8|50|7.5|200|0/0|6|526|2017
broadwell-headland|2011|2019|suv3|1|501|200|177|287|2146|54|G216A|70|7|48|7.9|200|0/0|6|505|2015
broadwell-headland|2020|2026|suv3|1|505|200|178|303|2022|50|G224A|70|7|56|7.3|200|2/0|6|603|2021
isekiam-fell|2013|2026|suv3|1|501|196|177|290|2005|54|G194A|74|7|42|8.1|200|0/0|6|537|2015
onaru-terrace|2013|2018|ccuv|1|469|188|169|270|1640|56|G142A|66|5|34|8.9|200|0/0|6|674|2015
onaru-grand-terrace|2020|2026|suv3|1|498|198|175|290|1957|56|G217A|71|8|54|7.3|200|1/0|6|418|2021
halbrook-sojourn|2009|2020|suv3|1|489|183|170|289|1735|56|G129F|78|5|25|9.9|197|0/0|6|1116|2015
lakeshire-bastion|2021|2026|fsuv|1|535|206|192|307|2515|52|G265A|91|8|86|7.6|180|0/0|25|203|2021
corrigan-laird|2007|2020|fsuv|1|570|204|189|330|2620|51|G265A|117|8|76|7.8|180|0/0|25|201|2015
aurelis-rho|2016|2022|luxsuv|1|489|190|172|279|2020|58|G220A|73|5|58|7.4|230|4/0|91|339|2017
aurelis-rho|2023|2026|luxsuv|1|489|192|170|285|1880|-|G205A|68|5|70|7.4|230|10/5|233|310|I
falkenau-h3|2011|2026|luxsuv|1|471|189|168|286|1918|50|G185A|65|5|59|8.1|224|0/5|25|577|2019
sternholt-kestrel|2016|2026|luxsuv|1|466|188|164|287|1815|53|G180A|66|5|55|8.0|225|0/0|25|461|2019
varngart-s50|2009|2017|luxsuv|1|463|190|166|281|1850|53|G164A|75|5|50|8.7|216|0/0|25|212|2015
varngart-s50|2018|2026|luxsuv|1|468|189|166|282|1835|53|G185A|70|5|58|7.9|226|0/5|25|568|2021
norrvik-holm|2016|2026|luxsuv|1|495|201|178|298|2030|53|G235A|71|7|72|7.1|230|0/25|25|197|2019
hartmere-sovereign|2013|2026|luxsuv|1|500|207|184|292|2330|48|G250A|105|5|125|7.5|230|0/5|329|230|2019
evarra-two|2020|2026|evu|1|475|192|162|289|2003|50|E270A|78.5|5|65|5.3|217|0/0|1|1144|2021
onaru-joule|2022|2026|evu|1|464|189|161|300|2025|-|E239A|79|5|60|5.9|217|0/0|1|301|2023
wendlau-strom|2021|2026|evu|1|458|185|164|277|2068|50|E150R|77|5|52|8.5|217|0/0|1|295|2021
kazuno-linnet|1996|2005|beater|0|444|172|144|262|1130|-|G86F|50|5|17|9.9|180|0/0|13|414|I
kazuno-linnet|2006|2011|csed|0|449|175|144|270|1199|60|G104F|50|5|20|9.0|205|0/0|13|711|2011
kazuno-linnet|2012|2015|csed|0|456|175|144|267|1258|61|G107F|50|5|21|9.1|205|0/0|13|770|2015
kazuno-linnet|2016|2021|csed|0|463|188|142|270|1252|61|G118F|46.9|5|24|8.4|205|0/0|54|1537|2021
kazuno-linnet|2022|2026|csed|0|455|190|142|273|1313|61|G118F|47|5|31|8.7|205|7/0|13|938|2022
seyori-alder|2003|2008|csed|0|453|170|148|260|1150|-|G97F|50|5|18|9.2|205|0/0|5|342|I
seyori-alder|2009|2013|csed|0|454|176|147|260|1255|60|G98F|50|5|19|9.7|204|0/0|5|489|2011
seyori-alder|2014|2019|csed|0|464|178|146|270|1265|61|G98F|50|5|21|9.7|204|0/0|5|1078|2015
seyori-alder|2020|2026|csed|0|464|176|142|270|1315|61|G104F|50|5|27|9.6|205|9/0|5|1102|2021
onaru-lark|2011|2016|csed|0|455|178|145|270|1305|62|G108F|48|5|19|9.3|205|0/0|5|855|2015
onaru-lark|2017|2020|csed|0|462|180|144|270|1280|61|G110F|53|5|21|9.0|205|0/0|5|742|2019
onaru-lark|2021|2026|csed|0|467|182|141|272|1236|61|G110F|47|5|25|8.8|205|4/0|5|896|2021
hoshiro-teal|2004|2013|csed|0|460|176|147|264|1354|62|G110F|55|5|20|9.4|205|0/0|5|826|2011
hoshiro-teal|2014|2018|csed|0|458|180|146|270|1352|60|G116F|50|5|21|9.0|205|0/0|5|569|2015
lakeshire-orrin|2011|2019|csed|0|460|180|148|268|1399|61|G103F|59|5|20|10.1|205|0/0|5|888|2015
wendlau-jarn|2011|2018|csed|0|465|178|145|265|1364|60|G110F|55|5|22|9.4|205|0/0|5|625|2015
wendlau-jarn|2019|2026|csed|0|472|181|146|269|1350|59|G110F|50|5|25|9.4|205|0/0|5|747|2021
isekiam-tansy|2007|2026|csed|0|463|176|150|270|1293|60|G97F|50|5|20|10.0|202|0/0|5|925|2015
daevon-arbour|2010|2026|csed|0|456|178|143|270|1318|62|G110F|50|5|22|9.2|205|0/0|5|937|2015
broadwell-pivot|2005|2018|csed|0|453|183|147|265|1340|60|G119F|47|5|20|8.8|205|0/0|5|856|2015
seyori-calloway|2007|2011|msed|0|481|182|146|278|1500|60|G126F|70|5|27|9.1|210|1/0|5|236|2011
seyori-calloway|2012|2017|msed|0|485|182|147|278|1467|62|G133F|64|5|27|8.6|210|3/0|5|331|2015
seyori-calloway|2018|2026|msed|0|489|183|148|283|1495|60|G151F|60|5|34|7.9|210|12/0|5|626|2021
kazuno-marlow|2003|2026|msed|0|486|185|147|278|1496|61|G138F|65|5|28|8.5|210|2/0|5|1305|2015
onaru-sable-bay|2006|2023|msed|0|486|187|148|281|1475|61|G138F|70|5|26|8.4|210|1/0|5|843|2015
broadwell-fathom|2006|2020|msed|0|488|186|146|284|1554|59|G130F|62|5|25|9.1|210|2/1|5|791|2015
halbrook-regis|2007|2017|msed|0|490|181|147|275|1575|60|G137F|60|5|24|8.9|210|0/0|5|318|2015
halbrook-bailiff|2006|2023|fsed|0|504|191|148|305|1785|56|G218R|70|5|38|6.8|209|0/0|8|241|2015
broadwell-magistrate|1998|2011|fsed|0|538|199|144|290|1900|56|G186R|72|6|36|8.1|209|0/0|8|68|2011
lakeshire-capitol|2006|2016|fsed|0|509|185|149|281|1613|61|G157F|64|6|28|8.1|209|0/0|8|263|2011
falkenau-d3|2006|2018|luxcar|0|463|181|143|281|1630|50|G180A|60|5|46|7.4|240|0/0|10|311|2015
falkenau-d3|2019|2026|luxcar|0|471|183|144|285|1770|52|G190A|59|5|58|7.5|240|0/10|10|176|2021
sternholt-cygnet|2008|2026|luxcar|0|469|181|144|284|1625|55|G180A|66|5|48|7.4|240|0/0|10|605|2017
varngart-s40|2009|2025|luxcar|0|473|181|140|282|1565|56|G185A|58|5|47|7.0|240|0/0|10|339|2019
evarra-one|2018|2026|evc|0|469|185|144|288|1847|48|E293A|78.8|5|60|4.7|217|0/0|1|629|2021
lakeshire-cavanagh|1995|2005|beater|0|459|172|139|264|1215|-|G104F|54|5|16|9.1|180|0/0|3|288|I
broadwell-tarn|1996|2007|beater|0|502|185|142|276|1500|-|G116F|68|6|25|9.7|180|0/0|3|175|I
hoshiro-plover|1995|2003|beater|0|442|170|141|261|1170|-|G97F|55|5|16|9.3|180|0/0|3|90|I
halbrook-atomy|1995|2005|beater|0|443|171|142|267|1190|-|G98F|47|5|15|9.3|180|0/0|3|129|I
seyori-alder-tourer|2003|2014|hatch|2|437|177|156|260|1485|62|G98F|50|5|20|10.9|194|0/0|3|402|2011
hoshiro-teal-hatch|2019|2026|hatch|2|446|179|144|273|1336|61|G139F|51|5|27|7.8|200|0/0|3|527|2021
wendlau-gauss|2010|2021|hatch|2|425|180|145|263|1378|60|G110F|50|5|23|9.5|200|0/0|3|769|2017
seyori-prism|2004|2026|hatch|2|446|175|148|271|1380|60|H100F|45|5|28|10.2|200|100/0|3|323|2011
lakeshire-spool|2017|2023|evc|2|417|177|159|260|1625|56|E150F|66|5|45|7.1|217|0/0|1|246|2021
isekiam-frond|2018|2025|evc|2|448|179|156|270|1560|58|E110F|40|5|44|8.7|216|0/0|1|183|2019
kazuno-wren|2007|2020|sub|2|411|170|152|250|1121|62|G87F|41|5|17|9.8|180|0/0|2|511|2011
seyori-yarrow|2006|2018|sub|2|383|170|153|246|1071|60|G79F|42|5|16|10.2|180|0/0|2|552|2011
onaru-finch|2006|2020|sub|2|412|170|145|257|1159|62|G103F|43|5|16|8.8|180|0/0|2|923|2015
isekiam-thimble|2007|2021|sub|2|415|170|154|260|1096|60|G81F|41|5|16|10.2|180|0/0|2|621|2015
daevon-rook|2006|2023|sub|2|436|172|146|257|1131|63|G103F|43|5|17|8.7|180|0/0|2|662|2015
tokagi-midge|2014|2024|sub|2|378|167|151|245|895|61|G55F|35|5|15|11.8|164|0/0|2|200|2015
lakeshire-flint|2013|2022|sub|2|364|160|148|239|1019|64|G73F|35|4|15|10.4|180|0/0|2|165|2017
tanemori-heath|2005|2026|wagon|2|482|184|168|275|1614|57|G131A|70|5|33|9.3|205|0/0|3|716|2015
wendlau-gauss-tourer|2009|2019|wagon|2|456|180|152|263|1445|59|G125A|55|5|28|8.9|205|0/0|3|173|2017
wendlau-gauss-rs|2010|2026|sport|2|425|180|145|263|1378|60|G164F|50|5|34|7.0|231|0/0|12|288|2017
tanemori-apex|2008|2026|sport|3|459|178|147|265|1543|60|G200A|60|5|34|6.6|247|0/0|12|302|2017
broadwell-stallard|2005|2026|sport|3|478|192|138|272|1681|54|G324R|61|4|44|4.9|250|0/0|12|557|2017
lakeshire-cinder|2010|2024|sport|3|478|188|135|281|1685|52|G339R|72|4|42|4.7|250|0/0|12|179|2017
halbrook-gauntry|2008|2023|sport|3|502|192|145|295|1852|56|G280R|70|5|45|5.8|250|0/0|12|172|2017
hoshiro-kite|2006|2026|sport|3|391|173|124|231|1058|53|G116R|45|2|35|7.6|220|0/0|12|78|2017
seyori-swift-bay|2013|2026|sport|3|424|178|132|257|1254|55|G153R|50|4|32|6.9|234|0/0|12|98|2017
kazuno-linnet-coupe|2001|2020|sport|3|444|175|136|265|1178|60|G104F|50|5|20|8.9|204|0/0|12|485|2011
reinhart-nine|2005|2026|exotic|3|449|185|130|245|1480|38|G309R|64|4|135|4.6|302|0/0|20|96|2017
lakeshire-vantor|2014|2026|exotic|3|463|193|123|272|1530|40|G369R|70|2|90|4.1|305|0/0|20|56|2021
casarotti-falco|2015|2025|exotic|3|446|192|117|262|1422|43|G449A|80|2|320|3.4|330|0/0|20|3|2017
broadwell-drover|2004|2014|pickup|-|581|200|194|368|2522|-|G231A|98|6|38|8.4|172|0/0|13|1096|2011
broadwell-drover|2015|2020|pickup|-|584|203|196|368|2130|58|G242A|98|6|50|7.2|172|0/0|13|1613|2019
broadwell-drover|2021|2026|pickup|-|584|203|196|369|2134|58|G298A|98|6|64|6.2|172|3/0|33|2471|2021
stagmoor-tusk|2009|2018|pickup|-|574|201|195|357|2245|57|G294A|98|6|42|6.5|172|0/0|34|1108|2015
stagmoor-tusk|2019|2026|pickup|-|592|202|197|367|2255|57|G294A|98|6|62|6.5|172|0/0|65|1340|2021
lakeshire-highline|2007|2013|pickup|-|570|203|188|365|2397|58|G235A|98|6|38|8.0|172|0/0|15|358|2011
lakeshire-highline|2014|2018|pickup|-|573|203|188|365|2394|58|G265A|98|6|46|7.3|172|0/0|15|469|2017
lakeshire-highline|2019|2026|pickup|-|589|206|192|374|2184|-|G265A|91|6|60|6.8|172|0/0|15|1184|2021
corrigan-strath|2007|2018|pickup|-|573|203|188|365|2394|58|G265A|98|6|46|7.3|172|0/0|15|895|2015
corrigan-strath|2019|2026|pickup|-|589|206|192|374|2193|58|G265A|91|6|66|6.9|172|0/0|15|1371|2021
seyori-timberline|2022|2026|pickup|-|593|203|198|370|2445|-|G290A|122|5|66|6.9|172|7/0|460|229|2023
broadwell-drover-volt|2022|2025|pickup|-|584|203|192|369|2728|-|E420A|137|5|85|4.8|172|0/0|15|71|I
broadwell-drover-hd|2008|2026|hd|-|670|203|206|447|3347|-|D336A|182|6|80|7.8|155|0/0|20|1610|2019
stagmoor-tusk-hd|2010|2026|hd|-|659|202|199|429|3085|59|D276A|189|6|78|8.5|155|0/0|20|716|2019
corrigan-strath-hd|2007|2026|hd|-|598|203|199|390|2918|-|G268A|136|6|66|8.4|155|0/0|20|875|2019
seyori-juniper|2005|2026|mpickup|-|572|190|179|357|1975|58|G207A|80|5|44|7.6|180|0/0|8|678|2017
broadwell-packhorse|2019|2026|mpickup|-|536|186|181|322|2014|57|G201A|68|5|43|7.9|180|0/0|8|187|2021
lakeshire-butte|2015|2026|mpickup|-|571|189|179|357|1932|57|G230A|80|5|42|7.0|180|0/0|8|294|2017
kazuno-tillage|2006|2026|mpickup|-|533|200|180|318|2015|58|G209A|74|5|46|7.7|180|0/0|8|223|2017
broadwell-pony-cart|2022|2026|mpickup|-|507|184|188|308|1667|59|H143F|52|5|34|8.9|180|100/0|8|146|2023
halbrook-hearthway|2008|2020|minivan|-|514|200|172|308|2050|56|G211F|76|7|29|8.7|180|0/0|3|1393|2015
halbrook-hearthway|2017|2026|minivan|-|519|202|178|309|2215|55|G214F|72|7|52|9.1|180|0/25|3|368|2021
seyori-larch|2011|2020|minivan|-|508|198|181|303|2045|56|G198F|76|8|37|9.1|180|0/0|3|326|2015
seyori-larch|2021|2026|minivan|-|517|199|177|306|2150|-|H183A|68|8|52|10.0|180|100/0|3|268|2021
kazuno-commons|2005|2026|minivan|-|518|198|172|300|2046|55|G209F|74|8|46|8.7|180|0/0|3|562|2019
daevon-gather|2006|2026|minivan|-|512|199|174|306|2005|57|G206F|80|8|40|8.7|180|2/0|3|332|2021
broadwell-haulage|2015|2026|van|-|598|207|280|375|2418|-|G205R|95|2|52|11.2|160|0/0|6|585|2019
sternholt-porter|2010|2026|van|-|592|202|273|366|2353|-|D120R|93|2|60|16.3|157|0/0|6|254|2017
stagmoor-freightman|2014|2026|van|-|541|205|252|345|2145|-|G209F|91|2|50|10.1|160|0/0|6|264|2019
lakeshire-drayman|2003|2026|van|-|569|202|207|343|2400|53|G206R|117|2|42|11.1|160|0/0|6|460|2017
broadwell-haulage-mini|2010|2023|van|-|481|184|179|306|1624|55|G126F|60|2|32|12.1|160|0/0|6|190|2015
lakeshire-highline-hd|2007|2026|hd|-|598|203|199|390|2918|-|G268A|136|6|64|8.4|155|0/0|20|766|2019
```

Sizes, wheelbases, masses and front shares come from the Transport Canada file named in the last column, for the common trim. For the 14 rows marked `I` they are inferred from published sizes of the same class. A `-` in the front column (26 rows) means that no usable value was found, so use the `front` of the handling parent below. Engine power, tank size, battery size, new price and annual sales are inferred for a typical trim, unless a figure is quoted in References. New prices are in 2026 dollars, including for models no longer sold, because the used formula needs one price level.

### How shares were made

1. Each row has a sales rate in thousands a year. For 2024 the rows give the F-Series 135.4 (real 133.9), RAV4 77 (77.6), CR-V 55 (55.4), Rogue 33 (32.7), Civic 32 (31.8), Escape 32 (31.0) and Kona 30 (30.0). The rows cover 1.27 million sales a year. Smaller sellers are folded into the nearest model of the same class, so no unlisted "other" row is needed.
2. A vehicle of age `a` years is still on the road with probability `S(a) = exp(−(a/15.6)^1.6)`. At a level 1.8 million sales a year this gives 25.14 million vehicles, against the real 25.3 million, and a mean age of 9.8 years. S is 1 at age 0, 0.61 at 10, 0.23 at 20 and 0.06 at 30. The curve is inferred from those two totals.
3. A row's weight is its rate times the sum of `S(2026.5 − year)` over its model years.
4. Weights are scaled inside each class to 44.0% multi-purpose and 33.3% cars. The remaining 22.7% is split into 17.7% pickups and 5.0% vans, in proportion to the rows' own weights, because Statistics Canada's summary does not split it.
5. Electric sales rates were multiplied by 1.45 so that the 2023 model year is 7.5% zero-emission, of which 5.8 points are battery-electric. Ontario's real figure is 7.4%. The cost is a fleet that is 2.87% battery-electric, against 2.46% for Canada in 2025.
6. Shares are rounded to thousandths of a percent and the last few units go to the largest row, so that the sum is exact.

My script gives these totals for the table above:

|Measure|Catalogue|Real figure|
|---|---|---|
|Battery-electric|2.87%|2.46%, Canada 2025|
|Hybrid|2.93%|3.05%, Canada 2025|
|Plug-in hybrid|0.95%|0.99%, Canada 2025|
|Diesel|2.58%|not compared|
|Mean model year|2018.7||
|Before 2008 / 2008–15 / 2016–20 / 2021 on|3.3 / 22.8 / 30.8 / 43.1%||
|F-Series, all rows|6.86%||
|RAV4 / Civic / CR-V|5.42 / 4.86 / 4.18%||

A share times the region's 367,740 household vehicles gives the number of that model in both cities and the townships. The Drover family is 25,227 vehicles. The rarest row, `casarotti-falco-2015` at 0.003%, is 11.

|Code|Segment|Rows|Share %|Handling parent|Palette|Family item|
|---|---|---|---|---|---|---|
|`ccuv`|compact crossover|30|27.725|`suv`|mainstream|compact-crossovers-2008-2018, compact-crossovers-2019-2026|
|`scuv`|subcompact crossover|10|6.613|`suv`|mainstream|subcompact-crossovers|
|`suv3`|midsize or three-row SUV|8|4.624|`suv`|mainstream|midsize-three-row-suvs|
|`fsuv`|full-size SUV|2|0.404|`suv`|luxury|full-size-suvs|
|`luxsuv`|luxury SUV|8|2.894|`suv`|luxury|luxury-suvs|
|`evu`|electric crossover|3|1.740|`ev`|electric|battery-electric-cars|
|`evc`|electric car|3|1.058|`ev`|electric|battery-electric-cars|
|`beater`|old high-mileage car|5|1.096|`oldsedan`|mainstream|old-beaters-1995-2007|
|`csed`|compact sedan|19|15.833|`sedan`|mainstream|compact-sedans-2005-2015, compact-sedans-2016-2026|
|`msed`|midsize sedan|7|4.450|`sedan`|mainstream|midsize-sedans|
|`fsed`|full-size sedan|3|0.572|`oldsedan`|mainstream|legacy-full-size-sedans|
|`luxcar`|luxury car|4|1.431|`sedan`|luxury|luxury-cars|
|`hatch`|compact hatchback|4|2.021|`sedan`|mainstream|compact-sedans-2005-2015, compact-sedans-2016-2026|
|`sub`|subcompact|7|3.634|`hatch06`|mainstream|subcompact-cars|
|`wagon`|wagon|2|0.889|`suv`|mainstream|wagons-and-hatch-wagons|
|`sport`|sports car or coupe|8|2.159|`coupe`|sport|sports-and-performance-cars|
|`exotic`|exotic|3|0.155|`exotic`|sport|exotic-supercars|
|`pickup`|full-size pickup|12|12.205|`pickup`|mainstream|full-size-pickups|
|`hd`|heavy-duty pickup|4|3.967|`pickup`|work|heavy-duty-pickups|
|`mpickup`|midsize pickup|5|1.528|`pickup`|mainstream|midsize-pickups|
|`minivan`|minivan|6|3.249|`minivan`|mainstream|minivans|
|`van`|cargo van|5|1.753|`minivan`|work|cargo-and-trade-vans|

Three exceptions follow the drive layout: `halbrook-bailiff-2006` and `broadwell-magistrate-1998` use `coupe` because they are rear-driven, and `kazuno-linnet-coupe-2001` uses `sedan`. Every row with power `E` uses `ev`, including the electric Drover.

### Which model a car is

Every light vehicle in the world gets its row from its own key by a pure function, never from a running random sequence.

- Key: `parking.key` for a parked car, `driver/ID` for a moving car with traffic id `ID`, and `x/y/z/body` with two decimals for the 110 raised-deck cars that have no parking key. A traffic car that the player takes already gets the key `driver/ID` from `cabins.ts`, so it keeps its model. Test for a numeric `id` first: a traffic driver can also carry a `parking` object, and the one in the test fixture has the key `test`.
- `draw(salt, key)`: start with `h = 2166136261`. For each character of `vehicle-catalogue/1/SALT/KEY`, set `h = imul(h XOR code, 16777619)`. Then apply `h ^= h>>>16`, `h = imul(h, 0x85ebca6b)`, `h ^= h>>>13`, `h = imul(h, 0xc2b2ae35)`, `h ^= h>>>16`, and divide the unsigned result by 2^32. The result is at least 0 and below 1. The final mixing is needed because neighbouring stalls have nearly equal keys.
- Row: `draw('row')` times the total share of the rows with the car's current body, then walk the rows in table order until the running sum passes it.
- Model year: `draw('year')` over the row's years, weighted by `S(2026.5 − year)`.
- Powertrain: `draw('power')` × 100. Below the hybrid percent the car is a hybrid. Below hybrid plus plug-in it is a plug-in with a 15 kWh battery (chosen, a common size). Otherwise it is the row's own type.

The number 1 in the prefix is the assignment version. Raising it gives every car a new model, so change it only when a save migration goes with it. Adding a row changes some assignments within its body, for the same reason.

I ran this over the live `site.cars` in Node. There are 6,663 cars with 6,663 different keys: 1,681 sedans, 1,673 utilities, 1,701 hatches and 1,608 sports. All 126 rows that have a body appear. The largest gap between a row's count and its expected count is 3.0 standard deviations (`isekiam-fell-2013`, 34 cars against 20.4), which is ordinary for 126 rows. By era the cars number 334, 1,864, 2,168 and 2,297. 227 are electric, where today's code makes 1,216 of the 6,553 enterable cars electric. 131 are exotic, and 2 of those are the Falco. Three neighbouring cars used as examples and by the checks are:

|Key|Model|
|---|---|
|`257.45/-246.19/1`|2023 Onaru Fold (`onaru-fold-2022`), a hybrid by its power draw|
|`252.57/-243.25/0`|2004 Hoshiro Teal (`hoshiro-teal-2004`)|
|`250.09/-242.19/3`|2022 Tanemori Apex (`tanemori-apex-2008`)|

**The current lots do not yet show the real mix.** Parked bodies are drawn evenly, so 24% are sports cars, where the catalogue has 2.6% among the four bodies. Sedans should be 31.1%, utilities 56.9% and hatches 9.4%. The 32 rows without a mesh, 22.7% of the fleet, cannot appear at all. This item does not move or swap parked cars, and `Traffic.spawn` keeps its own body list. `drawModel(key)` below draws from all 158 rows for `traffic-population-mix` and `parked-vehicles`, which own the correction.

### How a car drives now

Until `vehicle-handling-physics` has code, the catalogue supplies the profile that the game already uses. In the live game `physics-and-ragdoll/cars.ts` moves the car: its `request` reads `drive.profile` for power, top speed, steering, braking and electric drag, and the solver body takes the mass once, when it is attached. The simpler motion inside `Driving.step` runs only where no solver exists, as in the flat Node fixture.

- `mass` = kerb + 75 kg. `top` = table top speed / 3.6 m/s.
- `acceleration` = I / launch, where `I` is the integral of `dv / (1 − 0.71·(v/top)^1.7)` from 0 to 27.78 m/s, in 1,000 midpoint steps. This makes the existing power curve reach 100 km/h in the table's time. In 72 Hz steps of the flat fixture the Linnet takes 8.40 s against 8.4, the Midge 11.81 against 11.8 and the Falco 3.40 against 3.4. Through the real solver on a flat plate, with the hook patched in, they take 8.42, 11.82 and 3.77 s, the Evarra Two 5.32 and the Fen of 2019 8.32. Only the Falco loses time, 0.37 s, because its tyres slip. Accept that.
- `steer` = `0.223·sqrt(1450/mass)`, times 1.09 for body 3. `brake` = 13 for body 3 and 10.8 for the rest. Both are today's formulas without the random factor.
- `electric` is true for power `E`. `rare` is true for segment `exotic`.
- `worn` is true for model years up to 2008. It multiplies acceleration by 0.8 and braking by 0.79. The 18-year age and the 0.8 are chosen so that an old car feels tired and still keeps up with traffic. 0.79 is today's value. 443 of the 6,553 enterable cars are worn. `vehicle-condition-and-wear` replaces this flag.

|Car|Mass kg|Acceleration m/s²|Top m/s|Launch s|
|---|---|---|---|---|
|2023 Onaru Fold|1,648|3.49|55.6|8.7|
|2004 Hoshiro Teal, worn|1,429|2.58|56.9|11.7|
|2022 Tanemori Apex|1,618|4.47|68.6|6.6|
|Evarra Two|2,078|5.66|60.3|5.3|
|Tokagi Midge|970|2.69|45.6|11.8|
|Casarotti Falco|1,497|8.47|91.7|3.4|

The accelerations use the rounded launch times of the table, because those are what ships. The Falco's 91.7 m/s is a little above the 89.3 m/s that today's formula can reach, and in the same solver run it reached 91.7 m/s on a straight plate without leaving its line. Bumps and steering at that speed have not been tried.

Launch times come from `c·((kerb + 75)/kW)^0.75`, with `c` 1.37, electric 1.15. Vans multiply that by 1.25 and minivans by 1.12, because in my model the plain formula was quicker than their tyres allow. Top speed is the lower of a segment limit and the speed where 80% of engine power equals drag and rolling resistance, `0.6·CdA·v³ + 0.012·m·9.81·v`. The segment limits are chosen from the usual electronic limits, such as 172 km/h for pickups and 180 for minivans.

### Handling rows

When `vehicle-handling-physics` is present, `handlingValues(id)` builds a full row for its `register`:

1. Copy the parent row. Replace `m` with kerb + 75, `wb`, `front` where known, `track` with 0.858 × width (the mean ratio in the Transport Canada files for these rows), `gov` with the top speed, and `CdA` with `Cd × 0.85 × width × height`.
2. `Cd` by segment is chosen from published class values: evc 0.25, evu 0.26, luxcar 0.27, msed 0.28, csed 0.29, hatch and minivan 0.31, fsed, sub, wagon and exotic 0.32, ccuv 0.33, scuv, luxsuv, beater and sport 0.34, suv3 0.35, van 0.36, fsuv 0.37, pickup and mpickup 0.40, hd 0.46.
3. Set `drive` to 1 for `F` and 0 for `R`. For `A` use 0.75 with parent `suv`, 0.42 with `ev`, 0.35 with `pickup` and 0.40 with the rest.
4. Scale torque `T`, and for `ev` the 300 kW limit too, by bisection between 0.25 and 2.5 until `straight(values)` meets the launch time. Twenty halvings leave an error below 0.01 s.

`straight` is a small straight-line model that ships with this item: the parent's torque curve, gears, shift time and converter, a drive force limited to 0.97·μ on each driven axle with weight transfer, drag as above, and 4% added for rotating mass, at 240 steps a second. On the unmodified parents it gives 9.42 s for `sedan`, against 10.30 in the handling spec, 9.12 against 9.69 for `suv`, 6.36 against 6.65 for `pickup`, 4.84 against 4.73 for `coupe` and 4.27 against 4.33 for `ev`. So it is good to about 10%. Once the real `bench` exists, repeat the bisection against it.

In my run all 158 rows met their time and their top speed within 5%, with scales from 0.30 (`hoshiro-kite-2006`, a light car on the coupe's big engine) to 2.32 (`hartmere-sovereign-2013`), median 0.99. Tyre grip, springs and gears stay those of the parent.

### Prices

- **New.** The table price times 100,000 is whole cents. The 72 rows with a last year of 2026 are on sale new.
- **Used.** `value(id, year, km)` is `new × 0.9 × exp(−0.092·age − 0.30·(km − 15,000·age)/100,000)`, never below $1,500, rounded to a cent. Age is 2026 minus the model year, at least 0.

|New|Age|km|Value|
|---|---|---|---|
|$24,000|0|0|$21,600|
|$24,000|10|150,000|$8,608|
|$24,000|10|300,000|$5,489|
|$24,000|10|0|$13,500|
|$24,000|25|375,000|$2,166|
|$15,000|30|450,000|$1,500, the floor|
|$320,000|1|15,000|$262,686|

The 0.9 is the first-day loss and is chosen. The other two rates are fitted to the 52 Kitchener listings with the real model's own new price: the median ratio of formula to asking price is 1.01, the middle 80% lie between 0.64 and 1.74, and 34 of 52 are within a quarter. The spread is condition and trim, which `vehicle-condition-and-wear` and the seller add. With the rows mapped below, the lowest listing value is $3,758. The mean value over the whole fleet is $20,690 and the mean new price $37,926.

### Theft appeal

For the ten vehicles in the CBC list, the rate is the 2024 count divided by the vehicles of that kind in Ontario (share × 9.361 million). 70% of the count goes to the generation with the most stolen model year and the rest to the others by share. The 70% is chosen, because the source gives only the peak year. Other rows have chosen class rates, from 1 for electric cars to 25 for luxury SUVs.

|Tier|Per 10,000 a year|Rows|Example|
|---|---|---|---|
|1|0 to 4|39|any subcompact|
|2|5 to 14|80|most sedans and crossovers|
|3|15 to 49|29|most full-size pickups|
|4|50 to 149|7|`kazuno-vale-2023`, 63|
|5|150 and more|3|`seyori-timberline-2022`, 460|

Crimes pick a target with weight `theft` and show or speak only of the tier. The table implies about 15,164 thefts a year in Ontario. I did not find a published total to compare it with.

### Colours

Five palettes, in percent. Mainstream is the Axalta table. The others are chosen by shifting it towards what each class wears: white vans and work trucks, dark luxury cars, bright sports cars.

|Colour|Hex|Mainstream|Work|Luxury|Sport|Electric|
|---|---|---|---|---|---|---|
|white|eef2ef|31|62|28|18|36|
|grey|434b52|21|10|22|18|20|
|black|13171d|19|10|32|20|20|
|blue|25374a|10|5|8|15|12|
|silver|bac1ca|8|6|6|3|4|
|red|601a21|7|6|2|17|8|
|green|24312e|2|1|1|0|0|
|yellow|d9a91e|1|0|0|6|0|
|brown|4a3b31|1|0|1|0|0|
|orange|cd691b|0|0|0|3|0|

`paint(id, key)` returns a colour by `draw('paint', key)`. This item changes no car's colour. `vehicle-paint-dirt-and-salt` decides when the palettes replace the 16 current parking finishes and the 21 traffic colours. The colour of a car on screen can therefore differ from `paint` until then.

### Fittings other items asked for

- **Radio.** Fitted in every light row, with the speaker 0.9 m above the ground at the car's centre, as `radio-broadcast-system` assumes. Default stations by segment: `luxcar`, `luxsuv` and `fsuv` get `classical-907` and `public-891`; `van`, `hd` and `pickup` get `talk-570` and `hits-915`; `sub`, `beater`, `sport` and `hatch` get `campus-883` and `hits-915`; the rest get `hits-915` and `public-891`. The pairing is chosen to suit likely owners.
- **Doors.** `frameless` for `sport` except `tanemori-apex-2008`, `kazuno-linnet-coupe-2001` and `wendlau-gauss-rs-2010`, and for `exotic` and Evarra. `framed` for the rest. The driver's handle sits at half the width from the centre line, 0.55 × height above the ground and 0.10 × wheelbase behind the middle of the wheelbase. The lock button is 0.04 m inboard and at 0.64 × height. These are chosen for `job-locksmith` until a model's asset supplies sockets, which then win.

### The other vehicles

These rows have no share of the light fleet. How many exist, and where, belongs to the item named. All values are typical class sizes, chosen from general knowledge, and an owner's spec with a measured vehicle replaces them through a new revision. The first row's size and mass and the box truck's match `vehicle-handling-physics`. Columns: id, item, length, width and height in cm, kerb kg, power, capacity in L or kWh, seats, new price in thousands, top km/h, theft tier. Power `M` is a person's muscle and `X` is external electric supply.

```text
transit-bus-12m|grt-bus-fleet|1219|259|315|12925|D209R|473|38|750|100|1
transit-bus-electric|grt-bus-fleet|1219|259|335|14900|E300R|525|37|1300|100|1
transit-bus-articulated|grt-bus-fleet|1840|259|315|19500|D246R|473|57|1100|100|1
light-rail-vehicle|ion-light-rail-vehicles|3020|265|360|48200|X560A|0|56|5000|80|1
paratransit-minibus|mobilityplus-paratransit|730|244|290|4900|G240R|151|14|180|120|1
school-bus-full|school-buses|1200|244|320|10900|D164R|227|72|170|100|1
school-bus-short|school-buses|700|230|290|5000|G224R|150|20|110|110|1
highway-coach|go-and-intercity-coaches|1370|259|350|16800|D325R|690|57|800|110|1
double-deck-coach|go-and-intercity-coaches|1290|259|391|18500|D336R|620|81|1100|105|1
diesel-locomotive|intercity-trains|2070|320|470|131000|D2980A|8300|2|7500|150|1
bilevel-rail-coach|intercity-trains|2590|300|485|50000|-|0|150|4000|150|1
police-sedan|police-vehicle-fleet|504|191|150|1960|G218A|70|5|75|225|1
police-utility|police-vehicle-fleet|505|200|178|2135|H237A|68|5|85|220|1
ambulance-van|paramedic-vehicles|680|215|285|4300|G224R|150|4|260|140|1
fire-pumper|fire-apparatus|950|254|305|16500|D336R|190|6|1200|105|1
fire-aerial|fire-apparatus|1250|254|355|31000|D373R|250|6|2400|100|1
fire-rescue|fire-apparatus|1050|254|335|19000|D336R|190|6|1500|105|1
tow-wrecker|tow-trucks|720|235|260|6400|D243R|150|3|170|120|2
tow-flatbed|tow-trucks|930|250|270|8200|D194R|190|3|210|110|2
box-truck-5m|box-trucks-and-moving-rentals|700|240|310|4225|G239R|150|3|80|137|2
box-truck-8m|box-trucks-and-moving-rentals|1010|259|380|7300|D164R|190|3|140|110|2
highway-tractor|semi-trucks-and-trailers|720|259|400|8200|D336R|900|2|220|110|3
trailer-16m|semi-trucks-and-trailers|1615|259|411|6400|-|0|0|65|110|2
dump-truck|construction-equipment|850|259|320|12500|D298R|380|2|260|105|2
excavator-20t|construction-equipment|950|280|300|20500|D110A|350|1|290|5|2
wheel-loader|construction-equipment|780|255|335|13500|D127A|220|1|300|40|2
skid-steer|construction-equipment|350|180|205|3100|D55A|95|1|85|18|3
road-roller|construction-equipment|580|215|300|10500|D85A|230|1|180|12|1
bucket-truck|utility-company-trucks|850|250|350|11500|D224R|190|2|350|105|1
waste-side-loader|waste-collection-trucks|1000|259|400|16500|D261R|280|2|480|95|1
plow-truck|snow-clearing-fleet|1050|320|340|15500|D298R|380|2|380|90|1
sidewalk-plow|snow-clearing-fleet|380|145|215|2900|D75A|90|1|160|35|1
city-service-pickup|municipal-service-fleet|598|203|205|3100|G268A|136|5|75|155|2
campus-utility-cart|campus-service-vehicles|305|125|190|560|E5R|8|2|20|40|2
motorhome|campers-rvs-and-trailers|760|240|330|5400|G242R|208|6|140|120|2
travel-trailer|campers-rvs-and-trailers|760|244|325|2900|-|0|0|45|110|3
stretch-limousine|limousines-party-buses-and-hearses|850|195|155|2700|G224R|78|10|130|160|1
hearse|limousines-party-buses-and-hearses|650|195|180|2450|G231R|78|2|150|160|1
armoured-truck|armoured-cash-trucks|760|244|300|8800|D194R|190|3|250|105|1
farm-tractor|farm-tractors-and-implements|480|250|300|6500|D110A|250|1|190|40|2
forklift|forklifts-and-pallet-jacks|370|122|215|4300|E15F|35|1|50|18|1
ice-resurfacer|ice-resurfacers|430|215|225|4100|E40A|60|1|220|16|1
golf-cart|golf-carts-and-go-karts|240|120|180|410|E4R|5|2|15|25|2
solar-race-car|student-design-team-vehicles|500|180|110|300|E4R|5|1|200|90|1
```

Motorcycles, scooters and bicycles need different fields, so they are templates with the same id rule. `motorcycle-riding` and `bicycle-family` add variants.

```text
motorcycle-standard|motorcycles-and-scooters|210|80|112|195|G55R|15|2|11|200|3
motorcycle-cruiser|motorcycles-and-scooters|240|95|115|305|G60R|18|2|22|175|3
gas-scooter|motorcycles-and-scooters|190|70|115|115|G7R|6|2|4|90|2
city-bicycle|bicycle-family|180|62|105|15|M0.1R|0|1|0.8|35|3
electric-bicycle|bicycle-family|185|65|110|25|E0.5R|0.5|1|2.5|32|4
```

The four classic, collector, tuner and rideshare families use light rows: `classic-and-collector-cars` adds rows with first years before 1990 and a share of 0, `modified-tuner-cars` and `job-taxi-rideshare-driver` refer to existing rows and add parts, livery or both.

## States and edge cases

- **Unknown id.** `row(id)` and `special(id)` follow the alias list, then return undefined. `value`, `newPrice`, `theft`, `paint`, `palette`, `fittings` and `handlingValues` throw an error that names the unknown id. None returns another model silently. `rowOf(car)` always returns a row for a car without a `build`, because every body has rows.
- **Retired or renamed row.** Move the id to `aliases`, a map of old id to `{id, since}`. Reject chains longer than one step and cycles when the table loads. `SIM-CIVIC-01` is an alias of `kazuno-linnet-2016`.
- **Changed row.** Raise its revision. A saved vehicle stores id and revision. If the revision differs, use the new row, keep the saved fuel but limit it to the new capacity, and never change its price already paid.
- **Vehicles the player built.** `crafting-system` parks vehicles that carry a `build` with their own `tune`, size and wheels. They are not models. `rowOf` and `profile` return undefined for them, `tune` is not asked, and `counts()` leaves them out.
- **Bad table.** Validation covers: 158 unique light ids, share sum 100,000, no share below 1, `to` not before `from`, positive sizes, wheelbase below length, front share between 38 and 65 where given, capacity above 0, seats from 2 to 8, palette sums of 100, each segment, make and alias known. A failure stops the build, which is the real protection. The feature host stops every feature and the map when one `setup` throws, so `setup` must catch its own validation error, log one line and return a service whose `ready` is false. That service installs no hook and registers no price, its queries throw `catalogue unavailable`, and driving keeps `handling()`. Importing `table.ts` or `catalogue.ts` must never throw, because the fleet quest imports them before the host exists.
- **Prices refused.** `registerPrices` throws on an overlap or a bad row. Catch it in `setup`, log one line and keep everything else working. `newPrice` still answers, and economy quotes for new vehicles return `missing`.
- **Catalogue not started or released.** Driving uses `handling()` as today. The live game draws its first frame after every setup has finished, so no solver body exists before the hook. If economy fails in an update, the host releases it and everything that requires it, including this item. Cleanup removes the hook and the prices. The car being driven keeps its profile until it is left, and bodies already attached keep their mass until they are removed.
- **Boundary draws.** A draw of 0 picks the first row. A draw just below 1 picks the last, and if rounding leaves a remainder the last row is used. A row with one model year ignores the year draw.
- **Hybrid draws.** `seyori-fen-2026` is listed as `H`, with 100% hybrid and 15% plug-in. Test plug-in first when the two percentages sum to more than 100, so 15% are plug-ins and the rest hybrids. `H` and `E` rows whose mix is `0/0` keep their own type.
- **Traffic ids after a reload.** Traffic numbers restart on each load, so moving cars get models from the new ids. Only parked and owned cars persist. A driver that travels out of sight leaves `traffic.cars` for a time and has the same id, so the same model, on return. `traffic-population-mix` replaces this with real owners.
- **Mesh and row disagree.** A 383 cm Yarrow is drawn with the 429 cm hatch mesh. Collision, doors and lamps keep the mesh's size until a family item ships the body. The quest's visiting car also follows its listing's `shapeEstimate`, not the row's body. Only mass, speed and prices use the row. Never scale the current meshes.
- **Capacity.** `kazuno-linnet-2016` holds 46.9 L (`46900` mL in `settle`) because the existing fleet quest checks for 46,900 mL.
- **Value inputs.** A negative distance, a fraction of a year or a year outside the row's range throws an error. A model year of 2027 is not on sale in this world.
- **Out-of-range future date.** Prices and ages are fixed to 2026, the simulated year.

## Interfaces

Code goes in `src/things/vehicle-catalogue/`: `table.ts` (the frozen rows), `catalogue.ts` (pure functions, runs in Node), `profile.ts`, `handling.ts` and `thing.ts`. The feature-module build step finds `thing.ts` by its folder and needs a literal `id`. The research source, the generator, the validator and the check driver go in `tools/things/vehicle-catalogue/`. There are no exported assets and no Blender source. The data is about 15 KB before compression.

### Provided through `ctx.get<Catalogue>('vehicle-catalogue')`

|Call|Returns|
|---|---|
|`ready`|false when the table failed validation|
|`row(id)`, `rows(filter?)`|a frozen row, or a list by segment, body, make or era|
|`rowOf(car)`|`{row, year, power, name}` for a parked or moving car, kept in a `WeakMap` by car object, so no car gains a field|
|`drawModel(key, filter?)`|the same from any rows by share, for `traffic-population-mix`, `parked-vehicles` and `population-synthesis`|
|`profile(car)`|the driving profile above, computed once for each car object|
|`handlingValues(id)`|values for `register`|
|`value(id, year, km)`, `newPrice(id)`|whole cents|
|`theft(id)`|`{rate, tier}`|
|`paint(id, key)`, `palette(id)`|a colour, or the weights|
|`fittings(id)`|radio, stations, door frame, handle and lock button|
|`special(id)`|a row from the other vehicles|

### Used

- **feature-modules**: a default Thing with `requires: ['economy']`. `ctx.get` works only for ids in `requires`, and a dependency that is missing or fails stops the whole start-up. So `vehicle-handling-physics` must list `vehicle-catalogue` in its `requires` when it uses these rows, and this item must never require it, which would be a cycle. `physics-and-ragdoll` requires neither: it reads the hook on `ctx.city.drive`. The context has no `site` or `traffic`. Read parked cars from `ctx.city.motors.map`, which holds all 6,663 cars less the one being driven, and add `ctx.city.drive.car`.
- **economy**: `registerPrices('vehicle-catalogue', rows)` with 144 rows, the 72 current models in each of the two cities. Every row has `seller` `vehicle-catalogue`, `city` `Waterloo` or `Kitchener`, `product` the id, `variant` `standard`, `unit` `vehicle`, `channel` `new`, `cents` the new price, `minimum` 1, `revision` the row's revision, `tax` `ordinary`, `start` 0, `end` 8640000000000000, `observed` `2026-12-23`, `url` the Car Guide page, `comparable` the segment and `basis` `inferred new price for a typical trim`. Because of `comparable`, a quote marks the line as estimated. `price(key, instant)` needs all six key fields. The call returns a release function: pass it to `ctx.onCleanup`. Used cars are owner quotes made from `value`, because each car has its own distance.
- **save-state**: this item saves nothing. Owners save `{id, revision, year, power}`. The assignment is recalculated from the key. The car's key, access and last solver position are already saved by `city-state.ts` and `physics-and-ragdoll`.
- **asset-pipeline**: family assets carry the row id in a versioned extension. Their body size must be within 3 cm of the row's length, width and height, and their axle distance within 2 cm (chosen, below what a player can see). Otherwise raise the row's revision to match a better source.
- **vehicle-framework**: takes rows as its immutable model revisions.

### Existing code that changes

|Place|Change|
|---|---|
|`src/driving.ts` line 74|add an optional field `tune?: (car) => Profile \| undefined`, and use `this.tune?.(c) ?? handling(c)` in `enter`. The catalogue's function returns undefined for a car with a `build`, so `handling` still gives that car its own `tune`. The starting profile in line 18 stays. The catalogue sets the field in `setup` and removes it in `ctx.onCleanup`. The fixed masses in line 154 belong to the path without a solver and stay|
|`src/things/physics-and-ragdoll/cars.ts` line 121|a car with a `build` keeps `handling(c).mass`, and `trial` keeps `masses[body]`. Otherwise use `ctx.city.drive.tune?.(d ?? c)?.mass`. Without the hook, moving cars keep `masses[body]` and parked cars `handling(c).mass`, as today. A taken car reuses the solver body of its driver, so the moving branch must use the hook too, or the car would keep a different mass from its profile. `request` needs no change|
|`src/connections.ts` lines 33, 432, 476 and 1011|the player sees "Sedan", "SUV", "Hatchback" or "Sports car" today as the phone choice, in the local listings and as the title of the keys dialog. Add an optional `carName?: (car) => string` on `Connections`, set and cleared with the hook, and fall back to `names[c.body]`. Line 846 already reads the mass from the profile|
|`src/main.ts`, the `walk` object|add a `vehicles` getter that returns the QA control below, kept in a `WeakMap` by `city` like `clockQA`. In milestone 3 it also passes `fleet.visit` through|
|`tools/build.mjs`|run the table validation before bundling, and in milestone 4 search the built `main.js` for real names|
|`src/road-contact.ts` `handling`|kept as the fallback, unchanged. It answers with a built vehicle's `tune` first and otherwise calls `family`. `tests/free-roam.test.mjs` lines 49 to 58 test it with made-up keys, and `src/things/physics-and-ragdoll/cars.test.mjs` tests the solver with it|
|`src/fleet.ts` lines 121 and 122|no change to the lines. They copy `market[index]` and its `model`, which are now fictional. Add the pure function `converted(state)` described below|
|`src/fleet-market.ts`|moves its real makes and models to `sources.json` and holds a row `id`. `make` and `model` are worked out from the id with the pure catalogue functions, since `installFleet` runs before the feature host. Order, length 52, `year`, `generationEstimate`, `shapeEstimate`, `drive`, `askCAD` and `km` stay. So do the 45 groups and 35 front-drive cars that `tests/fleet.test.mjs` counts. Without `generationEstimate` there would be only 39 groups|
|`src/things/localized-text-system/messages.ts` lines 122, 124, 132, 141, 384 and `src/things/economy/city.ts` line 118|"Civic" becomes "Linnet". The keys `fleet-world.event.civic-action` and `SIM-CIVIC-01` stay, because they are saved ids that no one reads on screen. History and ledger lines written before the change keep the old word|
|`src/fleet-world.ts`|`load()` returns `converted(...)`. Add `visit(index?)` to the returned object for QA, because `state` and `sync` are private. The visitor mesh still comes from `shapeEstimate`|
|`tools/things/damage-model/audit.mjs` line 69|no change, uses the vehicle id only|

The 52 listings map to rows in order. Thirteen have no row of their own, and take the nearest model in size and class. Listings 14, 29 and 41 take a row whose mesh differs from the listing's `shapeEstimate`, and the visiting car keeps the listing's shape:

```text
0 lakeshire-quarry-2010, 1 cairnway-knap-2007, 2 kazuno-linnet-2012, 3 broadwell-firth-2013, 4 kazuno-linnet-2006, 5 hoshiro-sorrel-2013, 6 kazuno-wren-2007, 7 isekiam-rill-2014, 8 onaru-lark-2017, 9 kazuno-vale-2007, 10 seyori-alder-2009, 11 onaru-terrace-2013, 12 broadwell-fathom-2006, 13 halbrook-sojourn-2009, 14 hoshiro-teal-2014, 15 onaru-fold-2010, 16 seyori-yarrow-2006, 17 norrvik-holm-2016, 18 kazuno-linnet-2012, 19 kazuno-linnet-2006, 20 lakeshire-quarry-2010, 21 lakeshire-orrin-2011, 22 halbrook-regis-2007, 23 onaru-finch-2006, 24 broadwell-firth-2013, 25 wendlau-hain-2009, 26 onaru-terrace-2013, 27 isekiam-tansy-2007, 28 seyori-alder-tourer-2003, 29 daevon-rook-2006, 30 hoshiro-teal-2014, 31 broadwell-fathom-2006, 32 onaru-sable-bay-2006, 33 broadwell-firth-2008, 34 wendlau-gauss-2010, 35 onaru-lark-2011, 36 onaru-finch-2006, 37 tanemori-heath-2005, 38 lakeshire-flint-2013, 39 hoshiro-teal-2014, 40 onaru-finch-2006, 41 onaru-finch-2006, 42 varngart-s50-2009, 43 onaru-terrace-2013, 44 seyori-prism-2004, 45 isekiam-fell-2013, 46 seyori-prism-2004, 47 seyori-alder-tourer-2003, 48 daevon-arbour-2010, 49 daevon-arbour-2010, 50 lakeshire-quarry-2010, 51 wendlau-hain-2009
```

A saved game may hold a real name in `occupied.return` and `visitor`. `converted(state)` looks for the listing with the visitor's `year`, `askCAD` and `km`, whatever its name says. Those three values together are different in all 52 listings. If one matches, `visitor` becomes a copy of it and `occupied.return` its `model`. If none matches, or there is no visitor, both are cleared, which frees the stall. A second conversion changes nothing, and no real name is needed in the bundle. The saved copy is rewritten at the quest's next commit.

### What dependents take

- `vehicle-registry-and-plates`: id, year, seats and paint for each registered vehicle.
- `buying-and-selling-vehicles`, `car-dealerships`, `vehicle-sales-sites`, `job-used-car-flipping`: `value`, `newPrice` and names.
- `vehicle-handling-physics` and `vehicle-enter-and-exit` say that city meshes of the minivan, pickup and box truck come from this item. They do not. The family items in the segment table and `box-trucks-and-moving-rentals` draw them, and this item supplies their rows.
- `fuel-and-refuelling`: capacity and fuel type. It owns consumption.
- `vehicle-lights`: era from the car's model year, and the row for fitted options.
- Crimes, `heist-car-dealership`: `theft`. `strand-street-racers`, `crime-street-racing`, `comp-driving-time-trials`: launch and top speed for fair classes.
- `phone-ride-hailing-app`, `job-taxi-rideshare-driver`: `seats` and segment.
- `vehicle-interiors`: segment, era and seats. `vehicle-damage-and-deformation`: mass.
- The vehicle families listed in the segment table: their rows are their work list.

### QA control

With `?qa` on localhost, `walk.vehicles` offers `row(id)`, `of(key)`, `profile(key)`, `value(id, year, km)`, `counts()` (cars per row and per era, from the parked cars, and the number of profiles computed) and `audit()` (the validation results). `of` and `profile` find the car by its key and return undefined if there is none. Milestone 3 adds `visitor(index)`, which sets `visitor` and `occupied.return` in the quest's private copy of the state as the drive to the petrol station does, updates the mesh and returns the listing. `visitor()` loads the saved state again, so nothing is written to the save. A commit or a reload also drops it. An index outside 0 to 51 throws. Only `visitor` changes the game, and without `?qa` none of these exist. The capture harness needs no fixture from this item.

## Coverage

- **Parked cars**: all 6,663 entries of `site.cars` in both cities, of which 6,553 can be entered.
- **Moving cars**: every member of `traffic.cars`, by traffic id, including drivers that leave the list while far away and come back.
- **Fleet quest**: the player's car and the 52 visiting cars.
- **Models**: 158 light rows and 49 others. Every vehicle family in the wishlist either has rows here or is told above to add them.
- **Finding uncovered places**: `counts()` must report no car without a row. The bundle check searches the built `main.js`, with exact capitals and whole words, for every real "make model" pair and every distinctive real model or make in `sources.json`. Many model names are ordinary words: a search of today's source for 147 real names finds 20, among them the Escape key, "Fit", "Focus", "Transit", "Terrain", "Matrix" and "Civic Holiday". Names that are ordinary words, numbers, places or businesses go in a short reviewed list in the same tools folder. They are then searched only as "make model".
- **New places and vehicles**: a car added anywhere gets a row from its key with no further work. A new model is one new line, one source entry and new shares from the generator.

The last milestone adds the other vehicles, the fittings and the bundle check, which completes the table.

## Art direction

The catalogue draws nothing, and every existing view must keep its image. Its effect on looks comes through the family items. They should give the 158 rows different outlines within a segment and use the palettes above, so that a car park reads as mostly white, grey and black with few bright cars. A family item with a limited budget should start with the rows of largest share: the Fen of 2019, the Drover of 2021 and the Vale of 2017.

## Milestones

```json
[
  {"title": "The light vehicle table, its checks and its queries", "goal": "All 158 light rows ship frozen with names, sizes, powertrains, palettes and shares that sum to 100,000. Build validation, aliases, row and share queries, the generator and the QA control work, and no real vehicle name is in the table's part of the bundle."},
  {"title": "Every parked and moving car has a model and drives like it", "goal": "All 6,663 parked cars and all traffic get a stable row, model year and powertrain from their key. Entering a car uses the row's mass, launch, top speed and braking through a hook, with the old formula as the fallback, and the keys dialog and phone show its year, make and model."},
  {"title": "New and used prices, theft appeal and fictional fleet names", "goal": "New prices are registered with the economy in both cities, used values follow the fitted formula and theft tiers are served. The fleet quest and its 52 visiting cars show fictional names, and old saves are converted."},
  {"title": "Handling values, fittings and every other kind of vehicle", "goal": "Each light row yields a valid handling row that meets its launch time. Radios, doors and the 49 rows for buses, trucks, machines, cycles and trains are served, and the whole bundle is checked for real vehicle names, which completes the map's vehicles."}
]
```

## Acceptance checks

"Node" means a test that needs no browser. "Harness" means a case for `tools/things/capture-harness` with viewport [960, 600], device `desktop`, `when` `2026-06-16T12:00:00-04:00`, `seed` 1, `sky` `Clear` and `wait` `game`, `fonts`, `terrain` and `pose`. The harness sets the date, clock and random numbers before the page loads. Replacing `Date.now` alone does not. It records calls and triangles with each still, and its fixed cameras always have a 56° field of view. "Live" means the game on localhost with `?qa`, empty storage and no keys held, when `walk.vehicles.audit()` returns. Positions are metres east, up and south. Expected counts were computed from the code and data at the commit in References. `walk.vehicles` and the catalogue tests do not exist today: milestone 1 delivers them. The poses below were opened in the running game at revision d59661e5, in the state of today, and each check that starts at one says what was seen. The checks of the new behaviour have not been run.

Pose A is the player at (255.994, −245.413), floor 7.439, yaw −1.0804, pitch 0.18, beside the white utility `257.45/-246.19/1`. Pose C is at (254.025, −244.020), floor 7.381, yaw 2.0573, facing the dark sedan `252.57/-243.25/0`. In both, the named car is the nearest at 1.65 m and `Driving.enter` accepts it. Pose W is a fixed harness camera at (−231, 30.57, −864) with angles [1.5708, 0.5003], looking west and down at a car park, with the player at (−267.54, −862.00), floor 8.750. By the map data, 126 parked cars lie in its view within 90 m: 34 sedans, 31 utilities, 31 hatches and 30 sports. In the game at d59661e5 the full car park shows and trees do not hide it. That view drew 254 calls and 6,530,958 triangles.

Entering a car takes two steps today. E at the prompt "Get in car" opens a dialog with "Get keys · $12" and "Steal car". Choose "Get keys · $12", which the starting $45 covers. The key is saved, so later E enters at once. Both steps worked in the game at poses A and C: the balance fell from $45 to $33 and the player sat in the named car. A green rental bike stands in the foreground there, with its own hint "R · Rent".

1. Milestone 1, Node. `audit()` reports 158 light rows, 24 makes, 113 models, a share sum of 100,000 and no errors. Shares by body are 24,011 sedan, 44,000 utility, 7,261 hatch, 2,026 sport and 22,702 without a mesh, which sum to 100,000.
2. Milestone 1, Node. From the table, battery-electric rows sum to 2,869. The `broadwell-drover` rows, including Volt and HD, sum to 1,096 + 1,613 + 2,471 + 71 + 1,610 = 6,861. The `seyori-fen` rows sum to 377 + 1,049 + 3,427 + 563 = 5,416.
3. Milestone 1, edge case, Node. Six damaged copies of the table, passed to the validator, each fail with a message that names the row and field: a share raised by 1, a repeated id, `to` before `from`, an alias cycle, an unknown segment and a capacity of 0. `row('no-such-car')` is undefined and `row('SIM-CIVIC-01').id` is `kazuno-linnet-2016`. Given a damaged table, `setup` returns `ready` false without throwing, and `drive.tune` is not set (the field itself comes in milestone 2).
4. Milestone 1, harness, normal view at pose A with the player camera and wide view at pose W. Record a still at tick 0 from a build before the change and from one after it. The images, calls and triangles are equal in both views.
5. Milestone 2, Node, on `site.cars` from `tests/world.mjs`. The counting function behind `counts()` covers 6,663 cars with none missing. It gives 123 for `seyori-fen-2019`, 103 for `kazuno-linnet-2016`, 441 for `broadwell-stallard-2005` and 2 for `casarotti-falco-2015`. The eras hold 334, 1,864, 2,168 and 2,297. A second run and a run over the reversed list give the same row for every key. If parked cars have been added since the named commit, compare only the keys that existed then.
6. Milestone 2, live, normal view. At pose A, `walk.vehicles.of('257.45/-246.19/1')` gives `onaru-fold-2022`, year 2023, a hybrid. Press E at the prompt. The dialog title is "2023 Onaru Fold", where today it is "SUV". Get the keys and enter. `walk.city.drive.profile` has mass 1,648 kg, top speed 55.6 m/s and acceleration 3.49 m/s², each within 0.5%, and is not electric. The solver body has the same mass. Leave the car without driving it, reload, return to pose A and press E: no dialog opens and all values are equal.
7. Milestone 2, live, normal view, from empty storage. From pose C get the keys of `252.57/-243.25/0` and enter. The title is "2004 Hoshiro Teal". It is a `hoshiro-teal-2004`, worn, with mass 1,429 kg and acceleration 2.58 m/s², within 0.5%.
8. Milestone 2, Node, with the flat driving fixture of `tests/free-roam.test.mjs` and 72 steps a second. Its helper `driveTest()` enters its car at once, so make a variant that sets `drive.tune` before `enter` and returns the profile of the named row. The long flat road must have no other cars. At full throttle from rest, 100 km/h is reached in 8.4 s by the Linnet of 2016, 11.8 s by the Midge and 3.4 s by the Falco, each within 0.05 s. The Evarra Two takes 5.3 s and beats the Fen of 2019 at 8.3 s. This fixture has no solver. Also run the five through the solver, with the set-up of `cars.test.mjs` without `trial` and 18 m flat plates laid end to end. They take 8.42, 11.82, 3.77, 5.32 and 8.32 s, each within 0.1 s.
9. Milestone 2, edge case, Node. Use the fixture of `tests/free-roam.test.mjs` in which the player takes traffic car 19 and `drive.car.parking.key` becomes `driver/19`. `rowOf` returns the same row, year and powertrain for the traffic car before the door opens, although its own `parking.key` is `test`, for `drive.car` while driving, and after the player leaves it. In a solver fixture with the hook and without `trial`, the body has one mass throughout, equal to the profile. Then remove the hook: `Driving.profile` equals `handling(car)` exactly. The existing `tests/free-roam.test.mjs`, `tests/traffic.test.mjs`, `tests/city-life.test.mjs` and `src/things/physics-and-ragdoll/cars.test.mjs` pass unchanged.
10. Milestone 2, wide view and performance. In the harness at pose W, tick 0, calls and triangles equal those of the build before the change. In Node, one pass over all 6,663 cars gives every car a row, and a repeated `rowOf` on the same car returns the stored object. Two sets of runs on one computer took 50 to 70 ms for that pass, and 120 ms is a chosen limit for Node only. Live, over 10 s of driving, the number of computed profiles in `counts()` rises by no more than the number of cars that gained a solver body, and entering the same car again adds none. Browser time has not been measured: record the longest frame of a 60 s drive before and after the change, and do not assign all cars in one frame.
11. Milestone 3, Node. `value('kazuno-linnet-2016', 2016, 150000)` is 860,790 cents within 100, and with 300,000 km it is 548,861 within 100. A new `casarotti-falco-2015` of 2025 with 15,000 km is $262,686 within $1. Year 1990 for the Linnet, and −1 km, both throw. For the 52 listings with their mapped rows, no call throws, every value is at least $1,500 and the lowest is $3,758 within $1.
12. Milestone 3, Node, with `prices(() => {})` from `src/things/economy/prices.ts` and `account` from `ledger.ts`. This was run with a trial copy of the 144 rows and gave the figures below. The item registers 144 rows. `price` with the full key for `kazuno-linnet-2022` in Kitchener and today's instant gives 3,100,000 cents. `quote` for one, with `method` `electronic`, `source` `account('player','chequing','bank')` and `till` `account('vehicle-catalogue','chequing','bank')`, is `quoted` with tax 403,000 and total 3,503,000, and its line is estimated. After release `price` returns `missing`, and registering again raises no overlap error. If `registerPrices` throws, `setup` still returns a ready service.
13. Milestone 3, live, normal view, from empty storage. The player starts with $45, so first call `walk.city.state.money.adjust(2500000)`, which sets the balance to $25,000. Stand at (257.972, −250.908), floor 7.639, yaw −2.641, pitch 0.17. This is 0.8 m past the plaza stop (258.356, −250.206), where the game showed no prompt at this yaw and pitch. Press E at "Talk to seller". The next prompt names "my Linnet" with $18,000, and after it the prompt reads "Agreed · Inspect Linnet LX". Inspect, then buy at "84,000 km · Buy for $18,000": the balance falls to $7,000, and the newest history line starts with "Linnet". These four presses gave the same steps with "Civic" in the game today, and then "2 keys · Register $2,464". The later steps need drives and a loss, so test them in Node: `messages.ts` gives "Report missing Linnet" and "Buyer · Register Linnet", and at the fuel step `settle` accepts litres that fill the tank to exactly 46,900 mL and refuses 1 mL more.
14. Milestone 3, edge case, Node, on `converted`. A state whose `occupied.return` is `Civic`, with the 2013 visitor at $7,985 and 244,832 km, gets the name `Linnet` and the stall stays occupied. A visitor whose three values match no listing, and an occupied stall with no visitor, both give a free stall. Converting twice gives the same state. For every minute from 0 to 51, driving to `petro` with `settle` gives a visitor whose name comes from the list above.
15. Milestone 3, live, wide view. Put a fixed camera at (269.653, 19.485, −232.697), which is 12 m above and 20 m south of the quest's return stall at (269.653, 7.485, −252.697), with harness angles [0, 0.5404] and a 56° field of view. By the collision data nothing stands between them. The harness cannot call a function between stills, so the check driver in the item's tools folder freezes the game, places the camera and calls `walk.vehicles.visitor(index)` for listing 0 (utility), 2 (sedan) and 6 (hatch), rendering after each call. The visiting car stands on the stall with that mesh, and the returned `shapeEstimate` equals the one in today's file. After `visitor()` the stall is empty again, and `walk.city.state.data.fleet` has not changed.
16. Milestone 4, Node. `handlingValues` gives 158 rows with finite values, `front` between 0.2 and 0.8 and torque scales between 0.25 and 2.5. `straight` reaches 100 km/h within 0.05 s of each launch time. If `vehicle-handling-physics` has code, all rows pass its `register`, and after the bisection against its `bench` each is within 0.15 s and its top speed within 5%.
17. Milestone 4, live, normal view. Repeat check 6. If `vehicle-handling-physics` has code by then, and lists this item in `requires`, its `rowFor(car)` is `onaru-fold-2022`. It has none today, and without it the values of check 6 hold.
18. Milestone 4, edge case, Node. `special('transit-bus-12m')` has a mass of 12,925 kg, which is 13,000 with a driver. All 49 ids are unique, no light id is among them, and each `item` exists in the wishlist. `fittings('evarra-two-2020').frame` is `frameless`. For `broadwell-haulage-2015` the handle is 1.54 m up and 1.035 m from the centre line.
19. Milestone 4, wide view and bundle. In the harness at pose W, tick 0, the image, calls and triangles equal those of the build before milestone 4. The bundle check described under Coverage finds no real name in the built `main.js`. As a test of the check itself, a build with "Honda Civic" added to a string fails and names it, while "Civic Holiday" and the Escape key pass.

## Out of scope

- Meshes, badges, wheels and interiors: the vehicle family items, `fictional-vehicle-makes` and `vehicle-interiors`.
- Where and when each vehicle appears, and correcting the body mix of lots and traffic: `traffic-population-mix` and `parked-vehicles`.
- Owners, plates and insurance: `vehicle-registry-and-plates`.
- Paint on cars, dirt and rust: `vehicle-paint-dirt-and-salt`. Distance, faults and wear: `vehicle-condition-and-wear`.
- Tyres, springs and the driving model: `vehicle-handling-physics`. Damage: `vehicle-damage-and-deformation`.
- Fuel consumption, charging and pump prices: `fuel-and-refuelling` and `ev-charging`.
- Selling, haggling and financing: `buying-and-selling-vehicles`. How a theft is carried out: the crime items and `vehicle-keys-and-access`.
