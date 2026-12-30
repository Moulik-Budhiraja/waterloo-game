import unittest
from shapely.geometry import box
from partitions import assess
from rowhouses import chain,compatible
from accessories import eligible
from permit_match import decide,ancillary
from topology import allocate,role
from ledger import verify

class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.result=dict(points=[1],version=1,edited='2020-06-01',flags=[],ratios=[.8,.8])
        self.building=dict(STATUS='ACTIVE',MAIN_PROPERTYUNITID=1,SOURCE='01',YEAR_BUILT=2020,
                           YEAR_BUILT_DESC='CONFIRMED',SUBCATEGORY='SINGLE/SEMI/DUPLEX')
        self.event=dict(WORK_TYPE='New Construction',SUB_WORK_TYPE='Single Detached Dwelling',
            UNITS_CREATED='1',UNITS_LOST='0',PERMITNO='01',PERMIT_STATUS='Closed',
            ISSUE_DATE=1577836800000,FINAL_DATE=1580515200000)
    def match(self,r=None,b=None,t=None,events=None,**options):
        args=dict(isolated=True,source_count=1,valid=True,point_count=1)
        args.update(options)
        return decide(self.result| (r or {}),self.building| (b or {}),{'building':'yes'}| (t or {}),
                      [self.event] if events is None else events,**args)
    def test_complete(self):
        self.assertEqual(self.match(),'detached')
        deck=self.event|dict(WORK_TYPE='Alterations/Improvements',SUB_WORK_TYPE='Deck',UNITS_CREATED='0')
        self.assertTrue(ancillary(deck))
        self.assertEqual(self.match(events=[deck,self.event]),'detached')
        for event in [deck|dict(UNITS_CREATED='1'),deck|dict(UNITS_LOST='1'),self.event,deck|dict(SUB_WORK_TYPE='Shed')]:
            self.assertNotEqual(self.match(events=[self.event,event]),'detached')
    def test_identity_gates(self):
        for changes in [dict(isolated=False),dict(source_count=2),dict(valid=False),dict(point_count=2),
                        dict(r=dict(flags=['shared location'])),dict(r=dict(points=[])),dict(r=dict(version=2)),
                        dict(r=dict(edited='2020-02-01')),dict(r=dict(ratios=[.7999,1])),
                        dict(b=dict(STATUS='PERMIT ISSUED')),dict(b=dict(SOURCE='02')),
                        dict(b=dict(YEAR_BUILT_DESC='ESTIMATED')),dict(b=dict(YEAR_BUILT=2019)),
                        dict(t={'building:part':'yes'}),dict(t={'building':'apartments'}),
                        dict(t={'demolished:building':'house'})]:
            with self.subTest(changes=changes):
                self.assertNotEqual(self.match(**changes),'detached')
    def test_permit_gates(self):
        for edit in [dict(PERMIT_STATUS='Open'),dict(FINAL_DATE=None),dict(ISSUE_DATE=1600000000000),
                     dict(WORK_TYPE='Demolition'),dict(SUB_WORK_TYPE='Duplex'),dict(UNITS_CREATED='2')]:
            self.assertNotEqual(self.match(events=[self.event|edit]),'detached')
    def test_crossings(self):
        areas=dict(Waterloo=40,Kitchener=40)
        self.assertEqual(allocate(areas),'Kitchener')
        self.assertEqual(allocate(areas|dict(Waterloo=41)),'Waterloo')
        self.assertEqual(allocate(areas|dict(Kitchener=50),'Waterloo'),'Waterloo')
        with self.assertRaises(AssertionError):
            allocate(dict(Waterloo=0,Kitchener=0))
    def test_parts(self):
        self.assertEqual(role(['a'],['a'],True,True),'linked part')
        for args in [(['a'],[],True,True),(['a','b'],['a'],True,True),(['b'],['a'],True,True),
                     (['a'],['a'],True,False),(['a'],['a'],False,True),(['a'],['a','a'],True,True)]:
            self.assertNotEqual(role(*args),'linked part')
    def test_row_bays(self):
        self.assertTrue(chain(3,[(0,1,10),(1,2,11)]))
        self.assertFalse(chain(3,[(0,1,0),(1,2,10)]))
        self.assertFalse(chain(4,[(0,1,5),(1,2,5),(1,3,5)]))
        self.assertFalse(chain(5,[(0,1,5),(2,3,5),(3,4,5),(4,2,5)]))
        a=self.building|dict(BUILDINGID=52,SUBCATEGORY='TOWNHOUSE',UNITS=1)
        e=self.event|dict(SUB_WORK_TYPE='Rowhouse')
        self.assertTrue(compatible(a,e,'2021-01-01'))
        self.assertFalse(compatible(a,e,'2020-02-01'))
        for change in [dict(UNITS_CREATED='2'),dict(PERMIT_STATUS='Occupancy Permitted'),
                       dict(PERMITNO='02'),dict(SUB_WORK_TYPE='Single Detached Dwelling')]:
            self.assertFalse(compatible(a,e|change,'2021-01-01'))
    def test_split(self):
        outer=box(0,0,20,10)
        left=box(0,0,10,10)
        cases=[(10,'continuous candidate'),(9,'intersecting registered interiors'),(11,'separated outlines')]
        for start,state in cases:
            result=assess(outer,[left,box(start,0,20,10)])
            self.assertEqual(result['result'],state)
            self.assertEqual(result['edges'],[[0,1,10]] if start==10 else [])
        self.assertEqual(assess(outer,[left,box(18,0,20,10)])['result'],'partial or displaced')
    def test_accessory(self):
        a=dict(SOURCE='ORTHO 2025',SOURCE_DATE=1735689600000,STATUS='ACTIVE',BUILDINGID=1,
            CATEGORY='RESIDENTIAL',SUBCATEGORY='SHED',STORIES=1,UNITS=None,LOCATION=None,
            MAIN_PROPERTYUNITID=None,NOTES='ADDED AS PER 2025 ORTHO',OCCUPANCY_TYPE=None,
            YEAR_RENOVATED=None,YEAR_BUILT=None)
        self.assertTrue(eligible(a))
        for edit in [dict(STATUS='PERMIT ISSUED'),dict(UNITS=1),dict(SOURCE='ORTHO 2009'),
                     dict(NOTES='UPDATED AS PER 2026 ORTHO'),dict(LOCATION='1 MAIN ST'),
                     dict(SUBCATEGORY='SINGLE/SEMI/DUPLEX'),dict(STORIES=2),dict(YEAR_BUILT=2026)]:
            self.assertFalse(eligible(a|edit))
    def test_provenance(self):
        row=dict(key='a',type='row',era='1961-1980',storeys=2,unitCount=1,roof='gable',cladding='brick',style='traditional')
        basis={k:dict(decision=v,date='2026-01-01',source='source',reason='test',meaning='survey',
            confidence='inferred',extent='whole',rule=1,seed=12345,alternatives=[]) for k,v in row.items() if k!='key'}
        row.update(basis=basis,confidence='inferred',aliases=['b'])
        verify(row)
        for edit in [dict(donors=['b']),dict(donors=['a']),dict(seed=0),dict(reason=''),dict(decision=3)]:
            with self.assertRaises(AssertionError):
                verify(row|dict(basis=basis|dict(storeys=basis['storeys']|edit)))

if __name__=='__main__':
    unittest.main()
