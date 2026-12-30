// 156 양파 눈물 줄이는 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const scene=()=>kitchen()+board(540,930);
const chop=(t,sp=9)=>Math.abs(Math.sin(t*sp));
const SCENES=[
 // 0 훅: 칼이 내려오자마자 양파가 눈물 펑펑
 t=>{const c=chop(t);
   return scene()+onion({x:560,y:720,mood:'shock',t,cry:P(t,.05,.3),cut:P(t,0,1.6)})+knife(110,520+110*c,28,1)+burst(560,560,P(t,.1,.5))+tagB('눈물 줄줄',820,360,340,P(t,.25,.25));},
 // 1 칼과 순서만 바꿔도: 칼 + 시계방향 화살표, 양파 눈물 줄어듦
 t=>{const p=P(t,.2,1.2);
   return scene()+onion({x:400,y:720,mood:p>.6?'ok':'worry',t,cry:1-p})+knife(720,560,-30,.9)+G(arrow(0,0,0,.9),760,820,lerp(0,360,out(P(t,.1,1))))+tagB('칼 + 순서',780,380,340,P(t,.3,.3),MUS,INK);},
 // 2 1번 냉장고에 30분: 문이 열리고 양파가 쏙 들어감 + 시계
 t=>{const op=P(t,0,.4)*(1-P(t,1.1,.4)),in_=out(P(t,.3,.7));
   return kitchen()+freezer(400,660,op,onion({x:lerp(440,0,in_),y:lerp(160,0,in_),s:.6,mood:'ok',t}))+clock(870,380,P(t,.3,1.4),.55,'30분')+tagB('냉장고',400,300,300,P(t,.2,.3),BLUE,INK);},
 // 3 차가운 양파는 덜 매워요: 서리 낀 양파가 웃음, 눈물 없음
 t=>{const c=chop(t,7);
   return scene()+onion({x:560,y:720,mood:'ok',t,cold:1,cut:P(t,.2,1.4)})+knife(110,520+110*c,28,1)+okCheck(220,330,P(t,.9,.3),.6)+tagB('차갑게',820,380,280,P(t,.2,.3),BLUE,INK);},
 // 4 2번 무딘 칼은 짓눌러요: 무딘 칼이 눌러도 안 들고 즙이 튐, 큰 X
 t=>{const c=chop(t,6),sq=.08*c;
   return scene()+G(onion({x:0,y:0,mood:'shock',t,cry:1}),560,720+40*sq,0,1)+knife(110,560+50*c,28,1,1)+drops(t,560,600,800,400,6,'#E9C9EE')+bigX(860,380,P(t,.8,.35))+tagB('짓눌림',260,330,280,P(t,.3,.3));},
 // 5 잘 드는 칼로: 날이 반짝, 쓱쓱 잘리고 조각이 늘어남
 t=>{const c=chop(t,9);
   return scene()+onion({x:560,y:720,mood:'ok',t,cut:P(t,.1,1.4)})+knife(110,520+110*c,28,1)+sparkle(420,560,.6+.3*Math.sin(t*8))+tagB('잘 드는 칼',800,360,360,P(t,.2,.3),'#5E9E4A');},
 // 6 3번 뿌리 쪽은 마지막: 뿌리에 빨간 점선 동그라미 + 숫자 '마지막'
 t=>{
   return scene()+onion({x:540,y:690,mood:'worry',t,root:P(t,.1,.4)})+arrow(330,900,25,.8,RED)+tagB('뿌리는 마지막',540,330,460,P(t,.4,.3));},
 // 7 4번 뚜껑 있는 다지기 + 솔로 닦기: 날이 돌고, 뒤에 솔이 칼날 닦음
 t=>{const sw=P(t,1.3,.2),sp=t*900*(1-sw);
   return scene()+(sw<1?chopper(540,720,1,sp,P(t,.2,.8)):chopper(400,720,.85,0,0)+dishBrush(720+60*Math.sin(t*12),640,-30,.9)+tagB('칼날은 솔로',760,360,380,P(t,1.4,.3),BLUE,INK))+(sw<1?tagB('뚜껑 다지기',540,330,400,P(t,.2,.3),MUS,INK):'');},
 // 8 CTA: 웃는 양파 + 말풍선 '다지기'
 t=>{const p=back(P(t,.35,.35));
   return scene()+onion({x:380,y:740,mood:'ok',t})+sparkle(170,560,.9+.3*Math.sin(t*6))+chopper(820,800,.6,t*200,1)
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('다지기',0,34,110,RED),560,380,2*Math.sin(t*5),p+.001);},
];
