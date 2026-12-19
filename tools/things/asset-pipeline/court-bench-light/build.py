"""Reproduce the matched casting without changing the original calibration model."""
import runpy, sys
from pathlib import Path
stage = sys.argv[-1]
script = Path(__file__).resolve().parent.parent / 'retry.py'
sys.argv = ['blender', '--', stage]
runpy.run_path(str(script))
