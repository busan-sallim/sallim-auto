// 161 옷장 곰팡이 막는 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const bg=(cold=0,wet=0,t=0)=>room('#EADFCB','#B98A5E')+coldWall(cold,wet,t);
// 옷장 안 셔츠 여러 벌 (로컬 좌표)
const rack=(xs,{s=.6,sq=1,mood,t=0,damp=0}={})=>xs.map((x,i)=>shirt(x,-480,s,['#9ED3EC','#F2B8A0','#C8E0A8','#F4D98B','#D6C2E8'][i%5],{mood:i===1?mood:undefined,t,damp,sq})).join('');
const SCENES=[
 // 0 훅: 벽 쪽 옷장 문이 벌컥 → 눅눅한 셔츠가 울상, 곰팡이 점이 퍼짐
 t=>{const op=out(P(t,0,.3)),m=P(t,.15,.6);
   return bg(.6,0,t)+wardrobe({x:400,open:op,mold:m,wet:m,t,inner:rack([-120,0,120],{mood:'shock',t,damp:1})})
     +burst(400,560,P(t,.15,.45))+tagB('눅눅!',820,560,280,P(t,.3,.25));},
 // 1 범인은 차가운 바깥벽: 벽이 파랗게 얼고 눈송이, 옷장이 덜덜
 t=>{const c=P(t,0,.6);
   return bg(c,0,t)+shake(wardrobe({x:400,mood:'worry',t}),t,6*(1-P(t,.2,1.2)))
     +arrow(80,360,90,.55*back(P(t,.3,.3))+.001)+tagB('차가운 벽',860,560,340,P(t,.5,.3),INK);},
 // 2 물방울이 맺히면 곰팡이: 벽에 물방울이 흐르고 옷장 옆면에 곰팡이가 번짐
 t=>{const m=P(t,.2,1.2);
   return bg(1,1,t)+wardrobe({x:400,mood:m>.5?'shock':'worry',t,mold:m,wet:m})+tagB('곰팡이 주의',780,480,420,P(t,.6,.3));},
 // 3 1번 벽에서 조금 띄우기: 옷장이 오른쪽으로 쓱 → 벽과 틈, 양쪽 화살표, 체크
 t=>{const mv=out(P(t,.1,.6)),x=lerp(400,520,mv);
   return bg(1,0,t)+wardrobe({x,mood:mv>=1?'ok':'worry',t})
     +(mv>.4?G(`<path d="M-50 0 H50" ${S}/><path d="M-50 0 l24 -22 M-50 0 l24 22 M50 0 l-24 -22 M50 0 l-24 22" ${S}/>`,x-230-60,640,0,1):'')
     +tagB('벽에서 띄우기',560,380,460,P(t,.5,.3),MUS,INK)+okCheck(900,640,P(t,.9,.3),.6);},
 // 4 2번 옷은 여유 있게: 꽉 낀 셔츠 다섯 벌 → 두 벌이 빠지고 세 벌이 널찍하게, 바람이 통함
 t=>{const p=out(P(t,.3,.6)),xs=[-170,-85,0,85,170];
   const inner=p<1?rack(xs.map((x,i)=>i===1||i===3?x+p*(i===1?-900:900):x*(1-p)+[-130,0,0,0,130][i]*p+(i===2?0:0)),{s:.6,sq:lerp(.6,1,p),mood:'worry',t})
     :rack([-130,0,130],{s:.6,mood:'ok',t})+wind(t,-190,-360,190,3);
   return bg(1,0,t)+wardrobe({x:470,s:.92,open:1,t,inner})+tagB('여유 있게',880,560,300,P(t,.8,.3),MUS,INK);},
 // 5 3번 맑은 날 문 열고 환기: 해 뜬 창문이 열리고 바람이 옷장으로
 t=>{const wo=out(P(t,.05,.5)),od=out(P(t,.3,.5));
   return bg(.3,0,t)+sunWindow(830,520,wo,t)+wardrobe({x:380,s:.92,open:od,mood:'ok',t,inner:rack([-120,0,120],{mood:'ok',t})})
     +(wo>.6?wind(t,700,440,420,4):'')+tagB('맑은 날 환기',830,830,400,P(t,.6,.3),MUS,INK);},
 // 6 덜 마른 옷은 넣지 않기: 물 뚝뚝 셔츠가 옷장으로 가다 → 큰 X
 t=>{const go=out(P(t,0,.6)),x=lerp(900,700,go);
   return bg(.3,0,t)+wardrobe({x:330,s:.92,open:1,t,inner:rack([-110,0,110],{mood:'worry',t})})
     +shirt(x,470,1,'#F2B8A0',{mood:'worry',t,damp:1})+bigX(x,620,P(t,.6,.3))+tagB('덜 마른 옷',760,380,360,P(t,.8,.3));},
 // 7 4번 제습제 물 차면 교체, 고인 물은 피부에 닿지 않게: 물이 차오름 → 새 통이 쏙, 장갑 표시
 t=>{const lv=P(t,0,1),sw=out(P(t,1.1,.5));
   return bg(.3,0,t)+wardrobe({x:300,s:.8,open:1,t,inner:rack([-110,0,110],{t})})
     +dehum(lerp(720,1300,sw),900,1,.15+.8*lv,lv>.8?'worry':undefined,t)+(sw>0?dehum(lerp(-300,720,sw),900,1,0,'ok',t):'')
     +glove(880,500,-15,.42)+tagB('물 차면 교체',700,380,420,P(t,.3,.3),MUS,INK)+okCheck(900,680,P(t,1.7,.3),.5);},
 // 8 CTA: 웃는 옷장 + 말풍선 '제습'
 t=>{const p=back(P(t,.35,.35));
   return bg(0,0,t)+wardrobe({x:400,mood:'ok',t})+sparkle(760,420,.9+.3*Math.sin(t*6))+sparkle(220,330,.7+.3*Math.sin(t*6+2))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('제습',0,34,120,RED),760,640,2*Math.sin(t*5),p+.001);},
];
