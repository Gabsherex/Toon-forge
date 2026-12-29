const c=cv.getContext('2d'),[bg,sh,skin,rose,red,rust,K,blue,N]=p.colors,F='#ffe2bb',B='#ba502e',I='#633735',T='#f48880',W='#fffaf0',sin=Math.sin,cos=Math.cos,pi=Math.PI
function g(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function o(x,y,w,h,col,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,7);c.fillStyle=col;c.fill()}
function d(str,col,w=0,k=I){let a=new Path2D(str);if(col){c.fillStyle=col;c.fill(a)}if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(a)}}
function l(s,k,w){d(s,null,w,k)}
function clamp(t){return Math.min(1,Math.max(0,t))}
function ease(t){t=clamp(t);return t*t*(3-2*t)}
function boy(i,mode){
g(0,0,0,.5,()=>p.frames[i].forEach((layer,k)=>{
c.beginPath()
for(let v of layer){
if(mode==2&&(Math.min(...v.filter((_,j)=>j%2))>610||Math.max(...v.filter((_,j)=>j%2))>698||k===0||k===6||k===8))continue
let x=v.at(-2),y=v.at(-1)
c.moveTo((x+v[0])/2+.5,(y+v[1])/2+.5)
for(let j=0;j<v.length;j+=2)c.quadraticCurveTo(v[j]+.5,v[j+1]+.5,(v[j]+v[(j+2)%v.length])/2+.5,(v[j+1]+v[(j+3)%v.length])/2+.5)
c.closePath()}
c.lineWidth=1.35;c.fillStyle=c.strokeStyle=p.colors[k+1];c.fill('evenodd');c.stroke()}))
if(mode===2)d("M109 244 C124 302 218 355 307 338 L310 319 L185 302 L133 238Z",skin)
if(mode){let j=i%8
g([0,2,4,5,6,5,4,2][j],[0,5,15,23,26,23,14,5][j],0,1,()=>{
o(239,275,38,20,skin,.55);o(283,226,25,11,skin)
if(mode===1){
for(let x of [267,297]){o(x,225,14,18,W);o(x-7,225,5,8,K);o(x-8,222,1.6,2,W)}
l('M247 204Q257 192 268 197 M284 193Q296 190 306 201',K,3)
o(236,273,18,23,K,.32);o(232,285,11,7,T,.32)
d('M201 203 Q174 218 186 224 Q198 229 201 203','#67bcd8')
}else{
l('M249 222 Q260 201 271 222 M288 223 Q298 206 307 224',K,4)
sorriso(tempo)

}
})}}
function pup(t,run,a,b){
let fase=18*t,h=sin(fase),z=sin(t*12),k=cos(fase)
g(-95,5,.55*sin(29*t),1,()=>{d('M6 13Q-67 4 -72 -71 Q-60 -51 -49 -60 Q-44 -15 9 -9',B,3);d('M-70 -66 Q-62 -50 -50 -57 L-43 -36 L-54 -42 L-59 -31Z',F)})
function paw(x,y,r,len,col){g(x,y,r,1,()=>{
d('M-19 -7 Q-22 22 -13 '+len+' Q-2 '+(len+12)+' 19 '+(len+4)+' Q33 '+(len-8)+' 12 '+(len-14)+' L18 0',col,2.6)
l('M10 '+(len+5)+'q0 -8 -6 -8 M18 '+(len+2)+'q0 -7 -5 -7',I,1.8)})}
if(!run)support(-65,18,270,123,"#ebbc91");else paw(-68,20,run?sin(fase+.73)*1.2:.28+.18*b,59,'#eebd97');paw(47,8,run?-sin(fase+.69)*1.19:-.21-.17*a,88,'#eebd97')
d('M-104 1 C-90 -61 -44 -36 0 -42 Q48 -50 74 -77 Q123 -47 87 20 C51 82 -122 61 -104 1',F,3)
d('M-81 -29 Q-57 -40 -8 -39 Q-9 -2 -33 -4 Q-47 -16 -62 -12 Q-80 -10 -81 -29',B)
if(!run)support(-79,7,307,140,F);else paw(-80,13,run?1.22*h+.13:.59-.18*b,run?76+12*k:88+7*b,F);paw(38,17,run?-1.24*h-.17:-.54-.19*a,run?87-16*k:100+9*b,F)
d('M29 -53 Q41 -10 110 -11 L111 -27 Q56 -32 41 -64Z',N,2)
g(111,-18,.2*z,1,()=>{d('M0 0 Q39 6 24 25 Q11 28 0 0 Q-25 39 -26 18 Q-23 3 0 0',N,2)})
g(run?94+9*h:122+23*a-3*b,run?-94+12*k:-120+3*a+5*z,run?.18*k:.44+.04*a+.08*z,1,()=>{
function ear(x,y,r){g(x,y,r,.84,()=>d('M8 15 C-22 -60 -63 0 -122 -37 C-162 -60 -158 27 -94 23 C-42 19 -35 -23 8 15',B,3))}
ear(37,-66,run?.45+.41*sin(fase-.8):.05+.18*sin(13*t-1))
d('M-99 1 C-94 -93 21 -120 68 -44 Q87 -15 113 -7 C165 36 98 86 29 83 Q-99 91 -99 1',F,3)
d('M-97 6Q-98 -70 -17 -81 C35 -37 5 41 -97 6',B)
ear(-61,-48,run?.07+.56*sin(fase-1):-.63+.36*sin(13*t-1.3)-.14*b)
o(-28,3,17,8,'#f3966b')
for(let x of [-11,45]){
if(!run&&a>.48)l('M'+(x-9)+' -13q9 -14 18 0',I,3)
else o(x,-16,6,10,I)
if(run)l('M'+(x-12)+' -37l20 10',I,4)}
d('M-1 16 Q30 42 74 30 C57 81 0 77 -1 16',I)
d('M11 27Q15 42 24 32 L33 35Q40 47 48 35',W)
if(!run)lick(a)
else o(28,53,13,7,T,.38)
d('M-3 14Q77 57 88 9',F,3)
d('M69 -16 C66 -38 139 -30 123 -5 Q98 27 69 -16',I)
o(99,-19,12,3,W)
for(let x of [56,64,70])o(x,11+6*sin(x),1.7,1.7,I)
})}
/*MODELO*/function cloud(t){
let s=ease(t/.26)*(1-ease((t-1.93)/.42))
g(491+42*sin(t*13),326+16*sin(t*18),0,s,()=>{
o(0,201,274,26,sh)
for(let layer of [0,1])for(let i=0;i<14;i++){
let r=i*pi/7+t*2,w=86+16*sin(19*t+i*4)-layer*3
o(185*cos(r),118*sin(r),w,w*.93,layer?W:'#dfdaca')}
o(0,0,210,132,W)
for(let i=0;i<10;i++){
let q=(t*2.1+i*.37)%1
g((i%2?1:-1)*(180+q*172),110*sin(i*17)-70*q,0,1-q,()=>{o(0,0,26,23,'#dfdaca');o(0,0,23,20,W)})
}
g(0,0,-t*8,1,()=>{l('M-54 -18 Q-95 29 -20 43 Q63 58 57 -1 Q51 -37 2 -22','#e6e3d6',5)})

for(let i=0;i<6;i++)g(0,0,i*pi/3+4*t,1,()=>{
g(165+44*sin(21*t+i),0,.3,1,()=>{
if(i%3===0){l('M-35 0H32',N,14);o(40,0,15,12,skin);l('M43 -15v10 M52 -10v8',I,2)}
if(i%3===1){l('M-30 0H32',blue,15);d('M17 -17H49Q78 56 49 43L17 14Z',N)}
if(i%3===2){l('M-17 0Q25 -22 57 3',F,32);l('M45 -14v9M53 -10v8',K,2)}
})
g(105,0,.3*sin(17*t),1,()=>l('M0 -42 Q34 -2 0 32','#d9d7c8',5))
g(258+16*sin(16*t+i),0,7*t,.9,()=>d('M0 -28L7 -8L28 -5L12 7L17 27L0 16L-19 27L-12 6L-26 -6L-7 -8Z','#ffca49',2,rust))
})
})
}
let tempo=0;function draw(f){tempo=f/config.fps;
let t=f/config.fps;c.lineCap=c.lineJoin='round';c.fillStyle=bg;c.fillRect(0,0,config.width,config.height)
if(t<6.55){c.save();c.globalAlpha=1-ease((t-6.33)/.20);
let scare=t>=2.48,v=ease((t-3.02)/1.5),{menino:m,cao:q}=plano.atores(t),j=(f+Math.floor(Math.max(0,t-3.1)*15))%48
if(scare)for(let i=0;i<8;i++)g(940-(t*1030+i*398)%1090,55+i*62,Math.atan(plano.inclinacao),v,()=>l('M0 0h84',i%3?sh:'#e9c6ab',3))
g(m.x,m.y,0,m.s,()=>{c.translate(-205,-463-48*sin(pi*clamp((t-2.48)/.54)));boy(j,scare?1:0)
if(scare&&t<3.25)g(73,170,-.35,1,()=>{l('M0 0V-49M-30 6L-45 -32M29 3L43 -37',red,8)})})
if(t>3.13){
let u=t-3.13,jump=108*sin(pi*clamp((t-5.85)/.73))
g(q.x,q.y,Math.atan(plano.inclinacao),q.s,()=>o(0,0,93+9*cos(36*u)-jump*.16,15,sh))
for(let i=jump>10?4:0;i>=0;i--){
 let pt=plano.solo(q.x-i*24)
 g(pt.x,pt.y,0,.81*pt.s,()=>{c.globalAlpha*=i?.09:1;galope(u,jump)})
}
if(jump>10)for(let i=0;i<8;i++)g(q.x-100+sin(24*t+i)*45,q.y-218-jump+i*19,Math.atan(plano.inclinacao),1,()=>l('M-144 0H12',i%3?F:B,7))
}}
if(t<6.55)c.restore();if(t>=8.25)g(480-12*ease((t-8.5)/3),320,0,.94+.06*ease((t-8.25)/.4)+.05*ease((t-8.65)/3),()=>{c.translate(-480,-320);end(t-8.25)})
if(t>=6.31&&t<8.66){cloud(t-6.31);let h=t-6.51;if(h>=0){o(792+365*h,515-224*sin(pi*clamp(h/.8)),54,64,N);o(792+365*h,515-224*sin(pi*clamp(h/.8)),49,59,bg)}}
}
