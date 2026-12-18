"""Sightline sensitivity. Enter / Exit sign centres only, not threshold endpoints."""
import numpy as np
from itertools import product

# lat, lon, heading, pitch, x Enter, x Exit, y sign, 1280x800, 90 degree FOV.
frames = np.array([
    [43.4697496,-80.5157629,323,-6,805,685,329],
    [43.4697998,-80.5156699,316,-7,597,486,325],
    [43.4698525,-80.5155742,288,-7,594,0,332]])
cams = np.array([[(lon+80.542)*80920,(43.47-lat)*111110] for lat, lon in frames[:,:2]])
bay = np.array([2124.15,21.05])
normal = np.array([.597872,.801592])


def solve(idx, column, errors=(0,0), f=640):
    lat,lon,h,p,x,y,v = frames[list(idx)].T
    pitch = np.radians(p)
    horizontal = f*np.cos(pitch) - (400-v)*np.sin(pitch)
    ray = np.radians(h + errors) + np.arctan2((x if column=='Enter' else y)-640,horizontal)
    normals=np.column_stack([np.cos(ray),np.sin(ray)])
    rhs=(normals*cams[list(idx)]).sum(axis=1)
    solution=np.linalg.lstsq(normals,rhs,rcond=None)[0]
    return solution, normals@solution-rhs


if __name__=='__main__':
    e, residuals = solve((0,1,2),'Enter',(0,0,0))
    x,_ = solve((0,1),'Exit')
    e12,_ = solve((0,1),'Enter')
    print('cameras',cams,'Enter',e,'Exit',x,'3-ray residuals',residuals)
    print('Enter behind bay', (bay-e)@normal, 'paired sign separation',np.linalg.norm(e12-x))
    for pair in [(0,1),(0,2),(1,2)]:
        print(pair,solve(pair,'Enter')[0])
    print('same-pair outward normal',np.array([x[1]-e12[1],e12[0]-x[0]])/np.linalg.norm(e12-x))
    tests = [solve((0,1,2),'Enter',err,f)[0] for err in product((-3,3),repeat=3)
             for f in (608,672)]
    print('Enter sensitivity range',np.min(tests,0),np.max(tests,0),
          'setback',np.min((bay-tests)@normal),np.max((bay-tests)@normal))
    angles = []
    for f in (608,640,672):
        for err in product((-3,0,3),repeat=2):
            a,b = [solve((0,1),v,err,f)[0] for v in ('Enter','Exit')]
            angles.append(np.degrees(np.arctan2(a[0]-b[0],b[1]-a[1])))
    print('SE normal angle from east toward south, degrees',min(angles),max(angles))
    assert max(abs(residuals))<1 and (bay-e)@normal>10
