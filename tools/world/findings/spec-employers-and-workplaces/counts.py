"""Run with python3 counts.py ../business.zip using the Statistics Canada archive linked in the spec."""
import csv
import io
import json
import sys
import zipfile

cities = {'2021A00053530013': 'Kitchener', '2021A00053530016': 'Waterloo'}
counts = {name: {} for name in cities.values()}
with zipfile.ZipFile(sys.argv[1]) as archive:
    with archive.open('33101176.csv') as stream:
        for row in csv.reader(io.TextIOWrapper(stream, encoding='utf-8-sig')):
            if row[2] not in cities:
                continue
            city = cities[row[2]]
            assert row[1] == city
            if row[4] == 'Total, all industries [1]':
                key = row[3]
            elif row[3] == 'Total, with employees' and row[4].endswith(('[31-33]', '[52]', '[54]', '[61]', '[722]')):
                key = row[4]
            else:
                continue
            assert key not in counts[city]
            counts[city][key] = int(row[11])
for series in counts.values():
    assert len(series) == 14
    assert series['Total, with employees'] == sum(v for k, v in series.items() if k.endswith(' employees') and k[0].isdigit())
print(json.dumps(counts, indent=2))
