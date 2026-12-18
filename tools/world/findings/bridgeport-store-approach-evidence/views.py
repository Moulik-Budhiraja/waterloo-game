"""Run with Pillow, PyMuPDF and the source files listed in README. Output to cwd."""
from survey import points, arrival, back, shared, ring, plan, train, roofs, fit, pitch
from door import solve, cams
from survey import project
from PIL import Image, ImageDraw, ImageFont
import pymupdf
from pathlib import Path

navy = '#0c2236'
gold,blue,lime,red = '#ffd659','#66ecff','#9fffbc','#ff9075'
fontpath = next(str(p) for p in [
    Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf'),
    Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')] if p.exists())


def font(size):
    return ImageFont.truetype(fontpath,size)


def panel(im,box,w,title,caption):
    global xy, draw, canvas, k
    left,top,r,b = box
    k = w/(r-left)
    h = round(k*(b-top))
    canvas = Image.new('RGB',(w,h+92),navy)
    canvas.paste(im.crop(box).resize((w,h),Image.Resampling.LANCZOS),(0,54))
    draw = ImageDraw.Draw(canvas)
    draw.text((15,10),title,'white',font=font(25))
    draw.text((15,h+62),caption,'white',font=font(16))
    def xy(p):
        return (round((p[0]-left)*k),54+round((p[1]-top)*k))


def site(p,color,text=None,offset=(10,8)):
    x,y = xy(p)
    draw.ellipse((x-5,y-5,x+5,y+5),color,navy,2)
    if text:
        u,v = x+offset[0],y+offset[1]
        draw.line((x,y,u,v),navy,2)
        bounds = draw.textbbox((u,v),text,font=font(17))
        draw.rounded_rectangle((bounds[0]-4,bounds[1]-3,bounds[2]+4,bounds[3]+3),4,fill=navy)
        draw.text((u,v),text,color,font=font(17))


def trace(keys,color):
    coords = [xy(points[q]) for q in keys]
    for c,w in [(navy,5),(color,3)]:
        draw.line(coords,c,w,joint='curve')


def scale():
    y=canvas.height-65
    x=round(10/pitch*k)+20
    draw.rectangle((12,y-20,x+64,y+15),fill=navy)
    draw.line((20,y,x,y),'white',4)
    draw.text((x+6,y-12),'10 m','white',font=font(17))


def save(name):
    canvas.save(name+'.jpg',quality=89,subsampling=0)


spring = Image.open('44.jpg')
summer = Image.open('8.jpg')
panel(spring,(1700,610,4070,2720),1400,'Bridgeport Plaza    /    Spring 2026     •     North up',
      'City of Waterloo  44     |     Blue from 4058     Yellow to 4057     Green shared     Coral unresolved     •     Candidate lines only')
trace(arrival[:7],blue)
trace(back[-7:],gold)
trace(shared[:-1],lime)
trace(shared[13:],red)
for q,t,c,x,y in [('58','4058',blue,19,-38),('57','4057',gold,-67,-48),
                  ('J','Plaza sign',lime,35,23),('1a','1',lime,19,20),('2a','2',lime,19,20),
                  ('3a','3',lime,19,20),('S','Sobeys',gold,-166,-12),
                  ('neck','End stall',red,38,5),('B','Walmart bay',red,-102,-92)]:
    site(points[q],c,t,(x,y))
scale()
save('walks')
panel(summer,(3250,745,3920,1260),1220,'Lincoln / Weber    /    August 2023     •     North up',
      'City of Waterloo  8     |     Return crosses the plaza mouth and Weber. Neither trace crosses Lincoln. Verify ramp lips on site.')
trace(arrival[:8],blue)
trace(back[-8:],gold)
for q,t,c,x,y in [('58','4058',blue,32,-46),('57','4057',gold,25,-50),('bend','Lincoln south',blue,82,9),
                  ('SE','SE',blue,22,42),('SW','SW',blue,18,37),('drive','Drive',gold,-100,15),
                  ('NW','NW',gold,-85,9),('west','West',gold,-104,-43),('NE','NE',gold,-53,-59),
                  ('J','J',lime,-14,67)]:
    site(points[q],c,t,(x,y))
scale()
save('crossings')
panel(summer,(1730,1550,2850,2610),1220,'From Sobeys to Walmart    /    August 2023     •     North up',
      'City of Waterloo  8     |     White = 9927. Coral = unresolved. Blue = Sep 2023 sightlines to sign, not a measured opening.')
header = canvas.crop((0,0,canvas.width,54))
draw.line([xy(p) for p in ring],'white',2)
canvas.paste(header)
trace(shared[7:14],lime)
trace(shared[13:],red)
for q,t,c,x,y in [('island','Island',lime,29,-42),('S','S  Sobeys',gold,-152,-21),
                  ('turn','Turn',lime,40,-14),('wide','Front walk',lime,64,16),('end','End',red,-77,-70),
                  ('neck','Neck',red,34,12),('pad2','Pad 2',red,39,29),('Y','Y',red,67,65),
                  ('shade','Shade',red,26,49),('A','A  Apron',red,46,65),('B','B  Bay',red,-137,-64)]:
    site(points[q],c,t,(x,y))
enter,_ = solve((0,1,2),'Enter',(0,0,0))
for i,c in enumerate(cams):
    draw.line([xy(project(*c)),xy(project(*enter))],blue,2)
    site(project(*c),blue,str(i+1),(4,17))
site(project(*enter),blue,'Enter estimate',(-100,-65))
scale()
save('apron')
doc = pymupdf.open('plan.pdf')
pix = doc[0].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5))
page = Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
panel(page,(212,200,620,888),542,'Operator    /    Dec 2026','First Capital  70353     |     Green fit     Yellow withheld')
for i in train+[20,21]:
    site(plan[i],lime if i in train else gold,str(i),
         {17:(-40,-18),19:(-34,14),9:(-46,-11),20:(13,-38)}.get(i,(12,12)))
site((497.5,658.5),red,'Recess',(25,5))
left = canvas
panel(spring,(560,582,3150,3000),980,'Spring 2026    /    Calibration     •     North up',
      'City of Waterloo  44     |     White = predicted from plan     Coloured dots = roof picks')
a,b = fit(roofs[44])
for i in train+[20,21]:
    p = (a*complex(*plan[i])+b)/pitch
    q = xy((p.real,p.imag))
    draw.line([q,xy(roofs[44][i])],'white',2)
    draw.ellipse((q[0]-4,q[1]-4,q[0]+4,q[1]+4),'white')
    site(roofs[44][i],lime if i in train else gold,str(i),(-62,-18) if i==19 else (20,11))
scale()
pair = Image.new('RGB',(left.width+canvas.width,max(left.height,canvas.height)),navy)
pair.paste(left)
pair.paste(canvas,(left.width,0))
canvas=pair
save('fit')
