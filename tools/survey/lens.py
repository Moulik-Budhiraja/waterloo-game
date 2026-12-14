"""Replay a video reconstruction with one independently measured focal length.

Use the same SIFT observations and vetted pairs in each calibration trial.
An isolated output makes the original bundle and its residuals available
for the held-out comparison.
"""
import argparse
import shutil
import sqlite3
import struct
from pathlib import Path


def prepare(source, target, focal):
    if target.exists():
        raise ValueError('Choose a fresh output directory for the new hypothesis')
    if not (source / 'matches.db').is_file():
        raise ValueError('First run reconstruct.py on the video')
    if (source / 'matches.db-wal').exists():
        raise ValueError('Wait for the source feature database to close first')
    target.mkdir()
    with sqlite3.connect((source / 'matches.db').as_uri() + '?mode=ro&immutable=1', uri=True) as old:
        with sqlite3.connect(target / 'matches.db') as db:
            old.backup(db)
            cameras = db.execute("SELECT model,width,height FROM cameras").fetchall()
            if len(cameras) != 1 or cameras[0][0] != 2:
                raise ValueError('Expected one SIMPLE_RADIAL view group')
            _, width, height = cameras[0]
            if not .27 * width < focal < 2.25 * width:
                raise ValueError('Focal length should use pixels at the extraction resolution')
            params = struct.pack('<dddd', focal, width / 2, height / 2, 0)
            db.execute('UPDATE cameras SET prior_focal_length=1, params=?', (params,))
    shutil.copytree(source / 'images', target / 'images')
    return width


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('focal', type=float)
    args = parser.parse_args()
    width = prepare(args.source.resolve(), args.output, args.focal)
    print(f'Prepared {args.output} with f={args.focal} at width {width}')
    print(f'python3 reconstruct.py {args.output} --fixed-lens --focal {args.focal/width}')
