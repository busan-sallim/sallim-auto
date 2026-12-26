// 159 건조기 먼지 필터 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const bin=(x,y,s=1)=>G(`<path d="M-90 -80 L-70 90 H70 L90 -80 Z" fill="#8FB8A8" ${S}/><rect x="-105" y="-100" width="210" height="34" rx="12" fill="#7AA493" ${S}/>`,x,y,0,s);
const brush=(x,y,r=0,s=1)=>{let b='';for(let i=0;i<9;i++)b+=`<path d="M${-64+i*16} 30 L${-68+i*17} 90" stroke="#5B4636" stroke-width="9" stroke-linecap="round"/>`;return G(`<rect x="-26" y="-190" width="52" height="190" rx="22" fill="${MUS}" ${S}/><rect x="-80" y="-6" width="160" height="46" rx="14" fill="#8C5A3C" ${S}/>`+b,x,y,r,s);};
const airArrow=(x,y,p,blocked)=>G(arrow(0,0,0,.8,blocked?'#A39C92':'#9ED3EC'),x+60*p,y,0,1);
const SCENES=[
 // 0 훅: 필터 자리에서 먼지가 펑 부풀고 건조기가 덜덜, 연기
 t=>{const f=out(P(t,.02,.35)),h=P(t,.3,.8);
   return room()+G(shake(dryer({x:540,y:640,s:1.05,mood:t<.12?'worry':'shock',t,fluff:.3+f*.9,hot:h*.6}),t,20*(1-P(t,.2,1.2))),0,0)
     +smoke(400,330,h,t)+burst(400,360,P(t,.05,.4))+tagB('먼지 꽉!',800,330,330,P(t,.08,.25));},
 // 1 바람이 막혀 과열: 하늘색 바람 화살표가 먼지에 막혀 회색, 유리 빨개짐
 t=>{const k=P(t,.1,1.2);let a='';[0,1,2].forEach(i=>{const p=((t*.9+i/3)%1);a+=airArrow(120+p*220,520+i*110,0,p>.55);});
   return room()+dryer({x:700,y:650,s:.9,mood:k>.5?'shock':'worry',t,fluff:1,hot:k})+fluffBlob(380,630,1.2)+a
     +tagB('뜨거워요',700,320,340,P(t,1.0,.3));},
 // 2 1번 쓸 때마다 비우기: 필터의 먼지가 통으로 쏙
 t=>{const m=out(P(t,.3,.8)),cl=P(t,1.1,.2);
   return room()+lintFilter(380,620,-6,1.15,cl>0?0:1)+(cl>0?'':'')+(m<1||cl<=0?fluffBlob(lerp(380,780,m),lerp(610,700,m)-160*Math.sin(Math.PI*m),lerp(1.1,.7,m)):'')
     +bin(780,800,1.1)+(cl>0?sparkle(300,460,back(P(t,1.2,.3)))+okCheck(560,380,P(t,1.3,.3),.7):'');},
 // 3 설명서에도: 설명서 책 + 체크
 t=>{let rows='';[0,1,2].forEach(i=>{const k=P(t,.2+i*.3,.3);rows+=`<rect x="-170" y="${-90+i*100}" width="240" height="24" rx="12" fill="#CFC7B8"/>`+(k>0?G(`<path d="M-30 0 L-8 22 L34 -22" fill="none" stroke="#5E9E4A" stroke-width="18" stroke-linecap="round"/>`,130,-78+i*100,0,back(k)+.001):'');});
   return room()+G(`<rect x="-250" y="-260" width="500" height="560" rx="24" fill="${WHITE}" ${S}/><path d="M-250 -260 V300" stroke="${MUS}" stroke-width="40"/>`+txt('설명서',20,-150,72)+rows,420,640,-4)
     +dryer({x:870,y:760,s:.45,mood:'ok',t})+sparkle(870,500,.6+.2*Math.sin(t*6));},
 // 4 2번 씻으면 완전히 말리기: 물방울 필터 → 해 → 마름 → 체크
 t=>{const d=P(t,.5,1.0);
   return room('#DCEAF0')+`<circle cx="840" cy="420" r="${90+6*Math.sin(t*5)}" fill="#FFD25E" ${S}/>`+lintFilter(460,640,0,1.15,0,1-d)
     +(d>=1?okCheck(720,700,P(t,1.55,.3),.8):'')+tagB(d<1?'젖은 채 X':'바짝 말리기',460,310,d<1?340:400,P(t,.05,.25),d<1?RED:'#5E9E4A');},
 // 5 3번 필터 자리 마른 솔로: 빈 자리 먼지를 솔이 쓸어 냄
 t=>{const w=P(t,.3,1.3),sx=Math.sin(t*9);
   return room()+dryer({x:540,y:700,s:1.05,mood:w<1?'worry':'ok',t,slot:'empty'})+fluffBlob(420,412,.5*(1-w))+fluffBlob(500,400,.35*(1-w))
     +(w<1?brush(460+70*sx,330,15*sx,.9):sparkle(400,380,back(P(t,1.7,.3)))+sparkle(650,360,back(P(t,1.85,.3))));},
 // 6 4번 필터 없이 금지: 빈 자리 건조기 + 큰 X
 t=>room()+dryer({x:540,y:680,s:1,mood:'shock',t,slot:'empty'})+lintFilter(900,420,18,.55)+bigX(540,640,P(t,.35,.35)),
 // 7 탄 냄새 → 멈추기: 연기, 손가락이 빨간 버튼 누르면 연기 사라짐
 t=>{const pr=P(t,.6,.25),sm=1-P(t,.9,.8);const fx=540+200,fy=650-250;
   return room()+dryer({x:540,y:650,s:1,mood:pr<1?'shock':'ok',t,hot:.5*sm})+smoke(540,350,sm,t)
     +G(`<rect x="-34" y="-500" width="68" height="500" rx="34" fill="#F5D3B8" ${S}/><path d="M-16 -40 Q0 -30 16 -40" fill="none" stroke="${INK}" stroke-width="6"/>`,fx,lerp(fy-150,fy-14,out(pr)))+(pr>=1?`<circle cx="${fx}" cy="${fy}" r="${40+60*P(t,.85,.4)}" fill="none" stroke="${MUS}" stroke-width="10" opacity="${1-P(t,.85,.4)}"/>`:'')
     +tagB('바로 멈춤',540,300,360,P(t,.95,.3),MUS,INK);},
 // 8 CTA: 깨끗한 필터와 웃는 건조기, 말풍선 '필터'
 t=>{const p=back(P(t,.35,.35));
   return room()+dryer({x:380,y:720,s:.75,mood:'ok',t})+lintFilter(820,760,6*Math.sin(t*4),.7)+sparkle(170,480,.9+.3*Math.sin(t*6))+sparkle(950,560,.9+.3*Math.sin(t*6+2))
     +G(`<path d="M-240 -90 H240 Q270 -90 270 -60 V50 Q270 80 240 80 H40 L-20 140 L-30 80 H-240 Q-270 80 -270 50 V-60 Q-270 -90 -240 -90 Z" fill="${WHITE}" ${S}/>`+txt('필터',0,34,110,RED),560,370,2*Math.sin(t*5),p+.001);},
];
