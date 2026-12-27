// 163 리모컨 닦는 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const sofa=()=>`<rect x="-40" y="560" width="1160" height="360" rx="60" fill="#C9D7C4" ${S}/><rect x="-40" y="760" width="1160" height="160" fill="#B5C6AF" ${S}/>`;
const scene=()=>room()+sofa();
const SCENES=[
 // 0 훅: 물티슈가 리모컨을 문지르자 물이 뚝뚝 버튼 틈으로, 지지직 불꽃
 t=>{const w=Math.sin(t*14),sp=P(t,.08,.5);
   return scene()+G(shake(remote({x:540,y:640,s:1.05,r:-8,mood:t<.1?'worry':'shock',t}),t,14*(1-P(t,.3,1.2))),0,0)
     +wetWipe(560+80*w,560,-10+8*w,.9)+drops(t,560,640,560,900,7)+sparks(600,760,sp,t)+tagB('물이 줄줄!',830,450,340,P(t,.06,.25));},
 // 1 물기가 버튼 틈으로: 확대된 버튼 틈으로 물방울이 쏙쏙, 리모컨 걱정 얼굴
 t=>{let d='';[0,1,2,3].forEach(i=>{const k=(t*1.1+i/4)%1;d+=`<path d="M0 -26 Q20 4 0 24 Q-20 4 0 -26 Z" fill="#4FA3D1" stroke="${INK}" stroke-width="5" transform="translate(${400+i*90} ${360+k*300}) scale(${1-k*.6})"/>`;});
   return scene()+remote({x:540,y:690,s:1.15,mood:'worry',t})+d+sparks(540,820,P(t,1.0,.5),t)+tagB('고장 위험',540,300,350,P(t,.9,.3));},
 // 2 1번 배터리부터 빼기: 건전지 2개가 톡톡 튀어나옴
 t=>{const a=out(P(t,.3,.6)),b=out(P(t,.55,.6));
   return scene()+remote({x:420,y:660,s:.95,r:-6,mood:a<1?'worry':'ok',t})+battery(lerp(440,780,a),lerp(860,560,a)-120*Math.sin(Math.PI*a),20*a,.9)
     +battery(lerp(400,900,b),lerp(860,700,b)-100*Math.sin(Math.PI*b),-14*b,.9)+okCheck(860,360,P(t,1.2,.3),.7);},
 // 3 2번 물 바로 뿌리지 않기: 분무기 칙칙 → 큰 X
 t=>{let m='';for(let i=0;i<10;i++){const k=(t*2+i/10)%1;m+=`<circle cx="${700-k*260}" cy="${430+(i%5-2)*24*k}" r="${10+6*(i%3)}" fill="#9ED3EC" opacity="${1-k}"/>`;}
   return scene()+remote({x:360,y:660,s:.95,mood:'shock',t})+sprayBottle(820,560,-20,.85)+m+bigX(400,620,P(t,.6,.35));},
 // 4 천에 묻혀 꼭 짜서: 천을 비틀어 물이 떨어진 뒤 리모컨을 닦으면 반짝
 t=>{const tw=P(t,.1,.6),wp=P(t,.8,1.0),sx=Math.sin(t*12);
   return scene()+remote({x:540,y:680,s:1,mood:wp>.5?'ok':'worry',t,dirt:1-wp})
     +(wp<=0?cloth(830,420,8*Math.sin(t*20)*tw,1-.25*tw)+drops(t,830,470,830,640,4):cloth(540+60*sx,600,10*sx,.7))
     +(wp>=1?sparkle(400,420,back(P(t,1.8,.3)))+sparkle(700,520,back(P(t,1.9,.3))):'')+tagB('꼭 짜기',830,300,300,P(t,.1,.25),MUS,INK);},
 // 5 3번 이쑤시개 X → 면봉: 이쑤시개에 X, 면봉이 버튼 사이를 살살
 t=>{const sw=P(t,.9,.2),sx=Math.sin(t*10);
   return scene()+remote({x:520,y:680,s:1.05,mood:sw>0?'ok':'worry',t,dirt:1-P(t,1.0,.9)})
     +(sw<=0?toothpick(820,520,30,.9)+G(bigX(0,0,P(t,.25,.3)),820,520,0,.7):swab(560+50*sx,620,60+8*sx,.7)+toothpick(880,560,30,.45)+bigX(880,560,1));},
 // 6 4번 에탄올은 불 근처 X: 에탄올 병 옆 촛불 → X, 병 걱정 얼굴
 t=>scene()+bottle(['에탄올'],'#CFE3EE',360,640,-4,.95)+G(face(0,0,'shock',t),360,560,0,.45)+candle(800,760,t,1)+bigX(800,620,P(t,.4,.35))+tagB('불 멀리',360,300,300,P(t,.7,.3),RED),
 // 7 다 마른 뒤 배터리: 시계 바늘 돌고 → 건전지 쏙 들어감 → 체크
 t=>{const dry=P(t,.1,.8),ins=out(P(t,.9,.5));
   return scene()+remote({x:420,y:660,s:.95,mood:ins>=1?'ok':'worry',t})+drops(t,420,560,420,760,dry<1?4:0)
     +battery(lerp(860,440,ins),lerp(560,860,ins),lerp(20,0,ins),.8*(1-.3*ins))+(dry<1?tagB('말리는 중',820,330,360,1,BLUE,INK):okCheck(820,330,P(t,1.4,.3),.7));},
 // 8 CTA: 깨끗한 리모컨이 웃고, 말풍선 '리모컨'
 t=>{const p=back(P(t,.35,.35));
   return scene()+remote({x:300,y:700,s:.85,r:6*Math.sin(t*4),mood:'ok',t})+sparkle(170,420,.9+.3*Math.sin(t*6))+sparkle(560,900,.8+.3*Math.sin(t*6+2))
     +G(`<path d="M-260 -90 H260 Q290 -90 290 -60 V50 Q290 80 260 80 H40 L-20 140 L-30 80 H-260 Q-290 80 -290 50 V-60 Q-290 -90 -260 -90 Z" fill="${WHITE}" ${S}/>`+txt('리모컨',0,34,110,RED),680,420,2*Math.sin(t*5),p+.001);},
];
