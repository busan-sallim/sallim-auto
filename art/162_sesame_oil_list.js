// 162 양념 보관 4가지: 들기름 냉장·참기름 서늘한 실온·고춧가루 냉동·불 옆 피하기 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const scene=()=>kitchen()+stove();
const DEUL='#C98A2B', CHAM='#7A3E17';
const deul=(x,y,s,o={})=>oilBottle('들기름',DEUL,x,y,s,o);
const cham=(x,y,s,o={})=>oilBottle('참기름',CHAM,x,y,s,o);
// 빨간 고춧가루가 든 지퍼백
const chili=(x,y,s)=>zipbag(x,y,0,s,`<path d="M-220 0 Q0 -40 220 0 V180 H-220 Z" fill="${RED}" opacity=".9"/>`+[[-150,60],[-40,100],[90,50],[160,120]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="10" fill="#8E2A16"/>`).join(''));
const SCENES=[
 // 0 훅: 불 켠 가스레인지 옆 들기름이 깜짝 → 초록 냄새 줄이 피어오름
 t=>{const st=P(t,.1,.5);
   return scene()+flame(.8,t)+shake(deul(830,700,.7,{mood:st>0?'shock':'worry',t}),t,7*st*(1-P(t,.8,.8)))
     +stink(3,t,830,520,120,240*st)+burst(830,650,P(t,.15,.4))+tagB('냄새 변함!',330,520,380,P(t,.3,.25));},
 // 1 들기름은 빨리 산패: 실온 조리대에서 시계가 빨리 돌고 냄새 줄이 커짐
 t=>{const p=P(t,0,1.4);
   return scene()+clock(280,560,p,.6)+deul(700,700,.8,{mood:p>.5?'shock':'worry',t})+stink(3,t,700,500,140,140+160*p)
     +tagB('빨리 산패',700,450,340,P(t,.4,.3));},
 // 2 1번 들기름은 뚜껑 닫아 냉장: 병이 냉장고 안으로 쏙 → 문 닫힘 → 체크
 t=>{const fly=out(P(t,.05,.6)),cl=P(t,1.0,.4);
   return kitchen()+freezer(620,650,1-cl,fly>=1?deul(0,-90,.6,{mood:'ok',t}):'')
     +(fly<1?deul(lerp(150,620,fly),lerp(700,560,fly),.6,{mood:'worry',t}):'')
     +snow(420,430,P(t,.3,.3))+tagB('냉장 보관',220,420,340,P(t,.4,.3),MUS,INK)+okCheck(880,880,P(t,1.4,.3),.55);},
 // 3 냉장해도 빨리 쓰기: 냉장고 속 들기름 + 시계
 t=>{const p=P(t,.1,1.4);
   return kitchen()+freezer(470,650,1,deul(0,-90,.6,{mood:'ok',t}))+clock(880,500,p,.5)+tagB('빨리 쓰기',880,820,320,P(t,.4,.3),MUS,INK);},
 // 4 2번 참기름은 서늘한 실온: 어두운 수납장 안 참기름이 웃음
 t=>{const op=out(P(t,.05,.5));
   return kitchen()+cupboard(470,640,op,cham(0,-50,.62,{mood:'ok',t}))+tagB('서늘한 실온',840,880,390,P(t,.5,.3),MUS,INK)+okCheck(880,420,P(t,.9,.3),.55);},
 // 5 냉장하면 뿌옇게 굳음: 냉장고 속 참기름이 뿌옇게 변하며 울상
 t=>{const c=P(t,.1,1.0);
   return kitchen()+freezer(470,650,1,cham(0,-90,.6,{mood:c>.4?'worry':'ok',t,cloud:c}))+snow(880,420,1)+snow(940,560,.8)
     +tagB('뿌옇게 굳어요',820,820,440,P(t,.5,.3));},
 // 6 3번 고춧가루는 나눠 냉동: 큰 봉지가 작은 봉지 2개로 나뉘어 냉동실로
 t=>{const sp=out(P(t,.1,.6));
   return kitchen()+freezer(540,650,1,'')+(sp<.5?chili(540,560,.9):chili(lerp(540,400,sp),lerp(560,480,sp),.5)+chili(lerp(540,680,sp),lerp(560,480,sp),.5))
     +(sp>=1?snow(400,720,back(P(t,.8,.3)))+snow(680,720,back(P(t,.9,.3))):'')+tagB('나눠서 냉동',540,860,400,P(t,.6,.3),MUS,INK);},
 // 7 4번 불 옆은 피하기: 불 옆에서 덥던 들기름이 왼쪽으로 피신 → 체크
 t=>{const mv=out(P(t,.5,.6)),x=lerp(830,170,mv);
   return scene()+flame(.8,t)+steam(3,t,830,600,120,200*(1-mv))+deul(x,700,.7,{mood:mv<1?'shock':'ok',t})
     +tagB('불 옆 피하기',540,440,420,P(t,.2,.3))+okCheck(170,400,P(t,1.2,.3),.5);},
 // 8 CTA: 들기름·참기름이 웃고 말풍선 '기름'
 t=>{const p=back(P(t,.35,.35));
   return kitchen()+deul(300,720,.7,{mood:'ok',t})+cham(780,720,.7,{mood:'ok',t})+sparkle(540,780,.8+.3*Math.sin(t*6))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('기름',0,34,120,RED),540,420,2*Math.sin(t*5),p+.001);},
];
