"""Additional gates for automatic aliasing after the polygon and civic join."""
import datetime as dt


def ancillary(e):
    return (e['WORK_TYPE'],e['SUB_WORK_TYPE']) in {
        ('Alterations/Improvements','Deck'), ('Alterations/Improvements','Swimming Pool'),
        ('Interior Finish','Single Detached Dwelling'), ('Alteration','Pool Enclosure'),
        ('New Backflow Device','Residential Plumbing'), ('Addition of Fixtures','Residential Plumbing')
    } and e['UNITS_CREATED'] in (None,'0') and e['UNITS_LOST'] in (None,'0')

def date(t):
    return dt.datetime.fromtimestamp(t/1000,dt.timezone.utc).date().isoformat() if t else None

def decide(result, a, tags, events, isolated, source_count, valid, point_count):
    if result['flags'] or len(result['ratios'])!=2 or not all(.8<=n<=1 for n in result['ratios']):
        return 'initial review'
    if not isolated or not valid or a['STATUS']!='ACTIVE':
        return 'other identities or invalid geometry'
    if len(result['points'])!=1 or point_count!=1 or not a['MAIN_PROPERTYUNITID']:
        return 'ambiguous civic point'
    if result['version']!=1 or source_count!=1 or not a['SOURCE']:
        return 'non-unique source or later edit'
    events=[e for e in events if not ancillary(e)]
    if len(events)!=1:
        return 'other work on parcel'
    e=events[0]
    if not (e['WORK_TYPE']=='New Construction' and e['PERMIT_STATUS']=='Closed'
        and e['PERMITNO']==a['SOURCE'] and e['ISSUE_DATE'] and e['FINAL_DATE']
        and e['ISSUE_DATE']<=e['FINAL_DATE'] and date(e['FINAL_DATE'])<result['edited']
        and date(e['FINAL_DATE'])[:4]==str(a['YEAR_BUILT']) and a['YEAR_BUILT_DESC']=='CONFIRMED'):
        return 'no unique completed generation'
    if any(k.startswith(('demolished','disused','abandoned','construction','proposed','ruins','building:part'))
           or k in ('end_date','building:min_level','min_height') for k in tags):
        return 'part or lifecycle'
    if (e['SUB_WORK_TYPE']=='Single Detached Dwelling' and e['UNITS_CREATED']=='1'
        and a['SUBCATEGORY']=='SINGLE/SEMI/DUPLEX' and tags.get('building') in ('yes','detached','house')):
        return 'detached'
    if (e['SUB_WORK_TYPE']=='Warehouse' and e['UNITS_CREATED']=='0'
        and a['SUBCATEGORY']=='INDUSTRIAL' and tags.get('building') in ('yes','industrial','warehouse')):
        return 'industrial'
    return 'incompatible structural form'
