// 157 머그컵 얼룩 4가지: 베이킹소다 반죽·부드러운 스펀지·입구/바닥 작은 솔·바로 헹구기 (장면 0~8)
const tagB=(s,x,y,w,p,c=RED,fc=WHITE)=>p<=0?'':G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,0,12,64,fc),x,y,0,back(p)+.001);
const ring=(x,y,rr,p)=>p<=0?'':`<ellipse cx="${x}" cy="${y}" rx="${rr*1.3}" ry="${rr*.55}" fill="none" stroke="${RED}" stroke-width="14" stroke-dasharray="${900*p} 900"/>`;
// 작은 그릇: 안에 하얀 베이킹소다 반죽이 차오름(f 0~1)
const bowl=(x,y,f)=>G(`<path d="M-230 0 Q-220 170 0 180 Q220 170 230 0 Z" fill="${MUS}" ${S}/><ellipse cx="0" cy="0" rx="230" ry="50" fill="#F3E6CC" ${S}/>`+(f>0?`<ellipse cx="0" cy="4" rx="${200*f}" ry="${40*f}" fill="#FBFBF5" stroke="#C9C2B0" stroke-width="6"/>`:''),x,y);
const SCENES=[
 // 0 훅: 얼룩 머그를 철수세미가 박박 → 깜짝 + 흠집
 t=>{const go=P(t,0,.2),sc=P(t,.3,1.2);
   return kitchen()+shake(mug(540,720,1,{mood:t>.15?'shock':'worry',t,stain:1-.2*sc,scratch:sc}),t,8*go)
     +wireBrush(540+150*Math.sin(t*22),620,-20+10*Math.sin(t*22))+burst(540,700,P(t,.12,.4))+tagB('박박!',230,440,260,P(t,.2,.25));},
 // 1 흠집에 얼룩이 더 낌: 수세미에 X, 흠집이 갈색으로 진해짐
 t=>{const p=P(t,.1,1.2);
   return kitchen()+mug(470,730,1,{mood:'worry',t,stain:.6+.4*p,scratch:1})+G(wireBrush(0,0,0),860,520,0,.6)+bigX(860,500,P(t,.3,.3))
     +tagB('흠집에 더 껴요',540,400,440,P(t,.6,.3));},
 // 2 1번 베이킹소다 + 물 조금
 t=>{const tilt=out(P(t,.1,.4))*-60,pour=P(t,.4,.8);
   return kitchen()+bowl(540,840,pour)+sodaBox(360,560,tilt,.9)
     +(pour>0&&pour<1?`<path d="M${290} ${600} Q${430} ${700} 520 ${830}" stroke="#FFFFFF" stroke-width="${36*(1-pour)+10}" fill="none" stroke-linecap="round"/>`:'')
     +drops(t,760,420,600,800,4)+tagB('1. 베이킹소다',540,330,440,P(t,.2,.3),MUS,INK);},
 // 3 걸쭉한 반죽을 얼룩에 발라 둠
 t=>{const pa=out(P(t,.2,.8));
   return kitchen()+mug(540,730,1,{mood:pa>.5?'ok':'worry',t,stain:1,paste:pa})+clock(880,470,P(t,.9,1),.45)
     +tagB('발라 두기',260,440,320,P(t,.4,.3),MUS,INK);},
 // 4 2번 부드러운 스펀지로 원 그리며 살살 → 얼룩이 옅어짐
 t=>{const p=P(t,.1,1.4),a=t*7;
   return kitchen()+mug(540,730,1,{mood:'ok',t,stain:1-.85*p})+sponge(540+110*Math.cos(a),700+70*Math.sin(a),15*Math.sin(a),.8)
     +tagB('2. 살살 원 그리기',540,330,520,P(t,.2,.3),MUS,INK);},
 // 5 3번 입구와 바닥 모서리 = 작은 솔
 t=>{const b=Math.sin(t*14)*40;
   return kitchen()+mug(540,750,1,{mood:'ok',t,stain:.3})+ring(540,550,150,P(t,.1,.5))+ring(540,950,110,P(t,.5,.5))
     +dishBrush(540+b,470,-30,.8)+tagB('3. 입구·바닥',540,320,380,P(t,.2,.3),MUS,INK);},
 // 6 4번 마시고 바로 물로 헹구기
 t=>{const p=out(P(t,.1,.4));
   return kitchen()+`<rect x="500" y="250" width="80" height="120" rx="14" fill="${STEEL}" ${S}/><path d="M540 370 V420" stroke="${STEEL}" stroke-width="40"/>`
     +drops(t,540,440,540,620,8)+mug(540,lerp(820,760,p),1,{mood:'ok',t,stain:0})+tagB('4. 바로 헹구기',820,880,400,P(t,.3,.3),MUS,INK);},
 // 7 얼룩 덜 생김: 깨끗한 컵 반짝 + 체크
 t=>kitchen()+mug(470,730,1,{mood:'ok',t})+sparkle(260,520,.7+.3*Math.sin(t*6))+sparkle(720,480,.5+.3*Math.sin(t*6+1))
     +okCheck(860,860,P(t,.3,.3),.55)+tagB('얼룩 덜 생겨요',540,330,460,P(t,.5,.3)),
 // 8 CTA: 컵이 웃고 말풍선 '컵'
 t=>{const p=back(P(t,.35,.35));
   return kitchen()+mug(470,760,.95,{mood:'ok',t})+sparkle(800,780,.7+.3*Math.sin(t*6))
     +G(`<path d="M-230 -90 H230 Q260 -90 260 -60 V50 Q260 80 230 80 H40 L-20 140 L-30 80 H-230 Q-260 80 -260 50 V-60 Q-260 -90 -230 -90 Z" fill="${WHITE}" ${S}/>`+txt('컵',0,34,120,RED),540,400,2*Math.sin(t*5),p+.001);},
];
