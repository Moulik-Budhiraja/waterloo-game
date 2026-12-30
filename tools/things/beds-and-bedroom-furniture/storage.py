wood='996d45'; dark='624430'; cream='e7decc'; metal='445053'
cases={
 'dresser':(900,520,840,50,350),'vanity':(900,520,840,56,420),
 'chest':(700,400,750,30,220),'stand':(420,380,500,12,90),
 'low':(800,400,600,18,110),'shelf':(320,200,25,2,30),
 'wardrobe':(800,600,1900,65,450),'mirror':(800,600,1900,71,520)}
def storage(model,box,W,D):
    side=model in ('day','captain')
    def piece(x,y,z,w,h,d,c=wood,r=0,p='frame'):
        if side:box(z,y,-x,d,h,w,c,r,p)
        else:box(x,y,z,w,h,d,c,r,p)
    stores=[]
    if side:
        face=500
        rows=[(x,150,510,400,190,6000,12,600,244) for x in (620,0,-620)]
    else:
        H=cases[model][2];face=D/2
        if model=='shelf':
            box(0,H/2,0,W,H,D,wood,3)
            return stores
        box(0,H-9,0,W,18,D,wood,3)
        for s in (-1,1):box(s*(W/2-9),(H-18)/2,-10,18,H-18,D-20,wood,2)
        box(0,(H-18)/2,-face+9,W-36,H-18,18,dark)
        box(0,11,-1,W-36,22,D-38,dark,2)
        if model=='low':
            for i,y in enumerate((40,320)):
                box(0,y-9,0,764,18,360,wood,2)
                stores.append(['bay'+str(i),0,y+120,760,360,240,5000,12,0])
            return stores
        if model=='vanity':
            for x in (-330,330):box(x,870,-220,36,60,30,dark)
            box(0,1225,-220,800,650,30,dark,3)
            box(0,1225,-204,770,620,2,metal,0,'glass')
        if model in ('wardrobe','mirror'):
            box(0,950,-1,18,1864,560)
            for s in (-1,1):
                p='left' if s<0 else 'right'
                x=s*200
                for y in (90,420,1810):box(x,y,0,376,20,510,wood,2)
                box(x,1650,0,376,22,22,metal,8)
                glass=s<0 and model=='mirror'
                box(x,950,284,396,1860,8,wood,2,p)
                if glass:
                    box(x,1000,294,320,1400,12,dark,2,p)
                    box(x,1000,299,290,1370,2,metal,0,'glass')
                else:box(x,950,294,396,1860,12,wood,3,p)
                box(s*(21 if glass else 52),1000,288.5 if glass else 299.5,26,100,1,dark,0,p)
                stores.append([p,x,1000,350,510,1700,15000,16,s])
            return stores
        if model=='stand':
            box(0,270,0,384,18,340)
            rows=[(0,375,340,300,140,3000,6,408,202)]
        elif model=='chest':rows=[(0,y,620,320,190,8000,12,690,226) for y in (145,375,605)]
        else:rows=[(0,y,800,450,220,10000,24,890,256) for y in (165,425,685)]
    for i,(x,y,w,d,h,g,n,a,b) in enumerate(rows):
        p='drawer'+str(i)
        stores.append([p,x,y,w,d,h,g,n,0])
        z=face-20-d/2
        piece(x,y-h/2-6,z,w+24,12,d,dark,1,p)
        piece(x,y,face-26-d,w+24,h,12,wood,2,p)
        for s in (-1,1):
            piece(x+s*(w/2+6),y,z,12,h,d,wood,2,p)
            piece(x+s*(w/2+15),y,z,6,24,d,metal,1,'rail'+str(i))
            piece(x,y+s*(b+30)/4,face-10,a,(b-30)/2,20,wood,2,p)
            piece(x+s*(a+100)/4,y,face-10,(a-100)/2,30,20,wood,1,p)
        piece(x,y,face-18,100,30,4,dark,1,p)
    return stores
