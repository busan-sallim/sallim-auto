// 166 기름 불 끄는 4가지: 물 금지·가스 먼저·큰 뚜껑 덮기·K급 소화기, 커지면 대피·119 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
// 냄비 위 기름 불: 가운데 x, 바닥 y, 크기 s(0~1.5)
const fire=(x,y,s,t)=>{ if(s<=0.02)return ''; let o='';
  const layer=(w,h,c,k)=>{let d=`M${x-w} ${y}`;const n=6;for(let i=0;i<n;i++){const x0=x-w+(2*w)*(i+.5)/n,hh=h*(.7+.3*Math.sin(t*17+i*1.9+k));d+=` Q${x0-w/n} ${y-hh*.55} ${x0} ${y-hh} Q${x0+w/n} ${y-hh*.55} ${x-w+(2*w)*(i+1)/n} ${y}`;}return `<path d="${d} Z" fill="${c}" stroke="${INK}" stroke-width="${k?0:10}" stroke-linejoin="round"/>`;};
  o+=layer(270*s,330*s,RED,0)+layer(200*s,240*s,'#F28C28',1)+layer(120*s,150*s,'#FFD84A',2);
  return o; };
// 물컵: 기울기 r
const cup=(x,y,r=0,s=1)=>G(`<path d="M-80 -120 L80 -120 L62 120 Q60 140 40 140 H-40 Q-60 140 -62 120 Z" fill="#DDF0FA" ${S}/><path d="M-72 -40 L72 -40 L62 120 Q60 140 40 140 H-40 Q-60 140 -62 120 Z" fill="#7DB7D6"/><path d="M-80 -120 L80 -120 L62 120 Q60 140 40 140 H-40 Q-60 140 -62 120 Z" fill="none" ${S}/>`,x,y,r,s);
// 튀는 기름 방울
const splat=(p,t)=>{ if(p<=0)return ''; let o='';for(let i=0;i<12;i++){const a=-Math.PI*(i+.5)/12,d=140+260*p;o+=`<circle cx="${540+Math.cos(a)*d*1.3}" cy="${560+Math.sin(a)*d*.9+300*p*p}" r="${22-10*p}" fill="#F28C28" ${S}/>`;}return o; };
// 가스 손잡이 (가스레인지 앞면)
const knob=(x,y,r)=>G(`<circle r="46" fill="${WHITE}" ${S}/><rect x="-10" y="-42" width="20" height="50" rx="8" fill="${INK}"/>`,x,y,r);
const front=()=>`<rect x="180" y="1040" width="720" height="0" fill="none"/>`;
const scene=()=>kitchen()+stove();
const SCENES=[
 // 0 훅: 냄비에서 기름 불이 확 + 냄비 깜짝 + 물컵이 다가옴
 t=>{const f=.55+.5*out(P(t,0,.35));
   return scene()+shake(pot({mood:'shock',t,color:'#555B61'}),t,6)+fire(540,600,f,t)+burst(540,520,P(t,.05,.45))
     +cup(880,lerp(300,420,out(P(t,.2,.6))),lerp(0,-35,P(t,.6,.6)),.9)+tagB('물?',230,420,200,P(t,.5,.3),BLUE,INK);},
 // 1 물이 닿는 순간 불이 확 번짐 + 기름 방울 튐
 t=>{const hit=P(t,.55,.5);
   return scene()+pot({mood:'shock',t,color:'#555B61'})+fire(540,600,.9+.6*out(hit),t)+splat(hit,t)
     +(t<.6?drops(t,800,420,560,590,6):'')+cup(860,380,-70,.9)+burst(540,480,P(t,.55,.4))+tagB('확!',250,380,220,P(t,.6,.25));},
 // 2 1번 물은 절대 금지: 물컵에 큰 X
 t=>scene()+pot({mood:'worry',t,color:'#555B61'})+fire(540,600,.8,t)+cup(860,420,0,.9)+bigX(860,420,P(t,.2,.3))
     +tagB('1. 물 금지',540,240,360,P(t,.3,.3),MUS,INK),
 // 3 2번 옆에서 손을 뻗어 가스 불부터 끄기: 손잡이가 돌아가고 아래 가스 불이 꺼짐
 t=>{const k=out(P(t,.4,.5));
   return scene()+flame(1-k,t)+pot({mood:'worry',t,color:'#555B61'})+fire(540,600,.8-.2*k,t)
     +`<rect x="800" y="800" width="180" height="160" rx="24" fill="#4A4F55" ${S}/>`+G(knob(0,0,lerp(0,-90,k)),890,880,0,1.1)+arrow(890,lerp(560,700,out(P(t,.1,.4))),90,.7)
     +tagB('2. 가스 먼저',540,240,400,P(t,.2,.3),MUS,INK);},
 // 4 3번 큰 뚜껑을 옆에서 밀듯이 덮기
 t=>{const p=out(P(t,.2,.9));
   return scene()+pot({mood:p>.9?'ok':'worry',t,color:'#555B61'})+fire(540,600,.7*(1-p*p),t)+lid(lerp(-560,0,p),lerp(-80,0,p),lerp(-8,0,p))
     +arrow(lerp(120,420,p),420,0,.7)+tagB('3. 큰 뚜껑',540,240,360,P(t,.3,.3),MUS,INK);},
 // 5 공기를 막으면 불이 꺼질 수 있음: 바람 화살표가 뚜껑에 막힘 + 연기 조금 + 체크
 t=>scene()+pot({mood:'ok',t,color:'#555B61'})+lid()+smoke(700,470,1-P(t,0,1.4),t)
     +arrow(180,420,20,.6,BLUE)+arrow(900,420,160,.6,BLUE)+bigX(180,420,P(t,.3,.3)*.5)+bigX(900,420,P(t,.4,.3)*.5)
     +okCheck(540,330,P(t,.8,.3),.6),
 // 6 4번 주방용 K급 소화기를 가까이
 t=>{const p=back(P(t,0,.3));
   return scene()+G(pot({mood:'ok',t,color:'#555B61'})+lid(),-140,0,0,.8,540,866)
     +G(extinguisher(0,0,0,1,'ok',t)+txt('K',0,-110,90,WHITE),830,lerp(1000,720,p))+tagB('4. K급 소화기',540,240,460,P(t,.3,.3),MUS,INK);},
 // 7 불이 커지면 대피·119: 큰 불 + 문 쪽 화살표 + 119 전화
 t=>{const p=P(t,.3,.4);
   return scene()+G(pot({mood:'shock',t,color:'#555B61'}),-160,0,0,.8,540,866)+fire(430,660,1.1,t)
     +`<rect x="790" y="360" width="200" height="340" rx="30" fill="${INK}"/><rect x="810" y="400" width="160" height="240" rx="12" fill="${BLUE}"/>`
     +G(txt('119',0,20,72,WHITE),890,520,0,back(p)+.001)+arrow(700,560,0,.7)
     +tagB('대피·119',540,240,320,P(t,.2,.3));},
 // 8 CTA: 뚜껑 덮인 냄비가 웃고 말풍선 '불'
 t=>{const p=back(P(t,.35,.35));
   return scene()+pot({mood:'ok',t,color:'#555B61'})+lid()+sparkle(860,760,.7+.3*Math.sin(t*6))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('불',0,34,120,RED),540,260,2*Math.sin(t*5),p+.001);},
];
