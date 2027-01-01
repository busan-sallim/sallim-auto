// 167 채칼 안전 4가지: 끝까지 밀지 않기·보호대·젖은 행주·씻을 땐 솔 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const SKIN='#F6C9A8';
// 채칼 판: 가운데 날(x 540), 판 위쪽 y 800
const slicer=(x=0,r=0)=>G(`<rect x="170" y="800" width="740" height="70" rx="24" fill="${WHITE}" ${S}/><rect x="190" y="870" width="40" height="120" rx="12" fill="${WHITE}" ${S}/><rect x="850" y="870" width="40" height="120" rx="12" fill="${WHITE}" ${S}/>`
  +`<path d="M500 800 L580 870" stroke="${INK}" stroke-width="22"/><path d="M500 800 L580 870" stroke="${STEEL}" stroke-width="10"/>`,x,0,r,1,540,900);
// 당근: 왼쪽 끝 x, 길이 L, 판 위(y 800)에 누움
const carrot=(x,L,mood,t=0)=>{ if(L<=4)return ''; return `<path d="M${x} 730 H${x+L} Q${x+L+30} 765 ${x+L} 800 H${x} Q${x-20} 765 ${x} 730 Z" fill="#F08A24" ${S}/>`
  +(L>180?`<path d="M${x+L+10} 750 l60 -40 M${x+L+10} 765 l70 0 M${x+L+10} 780 l60 40" stroke="#5E9E4A" stroke-width="16" stroke-linecap="round"/>`:'')
  +(mood&&L>100?G(face(0,0,mood,t),x+L/2,765,0,.3):''); };
// 손(벙어리장갑 모양): 손바닥 가운데 (x,y)
const hand=(x,y,r=0)=>G(`<path d="M-90 40 Q-100 -60 -40 -70 L60 -70 Q110 -60 100 0 L90 40 Z" fill="${SKIN}" ${S}/><path d="M-40 -70 V-20 M0 -70 V-20 M40 -70 V-20" stroke="${INK}" stroke-width="6" stroke-opacity=".4"/><rect x="-60" y="40" width="130" height="90" rx="20" fill="${MUS}" ${S}/>`,x,y,r);
// 보호대: 손잡이 + 아래 가시
const guard=x=>{let sp='';for(let i=0;i<6;i++)sp+=`<path d="M${x-100+i*40} 730 l10 40 l10 -40" fill="${STEEL}" stroke="${INK}" stroke-width="5"/>`;
  return `<rect x="${x-130}" y="650" width="260" height="80" rx="24" fill="#7DB7D6" ${S}/><rect x="${x-50}" y="570" width="100" height="90" rx="30" fill="#5C8FAE" ${S}/>`+sp; };
const slices=(t,n=5)=>{let o='';for(let i=0;i<n;i++){const k=(t*1.3+i/n)%1;o+=`<ellipse cx="${560+30*Math.sin(i*2)}" cy="${880+k*130}" rx="34" ry="14" fill="#F08A24" stroke="${INK}" stroke-width="5" opacity="${1-k*.3}"/>`;}return o;};
const Z=x=>G(x,0,0,0,1.4,540,990);
const SCENES=[
 // 0 훅: 작은 당근을 끝까지 밀다 손이 날에 → 앗!
 t=>{const go=out(P(t,0,.3)),jump=out(P(t,.32,.25));
   return kitchen()+Z(slicer()+slices(t)+carrot(lerp(300,470,go),70)+hand(lerp(335,505,go)+lerp(0,-140,jump),670-260*jump,-25*jump))
     +burst(540,740,P(t,.28,.45))+tagB('앗!',820,420,200,P(t,.3,.25));},
 // 1 재료가 작아질수록 손이 날에 가까워짐
 t=>{const p=P(t,0,1.6),L=lerp(300,80,p),sw=Math.sin(t*9)*.5+.5,x=lerp(180,500-L,sw);
   return kitchen()+Z(slicer()+slices(t)+carrot(x,L,'worry',t)+hand(x+L/2,670)
     +`<circle cx="540" cy="835" r="${70+10*Math.sin(t*8)}" fill="none" stroke="${RED}" stroke-width="12"/>`)+tagB('손이 가까워져요',540,330,520,P(t,.5,.3));},
 // 2 1번 끝까지 밀지 않기: 작아지면 멈춤
 t=>{const x=lerp(180,300,out(P(t,0,.4)));
   return kitchen()+Z(slicer()+carrot(x,130)+hand(x+65,670))+tagB('멈춤!',820,560,220,P(t,.45,.25))+okCheck(840,380,P(t,.7,.3),.55)
     +tagB('1. 끝까지 X',540,300,380,P(t,.15,.3),MUS,INK);},
 // 3 2번 보호대에 꽂아 밀기
 t=>{const sw=Math.sin(t*8)*.5+.5,x=lerp(200,390,sw);
   return kitchen()+Z(slicer()+slices(t)+carrot(x,120)+guard(x+60)+hand(x+60,520))+okCheck(880,560,P(t,.6,.3),.5)
     +tagB('2. 보호대',840,300,320,P(t,.1,.3),MUS,INK);},
 // 4 남은 끝은 칼로 썰기
 t=>{const c=Math.abs(Math.sin(t*6));
   return kitchen()+Z(board(540,960)+`<path d="M420 870 H520 Q545 895 520 920 H420 Q405 895 420 870 Z" fill="#F08A24" ${S}/>`
     +knife(560,lerp(870,760,c),-5,.9))+tagB('남은 끝은 칼로',540,330,460,P(t,.1,.3),MUS,INK);},
 // 5 3번 젖은 행주 깔기: 미끄러지던 채칼이 행주 위에서 멈춤
 t=>{const c=P(t,.6,.3),sl=(1-c)*40*Math.sin(t*12);
   return kitchen()+Z((c>0?G(`<rect x="140" y="975" width="800" height="50" rx="20" fill="#9ED3EC" ${S}/>`+drops(t,300,980,300,1020,3),0,(1-out(c))*60):'')
     +slicer(sl,(1-c)*3*Math.sin(t*12)))+(c<.5?tagB('미끌!',820,520,220,P(t,.1,.2)):okCheck(840,520,P(t,.8,.3),.5))
     +tagB('3. 젖은 행주',540,330,400,P(t,.2,.3),MUS,INK);},
 // 6 4번 씻을 땐 솔로: 날은 손으로 문지르지 않기
 t=>{const b=Math.sin(t*14)*50;
   return kitchen()+Z(slicer()+dishBrush(540+b,700,20,.8))+G(hand(0,0),860,440,0,1)+bigX(860,430,P(t,.3,.3)*.6)
     +tagB('4. 솔로 씻기',540,330,380,P(t,.1,.3),MUS,INK);},
 // 7 안전하게 채 썬 당근 한 그릇 + 반짝
 t=>kitchen()+Z(`<path d="M280 800 Q290 960 540 970 Q790 960 800 800 Z" fill="${MUS}" ${S}/>`+Array.from({length:9},(_,i)=>`<rect x="${320+i*50}" y="${740+(i%3)*12}" width="26" height="90" rx="10" fill="#F08A24" stroke="${INK}" stroke-width="6" transform="rotate(${(i-4)*8} ${333+i*50} 790)"/>`).join('')
     +`<ellipse cx="540" cy="800" rx="260" ry="40" fill="none" ${S}/>`)+sparkle(250,560,.7+.3*Math.sin(t*6))+sparkle(830,520,.5+.3*Math.sin(t*6+1))
     +tagB('가족에게 보내기',540,330,480,P(t,.3,.3)),
 // 8 CTA: 당근이 웃고 말풍선 '채칼'
 t=>{const p=back(P(t,.35,.35));
   return kitchen()+Z(slicer()+carrot(220,300,'ok',t))+sparkle(860,700,.7+.3*Math.sin(t*6))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('채칼',0,34,120,RED),540,420,2*Math.sin(t*5),p+.001);},
];
