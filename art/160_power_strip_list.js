// 160 난방기구 전기 안전 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const heaterCord=(x0,y0,x1,y1)=>`<path d="M${x0} ${y0} Q${x0} ${y1+60} ${(x0+x1)/2} ${y1+40} T${x1} ${y1}" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`;
const gauge=(x,y,p)=>{const a=Math.PI*(1-p);return G(`<path d="M-200 0 A200 200 0 0 1 200 0 Z" fill="${WHITE}" ${S}/><path d="M-200 0 A200 200 0 0 1 0 -200" fill="none" stroke="#5E9E4A" stroke-width="30"/><path d="M0 -200 A200 200 0 0 1 141 -141" fill="none" stroke="${MUS}" stroke-width="30"/><path d="M141 -141 A200 200 0 0 1 200 0" fill="none" stroke="${RED}" stroke-width="30"/><path d="M0 0 L${170*Math.cos(a)} ${-170*Math.sin(a)}" ${S} stroke-width="16"/><circle r="22" fill="${INK}"/>`,x,y);};
const SCENES=[
 // 0 훅: 히터를 꽂은 멀티탭이 펑! 연기·불꽃
 t=>{const h=out(P(t,.05,.35)),sp=P(t,.12,.5);
   return G(shake(room()+outlet(920,520,.8)+heaterCord(260,770,360,860)+heater({x:260,y:500,s:.85,on:1,mood:t<.15?'ok':'worry',t})
     +powerStrip({x:620,y:850,s:1.25,hot:h,mood:t<.12?'worry':'shock',t})+smoke(600,760,h*1.4,t)+sparks(600,840,sp,t),t,18*(1-P(t,.1,.7))),0,0)+burst(600,840,P(t,.08,.4))
     +tagB('펑!',860,360,240,P(t,.1,.25));},
 // 1 용량 넘기 쉬워요: 게이지 바늘이 빨간 칸으로
 t=>{const p=out(P(t,.1,1.4))*.95;
   return room()+gauge(540,560,p)+powerStrip({x:540,y:840,s:1.1,hot:P(t,.6,1.2),mood:p>.6?'shock':'worry',t})
     +tagB('용량 주의!',540,330,440,P(t,1.2,.3));},
 // 2 1번 벽 콘센트에 하나만: 플러그가 멀티탭에서 벽으로 이동
 t=>{const m=out(P(t,.15,.9)),inn=P(t,1.05,.2);
   const px=lerp(330,780,m),py=lerp(820,640,m)-120*Math.sin(Math.PI*m);
   return room()+powerStrip({x:300,y:900,s:.6,mood:'ok',t,cord:false})+outlet(780,640,1.1,inn>0?'ok':undefined,t)
     +(inn<1?G(plug(0,0,0,.8,0,200),px,py,0,1-.3*inn):heaterCord(780,780,330,860))+heater({x:330,y:620,s:.65,on:inn,mood:'ok',t})
     +(inn>0?sparkle(930,460,back(P(t,1.2,.3)))+okCheck(780,370,P(t,1.3,.3),.8):'');},
 // 3 소방청도 이렇게 안내: 안내문 판 + 체크
 t=>{let rows='';[0,1,2].forEach(i=>{const k=P(t,.2+i*.35,.3);rows+=`<rect x="-180" y="${-120+i*110}" width="260" height="26" rx="13" fill="#CFC7B8"/>`+(k>0?G(`<path d="M-30 0 L-8 22 L34 -22" fill="none" stroke="#5E9E4A" stroke-width="18" stroke-linecap="round"/>`,140,-107+i*110,0,back(k)+.001):'');});
   return room()+G(`<rect x="-250" y="-260" width="500" height="560" rx="30" fill="${WHITE}" ${S}/><rect x="-90" y="-300" width="180" height="70" rx="20" fill="${MUS}" ${S}/>`+txt('안전 안내',0,-170,64)+rows,420,640,-3)
     +outlet(850,720,.8,'ok',t);},
 // 4 2번 멀티탭에 멀티탭 잇지 않기: 줄줄이 이어진 멀티탭 + X
 t=>{const k=out(P(t,0,.25));
   return room()+powerStrip({x:lerp(-300,330,k),y:620,s:.7,mood:'worry',t})+powerStrip({x:lerp(1400,690,k),y:860,s:.7,r:-4,mood:'worry',t:t+1})
     +`<path d="M${lerp(-120,510,k)} 620 Q600 640 ${lerp(1200,520,k)} 820" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" opacity="${k}"/>`+bigX(540,720,P(t,.5,.35));},
 // 5 뜨거우면 바로 뽑기: 장갑 손이 플러그를 뽑으면 식음
 t=>{const u=out(P(t,.4,.6)),hot=1-P(t,.9,1.2);
   return room()+powerStrip({x:540,y:860,s:1.15,hot,mood:hot>.5?'shock':'ok',t})
     +G(plug(0,0,180,1,0,0),540-69,lerp(760,520,u))+glove(540-69,lerp(560,320,u),0,.6,'#F4C430')+sparkle(820,560,hot<.2?back(P(t,1.6,.3)):0);},
 // 6 3번 플러그 먼지 닦기: 먼지 → 마른 천 → 반짝
 t=>{const w=P(t,.4,1.2),sx=Math.sin(t*10);
   return room('#E9DCC4')+plug(540,720,0,2.0,1-w,0)+sparks(540,520,t<.4?P(t,0,.4):0,t)
     +(t>.35&&w<1?cloth(540+120*sx,540,10*sx,.9):'')+(w>=1?sparkle(400,450,back(P(t,1.6,.3)))+sparkle(700,430,back(P(t,1.75,.3))):'')
     +tagB('뽑고 닦기',540,300,400,P(t,.1,.3),MUS,INK);},
 // 7 4번 외출·잘 땐 뽑기: 밤, 플러그 빠진 히터가 잠
 t=>{const k=out(P(t,.1,.6));
   return room('#3B4A6B','#6E5A48')+`<circle cx="860" cy="400" r="80" fill="#FFE9A8" ${S}/><circle cx="895" cy="380" r="70" fill="#3B4A6B"/>`
     +outlet(830,680,.8,'ok',t)+heater({x:330,y:620,s:.7,on:1-k,mood:'ok',t:0.3})+G(plug(0,0,0,.7,0,140),lerp(830,600,k),lerp(680,850,k),lerp(0,80,k))
     +(k>.9?txt('Z',480,400,70,WHITE)+txt('z',540,350,50,WHITE):'');},
 // 8 CTA: 소화기와 콘센트가 웃고, 말풍선 '소화기'
 t=>{const p=back(P(t,.35,.35));
   return room()+extinguisher(330,700,4*Math.sin(t*4),.85,'ok',t)+outlet(800,700,.9,'ok',t+1)+sparkle(170,480,.9+.3*Math.sin(t*6))+sparkle(940,500,.9+.3*Math.sin(t*6+2))
     +G(`<path d="M-240 -90 H240 Q270 -90 270 -60 V50 Q270 80 240 80 H40 L-20 140 L-30 80 H-240 Q-270 80 -270 50 V-60 Q-270 -90 -240 -90 Z" fill="${WHITE}" ${S}/>`+txt('소화기',0,34,110,RED),560,380,2*Math.sin(t*5),p+.001);},
];
