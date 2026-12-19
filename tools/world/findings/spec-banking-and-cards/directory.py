"""Run with the folder containing the two 18 December 2026 PDFs as argument."""
from pathlib import Path
from subprocess import check_output
import re, sys
for kind in ['Banks','Credit_Union_Caisse_Populaires']:
    filename = '2026-12-18-'+kind+'_Geographic_List.pdf'
    raw = check_output(['pdftotext','-layout',str(Path(sys.argv[1])/filename),'-']).decode()
    city = None
    rows = {'KITCHENER':[], 'WATERLOO':[]}
    for line in raw.splitlines():
        match = re.fullmatch(r"(.+), ([A-Z]{2})(?: - continued)?", line.strip())
        if match and not line[:1].isdigit() and match[1].isupper():
            city = match[1] if match[2]=='ON' else None
        if city in rows and re.match(r'^\d{9}\s+\d{5}-\d{3}\s+',line):
            rows[city].append(line[:9])
    for city, ids in rows.items():
        print(kind,city,len(ids),len(set(ids)))
