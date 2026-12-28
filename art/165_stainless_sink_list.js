// 165 스텐 싱크대 관리 4가지 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const scene=()=>kitchen();
const pour=(x0,y0,x1,y1,p,t,c='#F2F0C9')=>{if(p<=0)return '';let o='';for(let i=0;i<8;i++){const k=(t*1.5+i/8)%1;o+=`<circle cx="${lerp(x0,x1,k)+8*Math.sin(i+t*9)}" cy="${lerp(y0,y1,k)}" r="${12+i%3*4}" fill="${c}" stroke="${INK}" stroke-width="4" opacity="${p}"/>`;}return o;};
const powder=(x,y,p,t)=>{if(p<=0)return '';let o='';for(let i=0;i<16;i++){const k=(t*1.6+i/16)%1;o+=`<circle cx="${x+(i%6-2.5)*26+40*k}" cy="${y+k*280}" r="${6+i%3*4}" fill="${WHITE}" stroke="${INK}" stroke-width="3" opacity="${1-k*.5}"/>`;}return o;};
const SCENES=[
 // 0 훅: 락스가 콸콸 → 싱크대에 갈색 얼룩이 번지며 깜짝
 t=>{const st=P(t,.15,.6);
   return scene()+sink({mood:st>.1?'shock':'worry',t,stain:st})+bottle(['락스'],'#F2F0C9',260,420,-70,.7)+pour(360,470,520,760,1-P(t,1.2,.3),t)
     +burst(540,800,P(t,.3,.45))+tagB('얼룩 번짐!',800,330,380,P(t,.35,.25));},
 // 1 오래 두면 얼룩·녹: 시계가 돌수록 얼룩 진해지고 걱정 얼굴
 t=>{const p=P(t,.1,1.3);
   return scene()+shake(sink({mood:'worry',t,stain:.5+.5*p}),t,5*(1-P(t,0,.5)))+clock(260,380,p,.55)+tagB('녹 주의',800,360,300,P(t,.8,.3));},
 // 2 1번 바로 헹구기: 수전에서 물이 쏴 → 얼룩이 씻겨 사라짐 → 체크
 t=>{const r=P(t,.3,1.0);
   return scene()+sink({mood:r>.6?'ok':'worry',t,stain:1-r,water:P(t,.05,.2)})+drops(t,700,700,560,900,6,'#4FA3D1')+(r>=1?okCheck(260,380,P(t,1.35,.3),.6):tagB('바로 헹굼',260,380,340,P(t,.2,.3),BLUE,INK));},
 // 3 다른 세제와 섞지 않기: 락스와 다른 세제 병이 가까워지면 큰 X
 t=>{const c=out(P(t,.05,.5));
   return scene()+sink({mood:'shock',t})+bottle(['락스'],'#F2F0C9',lerp(180,360,c),470,10,.62)+bottle(['다른 세제'],'#F6B7A8',lerp(900,720,c),470,-10,.62)
     +bigX(540,450,P(t,.55,.35))+tagB('섞으면 위험',540,250,400,P(t,.7,.3));},
 // 4 2번 베이킹소다 뿌리기: 통에서 하얀 가루가 솔솔, 바닥에 하얗게 쌓임
 t=>{const p=P(t,.1,1.2);
   return scene()+sink({mood:'ok',t,spots:.6*p})+bottle(['베이킹','소다'],'#FFFFFF',760,420,-60,.65)+powder(620,500,1,t)
     +`<ellipse cx="540" cy="900" rx="${200*p+1}" ry="${36*p+1}" fill="${WHITE}" stroke="${INK}" stroke-width="5" opacity="${p}"/>`+tagB('젖은 상태',260,360,330,P(t,.2,.3),MUS,INK);},
 // 5 3번 철수세미는 흠집: 철수세미가 박박 → 흠집 생기고 큰 X
 t=>{const sx=Math.sin(t*16),p=P(t,.1,.8);
   return scene()+sink({mood:p>.3?'shock':'worry',t,scratch:p})+wireBrush(540+90*sx,780,-8+6*sx)+bigX(540,480,P(t,.85,.35))+tagB('흠집!',820,360,240,P(t,.6,.25));},
 // 6 부드러운 스펀지로 결 따라: 스펀지가 가로로 쓱쓱, 지나간 자리 반짝
 t=>{const sx=Math.sin(t*7),cl=P(t,.2,1.3);
   return scene()+sink({mood:cl>.5?'ok':'worry',t,stain:.6*(1-cl),shine:cl})+sponge(540+170*sx,800,0,.9)
     +arrow(540,540,0,.8)+(cl>=1?sparkle(320,700,back(P(t,1.5,.3)))+sparkle(760,880,back(P(t,1.6,.3))):'')+tagB('결 따라',260,360,300,P(t,.3,.3),INK);},
 // 7 4번 마른 행주로 물기: 하얀 물방울 자국이 행주가 지나가며 사라짐 → 체크
 t=>{const sx=Math.sin(t*6),p=P(t,.1,1.2);
   return scene()+sink({mood:p>.6?'ok':'worry',t,spots:1-p,shine:p})+cloth(540+180*sx,780,10*sx,.9,'#F6F1E7')
     +(p>=1?okCheck(820,380,P(t,1.3,.3),.6):tagB('물때 자국',820,380,340,P(t,.2,.3),BLUE,INK));},
 // 8 CTA: 반짝이는 싱크가 웃고, 말풍선 '싱크'
 t=>{const p=back(P(t,.35,.35));
   return scene()+sink({mood:'ok',t,shine:1})+sparkle(170,560,.9+.3*Math.sin(t*6))+sparkle(920,700,.8+.3*Math.sin(t*6+2))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('싱크',0,34,120,RED),430,400,2*Math.sin(t*5),p+.001);},
];
