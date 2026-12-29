#include <vector>
#include <cstdint>
#include <cmath>
using Byte=std::uint8_t;
struct Stats {
 int a=0,b=0,aa=0,bb=0,ab=0;
 void accumulate(const Stats& s,int sign){
  a+=sign*s.a;b+=sign*s.b;aa+=sign*s.aa;bb+=sign*s.bb;ab+=sign*s.ab;
 }
 double similarity() const {
  double x=a/49.,y=b/49.;
  double vx=(aa/49.-x*x)*(49./48),vy=(bb/49.-y*y)*(49./48);
  double cov=(ab/49.-x*y)*(49./48);
  return ((2*x*y+6.5025)*(2*cov+58.5225))/((x*x+y*y+6.5025)*(vx+vy+58.5225));
 }
};
// Janela 7x7 com reflexão da borda e covariância amostral.
static int reflect(int i,int n){return i<0?-1-i:i>=n?2*n-1-i:i;}
extern "C" double score(const Byte* a,const Byte* b,const Byte* mask,int w,int h) try {
 std::vector<Stats> columns(w);
 auto row=[&](int y,int sign){
  auto start=std::size_t(reflect(y,h))*w;
  for(int x=0;x<w;x++){
   int p=a[start+x],q=b[start+x];
   columns[x].accumulate({p,q,p*p,q*q,p*q},sign);
  }
 };
 for(int y=-3;y<=3;y++)row(y,1);
 double sum=0;
 std::size_t count=0;
 for(int y=0;y<h;y++){
  if(y){row(y-4,-1);row(y+3,1);}
  Stats box;
  for(int x=-3;x<=3;x++)box.accumulate(columns[reflect(x,w)],1);
  for(int x=0;x<w;x++){
   if(x){
    box.accumulate(columns[reflect(x-4,w)],-1);
    box.accumulate(columns[reflect(x+3,w)],1);
   }
   if(mask[std::size_t(y)*w+x]){sum+=box.similarity();count++;}
  }
 }
 return count?100*sum/count:NAN;
} catch(...){return NAN;}
