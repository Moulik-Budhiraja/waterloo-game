"""Audit the regional wage evidence. Run with the downloaded ESDC CSV as argument."""
import csv
import sys
import hashlib
from collections import Counter
from decimal import Decimal
from pathlib import Path

# Chosen sample by primary work setting. These are unit group IDs, not employment counts.
groups = {
    'office': '10010 10011 10012 10020 10021 10022 11100 11101 11102 11103 11200 11201 11202 12010 12011 12100 12101 12102 12103 12110 12112 12200 12201 12202 13100 13101 13102 13110 13111 14100 14101 14102 14103 14110 14111 14200 14201 14202 21210 41101 42200 63100 63102',
    'technology': '20010 20011 20012 21100 21101 21110 21211 21220 21221 21222 21223 21230 21231 21232 21234 21300 21301 21310 21311 21320 21321 22110 22211 22212 22220 22221 22222 22300 22301 22302 22310 22311 22312',
    'care': '12111 13112 30010 31112 31120 31121 31200 31202 31203 31204 31300 31301 31302 32101 32102 32103 32104 32111 32112 32120 32121 32122 32123 32124 33100 33101 33102 33103 33109 41300 41301 42201 44101',
    'education': '14300 40020 40021 41200 41201 41210 41220 41221 41320 41321 42202 42203 43100 43109 44100 45100 51100 52100',
    'civic': '21120 21201 21202 21203 22114 22214 22232 22233 40011 40019 40030 40041 41310 41311 41401 41402 41403 41404 42100 42101 43200 74204 74205 75212 85121 92101',
    'culture': '50012 51101 51110 51111 51113 51120 52112 52113 52114 52120 52121 53100 53110 53111 53202 54100 65211',
    'sales': '60010 60020 60040 62010 62100 62101 63210 63211 64100 64200 64310 64400 64401 64409 65100 65101 65109 65220',
    'hospitality': '60030 60031 62020 62022 62024 62200 63200 63201 63202 64300 64301 64314 64410 65200 65201 65310 65311 65312 65320',
    'transport': '12013 13201 14400 14401 14402 14403 14404 14405 65102 70020 70021 72024 72025 73300 73301 74100 74101 74102 75101 75200 75201',
    'trades': '22303 70010 70012 72011 72013 72020 72102 72105 72106 72200 72201 72203 72204 72205 72300 72301 72302 72310 72311 72320 72321 72400 72401 72402 72410 72411 72421 72423 72429 72500 72999 73100 73102 73110 73111 73112 73113 73200 73201 73202 73400 74203 75110 75119',
    'production': '22230 72100 72101 73401 90010 92012 92013 92021 94106 94111 94124 94132 94140 94143 94152 94201 94202 94204 94210 94213 95101 95104 95106'
}
path = Path(sys.argv[1])
with path.open(encoding='utf-8-sig',newline='') as f:
    region = [r for r in csv.reader(f) if r[3:6] == ['ON','ER3540','Kitchener--Waterloo--Barrie']]
print(hashlib.sha256(path.read_bytes()).hexdigest())
print(len(region),Counter((r[18], bool(r[8])) for r in region))
hourly = {r[0][4:]: r for r in region if r[18]=='0' and r[8]}
assert len(hourly)==396
seen = set()
samples = Counter()
values = []
for group, codes in groups.items():
    print(group,len(codes.split()))
    for code in codes.split():
        assert code not in seen, code
        seen.add(code)
        r = hourly[code]
        assert r[17]=='2026-11-18' and ' ER NOC5' in r[13]
        low,mid,high = [Decimal(x)*100 for x in r[7:10]]
        assert 0<low<=mid<=high and all(x==int(x) for x in (low,mid,high))
        values.append((int(mid),code))
        samples[r[13]]+=1
print(len(seen),samples,min(values),max(values))
for code in '65201 63200 65100 65102 73301 41201 21232 21210 31301 32102 74205 75212 75101 14300'.split():
    assert code in seen
    print(code,*hourly[code][7:10])

# Keep the numerical observations available if the publisher replaces the download.
if len(sys.argv) == 3:
    with Path(sys.argv[2]).open('w',encoding='utf-8',newline='') as out:
        report = csv.writer(out,lineterminator='\n')
        report.writerow(['NOC2021','chosen_setting','ER','low_CAD_h','median_CAD_h','high_CAD_h','method','period','revision'])
        for group, codes in groups.items():
            for code in codes.split():
                r = hourly[code]
                report.writerow([code,group,r[4],*r[7:10],r[13],r[16],r[17]])
