"""Geometric evidence checks only. No assertion about an accessible entrance."""
from shapely.geometry import Point
from door import solve
from survey import (arrival, back, points, pitch, obstacles, line, ring, roofs,
                    train, plan, fit, dist, LineString, project)

assert not {20,21}.intersection(train)
for dataset in (ring, *roofs.values()):
    a,b = fit(dataset)
    assert .47 < abs(a) < .48
    held = [abs(a*complex(*plan[i])+b-pitch*complex(*dataset[i])) for i in (20,21)]
    assert max(held) > 5, 're-evaluate plan precision'
for stop, e,n in [('58',539370.2651,4813265.2586), ('57',539342.4838,4813265.5761)]:
    x,y = points[stop]
    delta = dist((538960+pitch*x,4813360-pitch*y),(e,n))
    print(stop, 'offset from Region geometry (m)', round(delta,3))
    assert .7 < delta < 1.1

building = obstacles['9927']
# Chords fail even before allowing for a player radius.
for stop in ('58','57'):
    bad = line([stop,'B'])
    assert bad.intersection(building).length*pitch > 30
    print('Rejected',stop,'direct to canopy',round(bad.intersection(building).length*pitch,2))
# Stronger control from the north shops' forecourt, excluding a full 12 m perimeter.
cut = LineString([(2680,1290),points['B']])
assert not building.contains(Point(cut.coords[0]))
assert cut.intersection(building.buffer(-12/pitch)).length*pitch > 20
print('Rejected through-building shortcut, core m',
      round(cut.intersection(building.buffer(-12/pitch)).length*pitch,2))

def matches_bay(p):
    return Point(p).distance(LineString(ring[28:30]))*pitch < 5

assert matches_bay(points['B']) and not matches_bay(points['S'])
assert dist(points['S'],points['B'])*pitch > 90
print('Rejected Sobeys. Bay separation m',round(dist(points['S'],points['B'])*pitch,2))
assert arrival[:6] == ['58','pad','walk','bend','SE','SW']
assert back[-6:] == ['drive','NW','west','NE','north','57']
assert arrival[6:] == back[:-6][::-1]
for path, expected in ((arrival,276.72),(back,269.67)):
    assert abs(line(path).length*pitch-expected)<.05
    # Stop at the apron, never grant the unobserved A to B connector.
    exterior = path[:-1] if path is arrival else path[1:]
    segments = [line([u,v]) for u,v in zip(exterior,exterior[1:])]
    assert all(a.coords[-1] == b.coords[0] for a,b in zip(segments,segments[1:]))
    assert line(exterior).is_simple
    assert all(line(exterior).disjoint(o) for o in obstacles.values())
    assert line(path).intersection(building).length*pitch > .8
    print(path[0],path[-1], 'exterior m',round(line(exterior).length*pitch,2),
          'within 1.3 m of a sampled obstruction',
          [(u,v) for u,v,s in zip(exterior,exterior[1:],segments)
           if any(s.distance(o)*pitch < 1.3 for o in obstacles.values())])
# A plausible but tighter corner cut hits the mapped shell.
assert LineString([points['end'],(2264,2099),points['pad2']]).intersects(building)
print('Corner cut rejected. Neither path establishes a threshold.')

# Joining to the sign hypotheses crosses map geometry. This is precisely
# where the exterior-only polygon ceases to describe the real arcade.
for idx, label in [((0,1,2),'Enter'),((0,1),'Exit')]:
    target,_ = solve(idx,label,(0,)*len(idx))
    connection = LineString([points['A'],project(*target)])
    overlap = connection.intersection(building).length*pitch
    print(label, 'from A, chord and mapped overlap m',
          round(connection.length*pitch,2),round(overlap,2))
    assert overlap>10
