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
