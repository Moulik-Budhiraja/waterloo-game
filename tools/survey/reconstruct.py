"""Sparse survey reconstruction from overlapping walking frames or independent stills.
Python 3.9+, pycolmap 3.13, opencv-python-headless, numpy, scipy.
The exported track file retains camera ids and pixels for independent registration.
"""
import argparse
import glob
import json
from pathlib import Path

import cv2 as cv
import numpy as np
import pycolmap as pc


def frames(options, folder):
    video = cv.VideoCapture(glob.glob(options.movie)[0])
    fps = video.get(cv.CAP_PROP_FPS)
    step = fps / options.rate
    first = round(fps * options.start)
    last = round(fps * options.end)
    video.set(cv.CAP_PROP_POS_FRAMES, first)
    target = first
    for i in range(first, last):
        if not video.grab():
            break
        if i < round(target):
            continue
        ok, image = video.retrieve()
        target += step
        if not ok:
            continue
        # Title cards, station bugs and moving captions otherwise become
        # stationary SIFT tracks. A list of normalised rectangles allows a
        # different mask for each part of a shot, leaving the frames intact.
        masks = [box[2:] for box in options.mask if box[0] <= i / fps <= box[1]]
        if [0., 0., 1., 1.] in masks:
            continue
        if options.clip:
            image[int(image.shape[0] * (1 - options.clip)):] = 0
        if options.width < image.shape[1]:
            height = round(options.width * image.shape[0] / image.shape[1])
            image = cv.resize(image, (options.width, height), interpolation=cv.INTER_AREA)
        name = f'{round(i * 1000 / fps):08d}.jpg'
        # When a mask directory is supplied COLMAP also needs a white
        # mask for the unobstructed frames. Missing files drop those views.
        if options.mask:
            out = folder.parent / 'masks'
            out.mkdir(exist_ok=True)
            h, w = image.shape[:2]
            mask = np.full((h, w), 255, dtype=np.uint8)
            for x0, y0, x1, y1 in masks:
                mask[int(h*y0):round(h*y1), int(w*x0):round(w*x1)] = 0
            cv.imwrite(str(out / (name + '.png')), mask)
        cv.imwrite(str(folder / name), image, [cv.IMWRITE_JPEG_QUALITY, 97])
    video.release()


def reconstruct(o, folder):
    root = folder.parent
    db = root / 'matches.db'
    models = root / 'sparse'
    models.mkdir(exist_ok=True)
    if not db.exists():
        extraction = pc.FeatureExtractionOptions(num_threads=o.threads, max_image_size=o.width)
        extraction.sift.max_num_features = o.features
        reader = pc.ImageReaderOptions(default_focal_length_factor=o.focal)
        if (root / 'masks').exists():
            reader.mask_path = str(root / 'masks')
        if o.fixed_lens:
            if not o.movie:
                raise ValueError('Fixed calibration requires one video source')
            h, w = cv.imread(str(next(folder.glob('*.jpg')))).shape[:2]
            reader.camera_params = f'{w * o.focal},{w / 2},{h / 2},0'
        pc.extract_features(str(db), str(folder), camera_model='SIMPLE_RADIAL',
                            reader_options=reader, extraction_options=extraction,
                            camera_mode=pc.CameraMode.SINGLE if o.movie else pc.CameraMode.PER_IMAGE,
                            device=pc.Device.cpu)
        match = pc.FeatureMatchingOptions(num_threads=o.threads, guided_matching=o.guided)
        if o.movie:
            pairs = pc.SequentialPairingOptions(overlap=o.overlap, quadratic_overlap=False)
            pc.match_sequential(str(db), matching_options=match, pairing_options=pairs, device=pc.Device.cpu)
        else:
            pc.match_exhaustive(str(db), matching_options=match, device=pc.Device.cpu)
    pipeline = pc.IncrementalPipelineOptions(num_threads=o.threads, min_model_size=o.minviews,
                                             random_seed=0, max_num_models=15)
    pipeline.mapper.init_min_tri_angle = o.angle
    pipeline.mapper.init_min_num_inliers = 42
    pipeline.mapper.abs_pose_min_num_inliers = 21
    pipeline.mapper.abs_pose_min_inlier_ratio = .128
    if o.fixed_lens:
        # A nearly straight walk has weak self-calibration. Respect a field
        # of view measured from converging edges on perpendicular walls.
        pipeline.ba_refine_extra_params = False
        pipeline.ba_refine_focal_length = False
        pipeline.mapper.abs_pose_refine_extra_params = False
        pipeline.mapper.abs_pose_refine_focal_length = False
    pipeline.min_focal_length_ratio = .27
    pipeline.max_focal_length_ratio = 2.25
    pipeline.max_extra_param = .65
    pc.incremental_mapping(str(db), str(folder), str(models), options=pipeline)


def export(folder):
    summary = []
    for directory in sorted((folder.parent / 'sparse').glob('[0-9]*')):
        if not (directory / 'images.bin').exists():
            continue
        model = pc.Reconstruction(str(directory))
        views = {}
        for key, image in model.images.items():
            c = image.camera
            views[key] = dict(name=image.name, lens=c.params.tolist(), size=[c.width, c.height],
                              source=c.camera_id, rt=image.cam_from_world().matrix().tolist(),
                              eye=image.projection_center().tolist())
        tracks = []
        for point in model.points3D.values():
            obs = []
            for hit in point.track.elements:
                uv = model.images[hit.image_id].points2D[hit.point2D_idx].xy
                obs.append([hit.image_id, *uv.round(3).tolist()])
            tracks.append([point.xyz.round(7).tolist(), point.color.tolist(), round(point.error, 4), obs])
        tag = directory.name
        out = dict(views=views, tracks=tracks, name=tag)
        (folder.parent / f'tracks-{tag}.json').write_text(json.dumps(out, separators=(',', ':')))
        names = sorted(v['name'] for v in views.values())
        summary.append(dict(model=tag, start=names[0], end=names[-1], registered=len(views),
                            points=len(tracks), length=round(model.compute_mean_track_length(), 3),
                            error=round(model.compute_mean_reprojection_error(), 4),
                            fov=round(np.median([np.rad2deg(2 * np.arctan2(v['size'][0], 2 * v['lens'][0]))
                                                for v in views.values()]), 3)))
    print(json.dumps(summary, indent=1))
    (folder.parent / 'summary.json').write_text(json.dumps(summary))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--movie')
    parser.add_argument('--start', type=float, default=0)
    parser.add_argument('--end', type=float, default=60)
    parser.add_argument('--rate', type=float, default=3)
    parser.add_argument('--mask', nargs=6, type=float, action='append', default=[],
                        metavar=('START', 'END', 'X0', 'Y0', 'X1', 'Y1'))
    parser.add_argument('--clip', type=float, default=0)
    parser.add_argument('--width', type=int, default=1280)
    parser.add_argument('--threads', type=int, default=3)
    parser.add_argument('--features', type=int, default=4800)
    parser.add_argument('--overlap', type=int, default=8)
    parser.add_argument('--focal', type=float, default=.82, help='focal length as a fraction of image width')
    parser.add_argument('--fixed-lens', action='store_true', help='use an independently measured rectilinear lens')
    parser.add_argument('--angle', type=float, default=5)
    parser.add_argument('--minviews', type=int, default=4)
    parser.add_argument('--guided', action='store_true')
    parser.add_argument('--export', action='store_true')
    args = parser.parse_args()
    cv.setNumThreads(1)
    src = args.output / 'images'
    src.mkdir(parents=True, exist_ok=True)
    if not args.export:
        if args.movie and not list(src.glob('*.jpg')):
            frames(args, src)
        reconstruct(args, src)
    export(src)
