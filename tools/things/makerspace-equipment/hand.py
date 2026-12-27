# Included by machines.py inside the same metre-space export loop.
solder=kind=='solder'
wall=kind=='wall'
leather='984f29'
if wall:
    block(0,1.425,-.304,1.38,1.15,.05,'365360')
    for x in [-.65,.65]:block(x,1,-.31,.067,2,.07,iron)
    if not level:
        for i in range(28):
            for j in range(12):block(-.6075+i*.045,1.46+j*.045,-.278,.009,.009,.004,iron)
    if level!=2:
        for j in range(6):
            x=-.5+.16*j
            length=.17+.026*j
            block(x,1.85-length/2,-.272,.043,length,.01,'658391')
            block(x,1.85,-.245,.012,.014,.08,orange)
            block(x,1.85-length/2,-.24,.022,length,.012,nickel)
            if not level:
                disc(x,1.85,-.24,.026,.014,nickel)
                disc(x,1.85,-.228,.013,.012,iron)
                for k in [-1,1]:block(x+k*.023,1.85-length,-.24,.018,.055,.013,nickel)
                block(x,1.87-length,-.24,.055,.02,.015,nickel)
    block(.49,1.81,-.242,.02,.014,.08,orange)
    block(.49,1.69,-.273,.046,.29,.008,'658391')

elif solder:
    block(-.53,1.125,-.29,.02,.45,.02,nickel)
    block(-.34,1.335,-.29,.4,.03,.048,cream)
    block(0,.906,.05,.73,.012,.45,'1877a8')
    block(-.43,1.003,-.095,.244,.206,.24,iron)
    block(-.43,1.02,.03,.19,.1,.012,blue)
    disc(-.43,.953,.033,.025,.025,nickel)
    block(.39,.92,0,.13,.04,.24,iron)
    if not level:
        for i in range(10):disc(.39,.99,-.088+i*.015,.043,.008,nickel)
        for j in range(60):
            a=j*pi/6
            block(-.35+.007*j,.944+.023*sin(a),-.103+.023*cos(a),.01,.014,.014,iron)
        for j in range(6):block(-.49+.021*j,1.025,.038,.014,.039,.004,cream)
else:
    block(0,.934,0,.56,.068,.25,cream)
    block(.195,1.13,0,.17,.32,.194,cream)
    block(0,1.264,0,.55,.119,.197,cream)
    block(-.197,1.197,0,.156,.19,.204,cream)
    block(0,1.28,.1,.5,.026,.008,'b53e37')
    disc(.196,1.135,.104,.048,.026,iron)
    block(-.18,.97,0,.11,.005,.12,nickel)
    tube(.117,1.335,0,.027,.03,red)
    block(.24,.03,.205,.145,.06,.19,iron)
    if not level:
        for j in range(8):block(.24,.064,.14+j*.018,.12,.009,.007,nickel)
        block(-.032,1.335,0,.30,.003,.003,red)
        tube(-.18,1.215,.105,.002,.243,red)
        block(-.18,1.334,.053,.003,.003,.106,red)
        block(-.18,.986,.02,.026,.007,.042,nickel)
        tube(-.18,1.05,.032,.006,.133,nickel)
