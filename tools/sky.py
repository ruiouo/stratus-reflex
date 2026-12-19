import numpy as np, math,sys
from numba import njit,prange
from PIL import Image
rng=np.random.default_rng(43)
R=rng.random((128,128,128),np.float32)-.5
@njit(fastmath=True)
def noise(x,y,z):
    i=math.floor(x);j=math.floor(y);k=math.floor(z)
    x-=i;y-=j;z-=k
    x*=x*(3-2*x); y*=y*(3-2*y);z*=z*(3-2*z)
    a=i&127;b=(i+1)&127;c=j&127;d=(j+1)&127;e=k&127;f=(k+1)&127
    return (((1-x)*R[a,c,e]+x*R[b,c,e])*(1-y)+((1-x)*R[a,d,e]+x*R[b,d,e])*y)*(1-z)+(((1-x)*R[a,c,f]+x*R[b,c,f])*(1-y)+((1-x)*R[a,d,f]+x*R[b,d,f])*y)*z
@njit(fastmath=True)
def cloud(x,y,z,t,n):
    v=y-(1.01-.25*(x-.84)**2-1.17*max(x-1.42,0)-.35*t) - .46*z*z
    x=x*5+51*t; y=y*5; z=z*3
    amp=.36
    for i in range(n):
        v+=amp*noise(x,y,z)
        if v < -amp*.65:return -1.
        x,y,z=1.79*x-1.04*y,1.04*x+1.79*y,z*2.06
        amp*=.52
    return max(0.,v)
@njit(fastmath=True,parallel=True)
def draw(w,h):
    a=np.zeros((h,w,3),np.uint8)
    for j in prange(h):
      for i in range(w):
        x=i/w*1.778;y=j/h
        l=math.exp(-((x-1.22)**2+(y-.64)**2)*4.3)
        g=math.exp(-((x-1.22)**2+(y-.64)**2)*15)
        r=5+4*l+60*g; b=33+147*l+86*g; green=10+67*l+112*g
        for q in range(3):
            t=1-q*.5
            z=-.76+.007*noise(i*2.3,j*2.3,0.)
            s=m=0.
            while z<.76 and m<.998:
                d=cloud(x,y,z,t,8)
                if d<0:
                    z+=.016;continue
                if d>0:
                    light=0.
                    for step in (.012,.04,.1,.22,.36):
                        de=cloud(x+(1.05-x)*step,y-step,z+step*.6,t,6)
                        light+=max(0,de)*min(.08,step)
                    alpha=(1-m)*min(1.,d*6.)
                    s+=alpha*math.exp(-light*280);m+=alpha
                z+=.006
            bright=(.47+.76*l)*(.62+.38*t)
            r=r*(1-m)+m*(5+10*t*l)+bright*(193*s**2+16*s)
            green=green*(1-m)+m*(15+60*t*l)+bright*(166*s+32*s**2)
            b=b*(1-m)+m*(43+88*t*l)+bright*(200*s**.7)
        f=1-.53*max(0.,1.06-x)-.98*max(0.,y-.72)
        for k,col in enumerate((r,green,b)):a[j,i,k]=min(255,max(0,col*f+1.8*noise(i*1.72,j*1.72,36)))
    return a
w=int(sys.argv[1]); Image.fromarray(draw(w,w*9//16)).save(sys.argv[2],quality=94)


