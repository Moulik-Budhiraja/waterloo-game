"""Read ECCC climate_hourly_ON_6144239_YEAR_P1H.csv files saved as YEAR.csv in argv[1]."""
import csv
import statistics
import sys
from pathlib import Path
from collections import defaultdict

samples = defaultdict(list)
days = defaultdict(list)
for year in range(2021, 2027):
    with (Path(sys.argv[1]) / f"{year}.csv").open(encoding="latin1") as source:
        rows = csv.reader(source)
        next(rows)
        for row in rows:
            assert row[3] == "6144239"
            if len(row) < 27 or row[4][:10] > "2026-11-30" or not row[10] or not row[14]:
                continue
            temp, rh = float(row[10]), float(row[14])
            if year < 2026:
                samples[int(row[6]),int(row[8][:2])].append(rh)
            days[row[4][:10]].append((temp,rh,int(row[26] or 0),row[8]))
for hour in (6,15):
    by_month = [samples[m,hour] for m in range(1,13)]
    print(hour, [round(statistics.mean(s),1) for s in by_month], [len(s) for s in by_month])
for month in ("01","02","07","08"):
    block = {d:v for d,v in days.items() if d[5:7]==month and len(v)==24}
    cold = [d for d,v in block.items() if min(v)[0] < -25]
    hot = [d for d,v in block.items() if max(t[2] for t in v)>=35]
    print(month,len(block),len(cold),len(hot),min((min(v),d) for d,v in block.items()),max((t[2],d,t) for d,v in block.items() for t in v))
    print(cold,hot[:6])
