// Medidas locais em pixels do projeto de 640 px. Crescimento só pela câmera.
const ficha=Object.freeze({cabeca:280,camisa:110,tronco:50,manga:13,braco:53,antebraco:48,coxa:34,canela:29,bota:30})
function sorriso(t){
g(239,273,.48,1,()=>{
c.scale(1,.79+.19*sin(15*t)+.09*cos(22*t))
const boca=new Path2D('M-31 -5 C-34 -16 -27 -21 -17 -17 Q1 -10 23 -17 C38 -21 32 4 17 14 C-3 28 -27 14 -31 -5')
c.fillStyle=K;c.fill(boca);c.clip(boca)
d('M-23 18Q-2 -3 18 16L18 26H-22Z',T)
for(let x of [-22,-8,6,20])o(x,-15,6.9,10.3,W)
})
}
function braco(x,y,u,v,dir){
let {braco:L,antebraco:M,manga:w}=ficha
let angle=Math.atan2(v-y,u-x),r=Math.max(6,Math.min(L+M-.1,Math.hypot(u-x,v-y)))
let beta=angle+dir*Math.acos((L*L+r*r-M*M)/(2*L*r)),ex=x+L*cos(beta),ey=y+L*sin(beta)
u=x+r*cos(angle);v=y+r*sin(angle)
let a=Math.atan2(v-ey,u-ex);if(dir===1)l("M"+(x+1)+" "+(y+5)+"L"+(ex+4)+" "+(ey+4)+"L"+(u+3)+" "+v,blue,1.5)
l('M'+x+' '+y+'L'+ex+' '+ey+'L'+u+' '+v,N,w)
g(u,v,a,1,()=>{
l('M-16 -6V6',W,2)
d('M-8 -5Q-2 -13 6 -12C20 -10 20 10 8 14 Q-3 18 -8 6Q-14 0 -8 -5',skin)
l('M13 -7 Q5 -8 4 -2 M16 1Q8 0 6 5 M13 9Q7 8 5 11',K,1.65)
})
}
function perna(x,y,t,longe){
let flex=sin(t),angle=longe?-.79+.42*flex:-.29+.45*flex
g(x,y,angle,1,()=>{
l('M0 0H'+ficha.coxa,blue,16)
g(ficha.coxa,0,.65+.43*cos(t-.4),1,()=>{
l('M0 0H'+ficha.canela,blue,15)
g(ficha.canela,0,-.16+.2*flex,1,()=>{
d('M-2 -8L19 -8 Q34 -31 37 -25Q40 -21 28 9L-2 8Z',N)
})})})
}
function marin(t,push,kick){
let dy=4*sin(12*t),x=122+3*kick
perna(x+8,77,11*t+1.9,true)
braco(96,58,153+19*push,-15-14*push,-1)
g(x,86+dy,-1.48+.065*kick,1,()=>{
o(0,19,40,24,blue)
d('M-47 -46Q-12 -65 47 -43L54 18Q0 25 -50 18Z',N)
d('M-4 -15Q-16 -31 -33 -33Q-25 -13 -4 -10Q-42 3 -29 6Q-15 6 0 -9Q8 18 15 8Q18 2 4 -12L12 -18Z',W)
})
perna(x+17,111,12*t+.35,false)
g(-4*kick,2+dy,-1.05+.065*sin(13*t+.8)+.04*push,1,()=>{
c.translate(-246,-229);cheek=c.getTransform().transformPoint(new DOMPoint(340,240));c.beginPath();c.moveTo(70,0);c.lineTo(410,0);c.lineTo(410,352);c.lineTo(212,346);c.quadraticCurveTo(135,295,92,240);c.closePath();c.clip();boy(0,2)})
}
function end(t){
let a=(1-cos(13*t))*.5,push=(1-cos(7.4*t+.1+sin(3*t)))*.5,kick=sin(10*t)
let bounce=19*Math.exp(-5*t)*sin(17*t)
g(377,381+bounce,0,1.30,()=>{
floorMatrix=c.getTransform()
o(81,140-bounce,206,13,sh)
marin(t,push,kick)
g(224+12*push-8*a,1-6*push+3*a+3*sin(9*t),.52+.08*push-.09*a,.81,()=>{
c.scale(-1,1);pup(t,false,a,push)})
braco(101,104,181+12*push,44-21*push,1)
if(a>.77)for(let i=-1;i<=1;i++)o(48+i*20,-85-11*a+i*i*10,2.5,6,blue,i*.7)
})
}
window.ForgeRig={ficha,marin,braco,perna,pup,sorriso}
let cheek
function lick(a){
let pt=c.getTransform().inverse().transformPoint(cheek)
let dx=pt.x-37,dy=pt.y-47
let len=15+(Math.hypot(dx,dy)-13)*ease(a*1.24)
g(37,47,Math.atan2(dy,dx)+.82*(1-a),1,()=>{
d('M-8 -7 Q'+len*.55+' 8 '+len+' -11 a11 11 0 0 1 0 22 Q'+len*.4+' 31 -8 8',T,2.2)
l('M1 0Q'+len*.48+' 16 '+len*.76+' 1',B,1.5)
})
}
function support(x,y,tx,ty,col){
const pt=c.getTransform().inverse().transformPoint(floorMatrix.transformPoint(new DOMPoint(tx,ty)))
const u=pt.x-x,v=pt.y-y
g(x,y,0,1,()=>{
d('M-19 -2 Q-31 32 '+(u-10)+' '+(v-12)+' Q'+(u-14)+' '+v+' '+u+' '+v+' q27 1 24 -12 q-2 -6 -13 -7 Q24 19 17 0',col,2.3)
l('M'+(u+9)+' '+(v-1)+'q-1 -7 4 -9',I,1.6)
})
}
let floorMatrix

// Projeção do plano do chão em coordenadas da câmera.
const plano={
 inclinacao:.36,
 solo(x){return {x,y:493+(x-535)*this.inclinacao,s:1+(x-535)*.00056}},
 atores(t){
 const menino=this.solo(373+78*ease(t/2.48)+116*ease((t-3)/2.1)-31*ease((t-5.65)/.8))
 const distancia=692-306*ease((t-3.1)/1.66)-95*ease((t-4.76)/1.14)-230*ease((t-5.9)/.57)
 return {menino,cao:this.solo(menino.x-distancia)}
 },
 guia(t){
 const {menino,cao}=this.atores(t)
 c.save();c.setLineDash([9,7])
 l('M0 '+this.solo(0).y+'L960 '+this.solo(960).y,'#00817c',2)
 c.setLineDash([])
 for(let pt of [menino,cao]){o(pt.x,pt.y,6,6,'#00817c');l('M'+pt.x+' '+pt.y+'v-'+(110*pt.s),'#00817c',2)}
 c.restore()
 }
}
function galope(t,jump){
 const phase=t*18,h=sin(phase),k=cos(phase),s=plano.inclinacao
 const rise=12*(1-cos(2*phase))+jump
 // Coordenadas locais na linha de apoio. A pata distante aparece mais alta.
 function pata(front,near){
 let q=phase+(near?0:.72)+(front?0:pi),u=sin(q)
 let x=(front?41:-54)+(near?-19:19),y=-81+s*x-rise+(near?18:-16)
 let dx=61*u+22*(front?1:-1)*jump/90
 let lift=42*Math.max(0,cos(q))+14*u*u
 let dy=81+s*dx-lift+rise*.62-jump*.47
 let bend=(front?-1:1)*(16+12*cos(q))
 let col=near?F:'#efbd95'
 g(x,y,0,near?1:.90,()=>{
 let qx=dx*.48+bend,qy=dy*.59
 d('M-18 -4 Q'+(qx-18)+' '+qy+' '+(dx-12)+' '+(dy-8)+' q-2 17 28 9 q17 -6 -3 -18 Q'+(qx+17)+' '+qy+' 16 -5',col,2.6)
 l('M'+(dx+5)+' '+(dy+2)+'q0 -6 4 -8 M'+(dx+13)+' '+(dy-1)+'q0 -4 3 -6',I,1.6)
 })}
 g(-79,-112-rise,.38*sin(phase-.7)+.2,1,()=>{
 d('M8 11 Q-60 8 -76 -69 Q-66 -55 -55 -65 Q-45 -21 13 -10',B,3)
 d('M-72 -63L-56 -61L-46 -37L-56 -43L-61 -33Z',F)})
 pata(false,false);pata(true,false)
 g(0,-94-rise,.045*h,1,()=>{
 d('M-88 -6 C-102 -68 -45 -80 13 -49 L70 -56 C117 -9 84 74 21 63 Q-73 44 -88 -6',F,3)
 d('M-77 -42Q-58 -73 0 -52 C2 -14 -28 -7 -41 -30 Q-57 -19 -77 -42',B)
 })
 pata(false,true);pata(true,true)
 g(0,-94-rise,0,1,()=>{
 d('M-8 -30 Q28 12 108 -4 L102 12 Q24 32 -8 -13Z',N,2)
 g(74,11,.37*k,1,()=>d('M0 0Q-14 42 -28 24 Q-34 13 0 0Q30 6 24 24Q12 33 0 0',N,2))
 g(63+6*h,-76+8*k+.13*jump,.08+.068*k,1,()=>{
 function ear(x,y,r){g(x,y,r,.84,()=>d('M8 15 C-22 -60 -63 0 -122 -37 C-162 -60 -158 27 -94 23 C-42 19 -35 -23 8 15',B,3))}
 ear(57,-55,.47+.37*sin(phase-.5))
 d('M-103 -4 C-92 -111 71 -115 96 -27 C146 48 65 96 -12 76 Q-105 67 -103 -4',F,3)
 d('M-101 4 Q-98 -74 -31 -82 C24 -55 4 39 -101 4',B)
 ear(-67,-45,-.08+.44*sin(phase-1))
 o(-42,9,16,8,'#f3966b')
 for(let x of [-21,34]){o(x,-22,6,9,I);l('M'+(x-11)+' -41l20 10',I,4)}
 const mouth=new Path2D('M-24 19Q12 46 58 31 C43 89 -19 76 -24 19')
 c.save();c.fillStyle=I;c.fill(mouth);c.clip(mouth)
 o(8,58+4*k,17,12,T);o(-6,30,6,10,W);o(10,32,6,10,W);c.restore()
 d('M-24 19 Q-3 49 34 30 Q78 48 87 9',F,3)
 d('M23 3C18 -14 82 -14 76 4Q53 35 23 3',I)
 o(51,-6,10,2.5,W)
 for(let x of [9,16,22])o(x,18+4*sin(x),1.65,1.65,I)
 })
 })
}
