// 158 흰 양말 누런 때 (장면 0~8)
const wall=(c='#DCEBF0')=>`<rect width="1080" height="1920" fill="${c}"/><rect y="980" width="1080" height="940" fill="#B9C9CF"/><path d="M0 980 H1080" ${S}/>`;
const lint=(t,s)=>{let o='';if(t<s)return o;for(let i=0;i<14;i++){const k=((t-s)*1.2+i*.23)%1,d=i%2?1:-1;const x=520+d*(60+i*12+260*k),y=800-(160+i%4*50)*Math.sin(k*2.8)+300*k*k;
  o+=G(`<path d="M-22 0 Q-10 -18 0 0 T22 0" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,x,y,300*k*d,1.4);}return o;};
const tag=(s,x,y,w,c=WHITE,f=INK)=>`<rect x="${x-w/2}" y="${y-66}" width="${w}" height="92" rx="26" fill="${c}" ${S}/>`+txt(s,x,y+6,66,f);
const powder=(t,x0,y0)=>{let o='';for(let i=0;i<16;i++){const k=(t*1.6+i/16)%1;o+=`<circle cx="${x0+(i%5-2)*14+40*k*Math.sin(i)}" cy="${y0+k*300}" r="${7+i%3*3}" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>`;}return o;};
const win=w=>`<rect x="-190" y="-230" width="380" height="460" fill="#8CCBEA" ${S}/><circle cx="80" cy="-110" r="46" fill="${WHITE}"/><circle cx="20" cy="-94" r="38" fill="${WHITE}"/><path d="M-190 -230 L${-120*w-10} ${-230-34*w} V${230+34*w} L-190 230 Z" fill="#E8F6FC" ${S}/><path d="M190 -230 L${120*w+10} ${-230-34*w} V${230+34*w} L190 230 Z" fill="#E8F6FC" ${S}/>`;
const SCENES=[
 // 0 훅: 빨래솔로 박박 → 0.1초부터 보풀이 날리고 0.3초에 구멍
 t=>{const a=out(P(t,.25,.3)),x=700+110*Math.sin(t*18);
   return wall()+shake(sock({x:430,y:560,s:1.15,mood:t<.2?'worry':'shock',t,dirt:.7,hole:a}),t,14*out(P(t,.05,.2)))+lint(t,.05)
     +scrubBrush(x,770,4*Math.sin(t*18))+burst(395,780,P(t,.25,.45));},
 // 1 누런 때는 불려서: 대야 속 양말, 거품 속에서 때가 옅어짐
 t=>{const k=P(t,.4,2.2);
   return wall('#F3E6CF')+basin({top:700,water:.9,t,inner:sock({x:520,y:560,r:-12,s:.7,mood:k<.5?'worry':'ok',t,dirt:.8*(1-k)})})
     +bubbles(230,850,700,.55,t)+[0,1,2].map(i=>sparkle(300+i*240,460+(i%2)*80,back(P(t,1.2+i*.25,.3))*.9)).join('')
     +G(`<rect x="-200" y="-62" width="400" height="116" rx="30" fill="${MUS}" ${S}/>`+txt('불려서',0,26,86),540,400,-3,back(P(t,.1,.3))+.001);},
 // 2 1. 따뜻한 물 받기
 t=>{const k=out(P(t,.1,2.2));let w='';for(let i=0;i<6;i++){const q=(t*2.6+i/6)%1;w+=`<path d="M${520+(i%3-1)*14} ${400+q*300} v60" stroke="#4FA3D1" stroke-width="16" stroke-linecap="round" opacity="${1-q*.4}"/>`;}
   return wall()+`<path d="M1100 300 H620 Q540 300 540 360 V390" fill="none" stroke="${INK}" stroke-width="74" stroke-linecap="round"/><path d="M1100 300 H620 Q540 300 540 360 V390" fill="none" stroke="${STEEL}" stroke-width="50" stroke-linecap="round"/><rect x="740" y="230" width="90" height="50" rx="16" fill="${RED}" ${S}/>`
     +w+basin({top:760,water:k,t})+steam(4,t,540,760-20,420,280);},
 // 3 2. 과탄산소다 적힌 양만큼
 t=>{const tilt=out(P(t,.1,.4)),pour=t>.5;
   return wall('#F3E6CF')+basin({top:800,water:.85,t})+(pour?powder(t-.5,470,520):'')+bubbles(300,780,800,.4*P(t,1,1),t)
     +bottle(['과탄산','소다'],'#F4F1E8',lerp(760,640,tilt),420,lerp(0,-118,tilt),.9)
     +tag('적힌 양만큼',300,380,400,'#FFF3D6');},
 // 4 고무장갑 끼고 창문 열기
 t=>{const g1=back(P(t,.1,.3)),g2=back(P(t,.3,.3)),w=out(P(t,.8,.6));
   return wall()+G(win(w),540,520,0,.82)+glove(300,780,-14,.95*g1+.001)+`<g transform="translate(1080 0) scale(-1 1)">${glove(300,780,-14,.95*g2+.001)}</g>`+tag('고무장갑',540,940,320);},
 // 5 3. 30분쯤 담가 두기
 t=>{const p=out(P(t,.1,2.8));
   return wall('#F3E6CF')+basin({top:800,water:.9,t,inner:sock({x:430,y:690,r:-20,s:.55,mood:'ok',t,dirt:.6*(1-p)})+sock({x:650,y:700,r:14,s:.55,t,dirt:.6*(1-p)})})
     +bubbles(240,840,800,.45,t)+clock(540,430,p*.5,.95)+G(txt('30분',0,0,88),790,330,8,back(P(t,.2,.3))+.001);},
 // 6 락스와 절대 섞지 않기
 t=>{const a=out(P(t,.1,.35)),X=back(P(t,.5,.25));
   return wall('#E9C7B8')+basin({top:820,water:.8,t})
     +bottle(['락스'],'#F4F1E8',lerp(130,240,a),560,lerp(0,40,a),.95)+bottle(['과탄산','소다'],'#FFFFFF',lerp(950,840,a),560,lerp(0,-40,a),.95)
     +(X>0?G(`<path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${INK}" stroke-width="86" stroke-linecap="round"/><path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${RED}" stroke-width="58" stroke-linecap="round"/>`,540,560,0,X):'');},
 // 7 4. 꺼내서 세탁기에 평소처럼
 t=>{const k=out(P(t,.1,.5)),spin=t*300;
   return wall()+washer(540,650,t,G(sock({x:0,y:0,s:.42,t})+sock({x:60,y:40,r:150,s:.36,t}),0,60,spin))
     +tag('평소처럼',540,330+0*k,300,'#FFF3D6')+[0,1].map(i=>arrow(160+i*760,650,i?180:0,.5*k+.001,MUS)).join('');},
 // 8 마무리: 댓글 '양말'
 t=>{const p=back(P(t,.35,.35));
   return wall('#E6F2EC')+sock({x:380,y:700,r:-8,s:.85,mood:'ok',t})+sock({x:700,y:720,r:8,s:.85,t:t+1})
     +sparkle(200,520,.9+.3*Math.sin(t*6))+sparkle(900,860,.9+.3*Math.sin(t*6+2))+sparkle(820,480,.6+.25*Math.sin(t*6+4))
     +G(`<path d="M-220 -90 H220 Q250 -90 250 -60 V50 Q250 80 220 80 H40 L-20 140 L-30 80 H-220 Q-250 80 -250 50 V-60 Q-250 -90 -220 -90 Z" fill="${WHITE}" ${S}/>`+txt('양말',0,34,120,RED),540,330,2*Math.sin(t*5),p+.001);},
];
