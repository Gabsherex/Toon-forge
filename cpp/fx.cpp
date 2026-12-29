// O navegador fornece a mesma trigonometria usada pelo motor de referência.
extern "C" __attribute__((import_module("env"),import_name("seno"))) double seno(double);
extern "C" __attribute__((import_module("env"),import_name("cosseno"))) double cosseno(double);
constexpr int W=480,H=270;
static float fields[2][W*H];
static double rim[2][3][361][4];
extern "C" float* input(){return fields[0];}
extern "C" float* fire(int first,int last,int frames,double force){
 float *src=fields[0],*dst=fields[1];
 for(int k=first;k<=last;k++){
  double t=6.283185307179586*k/frames;
  double cx=240+108*seno(2*t),cy=154+38*seno(4*t+.35);
  double ax[7],ay[7],vy[W],heat=1150+120*seno(14*t);
  for(int j=0;j<7;j++){
   ax[j]=240+132*seno(2*t+j*2.3);
   ay[j]=117+72*cosseno(t*3+j*1.9);
  }
  for(int x=1;x<W-1;x++)vy[x]=-4.6+1.6*seno(.085*x+9*t);
  // Cada vórtice desloca no máximo 245/(2*sqrt(500)) pixels.
  // Com deriva e interpolação, 48*força+2 cobre todo o domínio de origem.
  int left=W,right=0,top=H,bottom=0;
  for(int i=0;i<W*H;i++)if(src[i]>0){
   int x=i%W,y=i/W;
   if(x<left)left=x;
   if(x>right)right=x;
   if(y<top)top=y;
   if(y>bottom)bottom=y;
  }
  int margin=int(48*force)+2;
  left-=margin; right+=margin; top-=margin; bottom+=margin;
  for(int y=1;y<H-1;y++){
   double drift=2.6*seno(.089*y+12*t)+1.4*cosseno(.145*y+18*t);
   for(int x=1;x<W-1;x++){
    if(x<left||x>right||y<top||y>bottom){
     double r=(x-cx)*(x-cx)+(y-cy)*(y-cy);
     dst[y*W+x]=r<heat?1-r/heat:0;
     continue;
    }
    double u=-3+drift,v=vy[x];
    for(int j=0;j<7;j++){
     double dx=x-ax[j],dy=y-ay[j],q=(j%2?245.:-245.)/(dx*dx+dy*dy+500);
     u-=dy*q;v+=dx*q;
    }
    double X=x-u*force,Y=y-v*force,val=0;
    if(X>=0&&X<W-1&&Y>=0&&Y<H-1){
     int i=int(X),j=int(Y),n=j*W+i;
     double a=X-i,b=Y-j;
     val=((1-a)*src[n]+a*src[n+1])*(1-b)+((1-a)*src[n+W]+a*src[n+W+1])*b;
    }
    double r=(x-cx)*(x-cx)+(y-cy)*(y-cy);
    double source=r<1200?1-r/heat:0;
    dst[y*W+x]=val-.052>source?val-.052:source;
   }
  }
  auto tmp=src;src=dst;dst=tmp;
 }
 return src;
}
extern "C" double* water(double t,double force,double radius){
 for(int side=0;side<2;side++)for(int i=0;i<=360;i++){
  double a=(side?1:-1)*3.141592653589793*i/360,s=seno(a),c=cosseno(a);
  double peak=.5+.5*seno(9*a+1.2*cosseno(5*a));
  double speed=610+136*(peak*peak*peak*peak)+67*seno(5*a)+26*seno(27*a)+17*cosseno(41*a);
  double height=speed*force*t-1430*t*t/2;
  for(int layer=0;layer<3;layer++){
   double z=(height>0?height:0)*(1-.16*layer)*(1-.46*(s*s));
   double r=radius+z*(.38+.09*seno(7*a));
   auto p=rim[side][layer][i];
   p[0]=480+r*c;p[1]=420+s*r*.094-z;
   p[2]=480+radius*c;p[3]=420+s*radius*.094;
  }
 }
 return rim[0][0][0];
}

// Scratch compartilhado. A saída é copiada antes da próxima chamada síncrona.
constexpr unsigned capacity=1920*1080*4;
static unsigned char pixels[capacity], lines[1024*1024];
extern "C" unsigned char* buffer(){return lines;}
extern "C" unsigned char* decode(unsigned bytes,unsigned w,unsigned h){
 if(bytes>sizeof lines||!w||!h||w>capacity/4||h>capacity/(4*w))return nullptr;
 for(unsigned i=0;i<w*h*4;i++)pixels[i]=0;
 unsigned i=0;
 auto word=[&](){unsigned v=lines[i]+256*lines[i+1];i+=2;return v;};
 while(i<bytes){
  if(bytes-i<6)return nullptr;
  unsigned x=word(),y=word(),n=word();
  if(!n||x+n>w||y>=h||4*n>bytes-i)return nullptr;
  unsigned offset=4*(x+y*w);
  for(unsigned j=0;j<4*n;j++)pixels[offset+j]=lines[i++];
 }
 return pixels;
}
extern "C" unsigned char* palette(int index){
 const float *src=fields[index==1];
 for(int i=0;i<W*H;i++){
  double v=src[i]*(i/W<22?(i/W)/22.:1.);
  int offset=v>.68?8:v>.38?4:0;
  for(int j=0;j<4;j++)pixels[4*i+j]=v<.115?0:lines[offset+j];
 }
 return pixels;
}
