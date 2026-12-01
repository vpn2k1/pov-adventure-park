"""Dựng toàn bộ model low-poly. Chạy: blender -b --python tools/blender/models.py [-- tên ...]"""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from kit import Model
SKIN,SKIN2,SHORTS,WHITE='#F2B48C','#E9A07A','#2F5FD0','#F6F1E6'
def legs():
    m=Model('legs')
    for sx in (-1,1):
        x=sx*.14
        m.add('cyl',SKIN,loc=(x,.42,.02),rot=(-86,0,sx*2),scale=(.15,.15,.78),top=.74,seg=10,bevel=.01)          # cẳng chân
        m.add('sphere',SKIN2,loc=(x,.2,.07),scale=(.17,.2,.15),bevel=.008)                                        # đầu gối
        m.add('cyl',SHORTS,loc=(x,.08,.02),rot=(-86,0,0),scale=(.25,.25,.26),top=.95,seg=12,bevel=.012)         # ống quần
        m.add('cyl',WHITE,loc=(x,.205,.03),rot=(-86,0,0),scale=(.255,.255,.03),seg=12)                              # viền trắng
        m.add('sphere',SKIN,loc=(x,.8,.075),scale=(.13,.24,.1),bevel=.008)                                        # bàn chân
        for i in range(5):                                                                                          # ngón chân
            m.add('sphere',SKIN2,loc=(x+(i-2)*.032*(-sx if False else 1),.94-abs(i-2)*.012,.07),scale=(.035,.05,.035),u=6,v=4)
    return m,dict(cam=(0,-.7,.65),target=(0,.45,.05))
def raft():
    m=Model('raft')
    m.add('torus','#FFC53D',scale=(1.25,1.25,1.25),tube=.16,seg=24,ring=8,bevel=.01,smooth=True)
    for a in range(4):
        import math
        t=math.radians(a*90+45);m.add('torus','#E8932A',loc=(math.cos(t)*.0,math.sin(t)*.0,0),rot=(0,0,0),scale=(.01,.01,.01),tube=.1,seg=4,ring=4)
    m.add('cyl','#2F86D6',loc=(0,0,-.03),scale=(1.15,1.15,.04),seg=24)
    for sx in (-1,1):
        m.add('cube','#C98A1E',loc=(sx*.62,.0,.02),scale=(.16,.1,.1),bevel=.02)                                    # quai cầm
    m.add('cyl','#C9D3DB',loc=(.28,.3,.18),rot=(-75,0,20),scale=(.035,.035,.9),seg=8)                            # mái chèo
    m.add('sphere','#E5483B',loc=(.45,.72,.26),rot=(75,0,20),scale=(.2,.34,.04),bevel=.01)
    return m,dict(cam=(.4,-1.9,1.5),target=(0,0,0))
def car():
    m=Model('car')
    m.add('cube','#E5483B',loc=(0,0,-.06),scale=(1.12,.95,.3),bevel=.07)                                           # thân
    m.add('cube','#C93A30',loc=(0,.55,.02),rot=(-14,0,0),scale=(.92,.5,.16),bevel=.05)                           # mũi
    m.add('cube','#FFC53D',loc=(0,.0,.1),scale=(.16,.92,.012))                                                    # sọc
    m.add('cube','#2A2F3A',loc=(0,-.28,.12),scale=(.9,.3,.2),bevel=.04)                                           # ghế
    for sx in (-1,1):
        m.add('cyl','#C9D3DB',loc=(sx*.4,.16,.13),scale=(.045,.045,.26),seg=8)                                     # trụ thanh chắn
        m.add('sphere','#FFF2C0',loc=(sx*.42,.8,-.02),scale=(.13,.1,.13),u=8,v=6)                                  # đèn
        m.add('sphere','#F4F0E8',loc=(sx*.2,.16,.27),scale=(.16,.15,.13),bevel=.01)                                # găng tay
    m.add('cyl','#C9D3DB',loc=(0,.16,.26),rot=(0,90,0),scale=(.05,.05,.86),seg=8)                                # thanh chắn
    return m,dict(cam=(1.7,-2,1.2),target=(0,.2,0))
def palm():
    m=Model('palm');import math
    n=6
    for i in range(n):
        r=.24-i*.016
        m.add('cyl','#9A6B3E' if i%2 else '#8A5C34',loc=(.116*i,0,.3+i*.55),rot=(0,12,0),scale=(r*2,r*2,.56),top=.9,seg=7,bevel=.012)
    top=(.116*(n-1)+.06,0,.3+(n-1)*.55+.3)
    for k in range(9):
        a=k*40;t=math.radians(a);pitch=math.radians(58+(k%2)*10)
        d=(math.sin(pitch)*math.sin(t),-math.sin(pitch)*math.cos(t)*-1,math.cos(pitch))  # hướng lá (đã xoay quanh Z)
        d=(-math.sin(pitch)*math.sin(t)*-1,math.sin(pitch)*math.cos(t),math.cos(pitch)*0+(-.0))
        dx,dy=math.cos(t)*math.sin(pitch),math.sin(t)*math.sin(pitch);dz=math.cos(pitch)*.55
        L=2.5
        m.add('cone','#2FA064' if k%2 else '#3DBA72',loc=(top[0]+dx*L*.5,dy*L*.5,top[2]+dz*L*.5),rot=(0,math.degrees(pitch),math.degrees(t)),scale=(.07,.9,L),seg=4,top=.18,bevel=.01)
    for i in range(3):m.add('sphere','#6B4423',loc=(top[0]+(i-1)*.14,.12,top[2]-.16),scale=(.22,.22,.22),u=8,v=6)
    return m,dict(cam=(6.5,-8,3.4),target=(.4,0,2.6))
def pine(snow=False):
    m=Model('pine_snow' if snow else 'pine')
    m.add('cyl','#6B4A2E',loc=(0,0,.4),scale=(.34,.34,.8),seg=7)
    for i,(z,r,h,c) in enumerate([(1.0,1.5,1.5,'#1F7A55'),(1.9,1.2,1.4,'#27895F'),(2.7,.95,1.3,'#2F9A6B'),(3.45,.65,1.2,'#38AB76')]):
        m.add('cone',c,loc=(0,0,z+h*.4),scale=(r*2,r*2,h),seg=7,bevel=.02)
        if snow:m.add('cone','#F4FAFF',loc=(0,0,z+h*.62),scale=(r*1.25,r*1.25,h*.6),seg=7,bevel=.02)
    return m,dict(cam=(6,-7,3.5),target=(0,0,2.2))
def round_tree():
    m=Model('round_tree')
    m.add('cyl','#8A5C34',loc=(0,0,.7),scale=(.4,.4,1.4),top=.8,seg=7,bevel=.012)
    for i,(x,y,z,s,c) in enumerate([(0,0,2.3,2.0,'#46B85A'),(.7,.2,1.9,1.4,'#3FA851'),(-.65,-.2,2.0,1.5,'#52C466'),(.1,-.5,2.9,1.3,'#5BD072')]):
        m.add('ico',c,loc=(x,y,z),scale=(s,s,s*.92),sub=1,jitter=.05,seed=i+2)
    return m,dict(cam=(6,-7,3.5),target=(0,0,2.0))
def rock():
    m=Model('rock')
    m.add('ico','#8C8A92',loc=(0,0,.45),scale=(1.5,1.2,.95),sub=1,jitter=.07,seed=3,bevel=.02)
    m.add('ico','#A29FA8',loc=(.85,.3,.25),scale=(.8,.7,.55),sub=1,jitter=.05,seed=5)
    m.add('ico','#77747C',loc=(-.7,-.4,.2),scale=(.6,.55,.4),sub=1,jitter=.04,seed=9)
    return m,dict(cam=(3.5,-4,2.2),target=(0,0,.4))
BUILD={'legs':legs,'raft':raft,'car':car,'palm':palm,'pine':pine,'pine_snow':lambda:pine(True),'round_tree':round_tree,'rock':rock}
if __name__=='__main__':
    names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(BUILD)
    for n in names:
        m,view=BUILD[n]();m.build().export();m.preview(m.name+'.png',**view)
