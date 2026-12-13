"""Convert the 2018 Lake Erie acquisition to the game's horizontal grid.

Use laspy[lazrs], numpy and pyproj. Download the COPC tiles once to the
first directory. Output tiles contain 12 little-endian bytes per return:
uint16 local x, z (cm), int16 elevation above 330 m (cm), uint16 intensity,
uint8 classification, return # and #returns packed in nibbles, source strip
(low byte) and int8 scan angle in degrees.
"""
import gzip
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import laspy
import numpy as np
from pyproj import Transformer


ROOT = 'https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018'
projection = Transformer.from_crs('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs', 'EPSG:4326', always_xy=True)
dtype = np.dtype([('x','<u2'),('z','<u2'),('y','<i2'),('i','<u2'),('cl','u1'),('r','u1'),('s','u1'),('a','i1')])


def download(folder, name):
    p = folder / (name+'.laz')
    if not p.exists():
        tmp = p.with_suffix('.tmp')
        url = f'{ROOT}/1km17{name}2018LLAKEERIE.copc.laz'
        subprocess.run(['curl', '-fsSL', '--max-time', '250', '--retry', '3', url, '-o', str(tmp)], check=True)
        tmp.rename(p)
    return p


def convert(root, dest, radius=1620):
    root.mkdir(parents=True, exist_ok=True)
    dest.mkdir(parents=True, exist_ok=True)
    counts = np.zeros(256, dtype=np.int64)
    c = 0
    with tempfile.TemporaryDirectory(dir=dest) as scratch:
        for east in range(535,539):
            for north in range(4811,4815):
                name = f'{east}0{north}0'
                p = download(root, name)
                with laspy.open(p) as reader:
                    assert abs(reader.header.mins[0]-east*1000)<15
                    assert abs(reader.header.mins[1]-north*1000)<15
                    for q in reader.chunk_iterator(800000):
                        # Select at the kilometre scale before reprojecting
                        # to avoid decoding distant parts of a boundary tile.
                        selected = (np.asarray(q.x)-537024)**2+(np.asarray(q.y)-4813081)**2 < (radius+20)**2
                        if not selected.any():
                            continue
                        q = q[selected]
                        a,b = projection.transform(np.asarray(q.x), np.asarray(q.y))
                        x = np.round((a+80.542)*8092000).astype('int32')
                        z = np.round((43.47-b)*11111000).astype('int32')
                        y = np.round((np.asarray(q.z)-330)*100).astype('int32')
                        keep = (x/100+21.24)**2+(z/100-30.51)**2 < radius**2
                        keep &= (y > -5000) & (y < 22000)
                        q = q[keep]
                        x, z = x[keep], z[keep]
                        item = np.zeros(len(x), dtype=dtype)
                        item['x'] = x%25600
                        item['z'] = z%25600
                        item['y'] = y[keep]
                        item['i'] = np.asarray(q.intensity)
                        item['cl'] = np.asarray(q.classification)
                        item['r'] = np.asarray(q.return_number)+16*np.asarray(q.number_of_returns)
                        item['s'] = np.asarray(q.point_source_id)%256
                        item['a'] = np.round(np.asarray(q.scan_angle)*.006)
                        counts += np.bincount(item['cl'], minlength=256)
                        tile = (x//25600)*64+z//25600
                        for k in np.unique(tile):
                            u,v = (k+32)//64,(k+32)%64-32
                            with open(Path(scratch)/f'{u}_{v}.bin','ab') as stream:
                                stream.write(item[tile==k].tobytes())
                print('Projected', name, counts.sum(), flush=True)
        for f in sorted(Path(scratch).glob('*.bin')):
            with gzip.open(dest/(f.name+'.gz'), 'wb', compresslevel=1) as out:
                out.write(f.read_bytes())
            c += 1
    result = {str(i):int(v) for i,v in enumerate(counts) if v}
    (dest/'counts.json').write_text(json.dumps(result))
    print(c, 'tiles', result, flush=True)


if __name__ == '__main__':
    convert(Path(sys.argv[1]),Path(sys.argv[2]))
