// Protótipo isolado para medir o custo de uma chamada por perna.
#define HOST(name) extern "C" __attribute__((import_module("env"),import_name(#name))) double name
HOST(angle)(double,double);
HOST(length2)(double,double);
HOST(sine)(double);
HOST(cosine)(double);
static double points[4];
extern "C" double* joint(double x,double y,double bx,double by,double l,double m,double side){
 double phi=angle(by-y,bx-x),d=length2(bx-x,by-y);
 double low=__builtin_fabs(l-m)+.001;
 if(d>l+m-.001)d=l+m-.001;
 if(d<low)d=low;
 double a=(d*d+l*l-m*m)/(2*d),h=__builtin_sqrt(l*l-a*a);
 double bend=phi+side*3.141592653589793/2;
 double c=cosine(phi),s=sine(phi);
 points[0]=x+c*a+cosine(bend)*h;
 points[1]=y+s*a+sine(bend)*h;
 points[2]=x+c*d;points[3]=y+s*d;
 return points;
}
