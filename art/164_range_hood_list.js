// 164 후드 필터 닦는 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const scene=()=>kitchen()+stove();
// 과탄산 통에서 하얀 가루가 쏟아짐
const powder=(x,y,p,t)=>{if(p<=0)return '';let o='';for(let i=0;i<14;i++){const k=(t*1.6+i/14)%1;o+=`<circle cx="${x+(i%5-2)*18+30*k}" cy="${y+k*260*p}" r="${7+i%3*4}" fill="${WHITE}" stroke="${INK}" stroke-width="3" opacity="${1-k*.6}"/>`;}return o;};
const SCENES=[
 // 0 훅: 과탄산 가루가 쏟아지는 대야에 필터가 풍덩 → 필터가 거뭇하게 변하며 깜짝
 t=>{const dip=out(P(t,0,.3)),dk=P(t,.25,.7);
   return scene()+bottle(['과탄산'],'#FFFFFF',820,430,-38,.7)+powder(700,500,1,t)
     +basin({top:760,water:.8,t,inner:hoodFilter(540,lerp(420,660,dip),0,1,{dark:dk,mood:dk>.15?'shock':'worry',t})})
     +burst(540,720,P(t,.25,.45))+tagB('거뭇거뭇!',300,420,360,P(t,.35,.25));},
 // 1 알루미늄은 색이 변할 수 있음: 필터 확대, 얼룩이 번지고 걱정 얼굴, '알루미늄' 꼬리표
 t=>scene()+shake(hoodFilter(540,640,0,1.35,{dark:.3+.6*P(t,.1,1.2),mood:'worry',t}),t,6*(1-P(t,0,.6)))
     +tagB('알루미늄',540,360,360,P(t,.2,.3),INK)+tagB('변색 주의',540,930,380,P(t,.9,.3)),
 // 2 1번 요리 직후 필터는 뜨거움: 불 끈 직후 후드에서 빨간 열기, 장갑 낀 손이 놀라 물러남
 t=>{const jerk=P(t,.6,.25);
   return scene()+steam(4,t,540,940,200,200)+rangeHood({mood:'shock',t,heat:1})
     +glove(lerp(560,760,out(jerk)),lerp(860,960,out(jerk)),lerp(0,25,jerk),.75,'#F2D7C4')+tagB('앗 뜨거!',820,780,320,P(t,.7,.25));},
 // 3 끄고 식힌 뒤 고무장갑 끼고 빼기: 시계가 돌며 열기가 사라지고 → 노란 장갑이 필터를 쏙 뺌
 t=>{const cool=P(t,.05,.8),pull=out(P(t,.9,.6));
   return scene()+rangeHood({mood:cool<1?'worry':'ok',t,heat:1-cool,filter:pull>.05?'out':'in'})
     +(pull>.05?hoodFilter(540,lerp(635,860,pull),0,lerp(1.4,.9,pull)*.5+.3,{grease:1,t}):'')
     +(pull>.05?glove(lerp(700,760,pull),lerp(780,1000,pull),-10,.7):'')
     +(cool<1?clock(860,800,cool,.55):okCheck(860,800,P(t,.85,.3),.6));},
 // 4 2번 따뜻한 물에 주방세제: 대야에 따뜻한 물 + 세제 쭉 → 거품 몽글
 t=>{const fill=P(t,.05,.7),soap=P(t,.5,.6);
   return scene()+basin({top:780,water:.2+.7*fill,t,inner:bubbles(260,820,760,soap,t)})+steam(3,t,540,720,220,180)
     +bottle(['주방세제'],'#BFE6B5',760,460,lerp(0,-50,P(t,.3,.3)),.75)+drops(t,700,520,620,740,soap>0&&soap<1?5:0,'#9BD38A')
     +tagB('따뜻한 물',300,440,360,P(t,.2,.3),MUS,INK);},
 // 5 20~30분 담가 두기: 필터가 거품 속에 잠기고 시계가 돌수록 기름때가 빠짐
 t=>{const p=P(t,.1,1.6);
   return scene()+basin({top:820,water:.9,t,inner:hoodFilter(540,780,0,.8,{grease:1-.7*p,mood:'ok',t})+bubbles(260,820,800,1,t)})
     +clock(540,450,p,.85)+tagB('20~30분',540,250,340,P(t,.2,.3),MUS,INK);},
 // 6 3번 부드러운 솔로 결 따라: 솔이 결 방향으로 쓱쓱, 지나간 자리 반짝
 t=>{const sx=Math.sin(t*7),cl=P(t,.2,1.4);
   return scene()+hoodFilter(540,660,0,1.3,{grease:.9*(1-cl),shine:cl,mood:cl>.6?'ok':'worry',t})
     +scrubBrush(540+60*sx,620+150*sx*.6,-70+6*sx)+arrow(860,640,-60,.8)
     +(cl>=1?sparkle(330,480,back(P(t,1.6,.3)))+sparkle(760,800,back(P(t,1.7,.3))):'')+tagB('결 따라',260,360,300,P(t,.3,.3),INK);},
 // 7 4번 바짝 말려 끼우기: 물방울이 마르고 → 필터가 후드에 쏙 → 체크, 달력 '한 달 1번'
 t=>{const dry=P(t,.05,.7),ins=out(P(t,.8,.55));
   return scene()+rangeHood({mood:ins>=1?'ok':'worry',t,filter:ins>=1?'in':'out'})
     +(ins<1?hoodFilter(lerp(540,540,ins),lerp(880,635,ins),0,lerp(.8,.6,ins),{shine:1,t})+drops(t,520,900,540,990,dry<1?4:0):'')
     +(ins>=1?okCheck(860,820,P(t,1.4,.3),.6)+tagB('한 달 1번',260,820,330,P(t,1.5,.3),MUS,INK):'');},
 // 8 CTA: 깨끗한 후드가 웃고, 말풍선 '후드'
 t=>{const p=back(P(t,.35,.35));
   return scene()+rangeHood({mood:'ok',t})+sparkle(170,420,.9+.3*Math.sin(t*6))+sparkle(900,560,.8+.3*Math.sin(t*6+2))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('후드',0,34,120,RED),540,820,2*Math.sin(t*5),p+.001);},
];
