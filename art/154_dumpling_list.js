// 154 만두 빚는 날 (장면 0~8)
const dust=(n,x0,x1,y0,y1,seed=1)=>{let o='';for(let i=0;i<n;i++){const x=x0+((i*137*seed)%1000)/1000*(x1-x0),y=y0+((i*251*seed)%1000)/1000*(y1-y0);o+=`<ellipse cx="${x}" cy="${y}" rx="${18+i%3*10}" ry="${8+i%2*5}" fill="#FFFFFF" opacity=".95"/>`;}return o;};
const flourBag=(x,y,r=0,s=1,tip=0)=>G(`<path d="M-110 -150 H110 L130 150 H-130 Z" fill="#F7F2E8" ${S}/><path d="M-110 -150 Q0 -120 110 -150" fill="none" ${S}/>`+txt('밀가루',0,40,52),x,y,r,s);
const label=(s,x,y,w,c=RED,fc=WHITE)=>`<rect x="${x-w/2}" y="${y-66}" width="${w}" height="104" rx="30" fill="${c}" ${S}/>`+txt(s,x,y+12,70,fc);
const tray=(x,y,s=1)=>G(`<rect x="-300" y="-120" width="600" height="240" rx="26" fill="#DDE6EA" ${S}/><rect x="-270" y="-92" width="540" height="184" rx="18" fill="none" stroke="#fff" stroke-width="8"/>`,x,y,0,s);
const SCENES=[
 // 0 훅: 밀가루 봉지가 넘어져 펑! 만두는 깜짝
 t=>{const a=out(P(t,.05,.25)),c=out(P(t,.1,.6));
   return G(shake(diningTable()+dust(Math.round(30*c),140,940,640,960)+flourBag(lerp(380,300,a),lerp(700,800,a),lerp(0,-80,a),.9)
     +flourCloud(330,780,c,t)+dumpling({x:740,y:800,mood:t<.12?'worry':'shock',t,s:1.1,r:6*Math.sin(t*14)}),t,14*(1-P(t,.1,.6))),0,0)+burst(330,760,P(t,.08,.4));},
 // 1 치우는 게 더 오래: 엉망 식탁 + 시계 빙글
 t=>{const p=P(t,0,3.5);
   return diningTable()+dust(46,120,960,620,970,3)+dumpling({x:300,y:830,mood:'worry',t,s:.8,r:-8})+dumpling({x:520,y:880,s:.7,r:10})
     +clock(800,440,p,1,'')+G(label('치우기 1시간?',0,0,520),400,420,-3,back(P(t,.2,.3))+.001);},
 // 2 1번 큰 매트 깔기: 매트가 미끄러져 들어옴
 t=>{const k=out(P(t,.1,.7));
   return diningTable()+mat(lerp(-500,540,k),790,760,320,lerp(-12,0,k))+dumpling({x:lerp(-700,420,out(P(t,.6,.6))),y:770,s:.75,mood:'ok',t})+dumpling({x:lerp(-700,660,out(P(t,.8,.6))),y:790,s:.75,r:8})
     +(t>1.4?sparkle(860,620,back(P(t,1.4,.3))):'');},
 // 3 매트만 털고 씻기: 매트가 들려 가루가 떨어지고 식탁은 반짝
 t=>{const l=out(P(t,.2,.8)),f=P(t,.6,1.4);let fall='';for(let i=0;i<14;i++){const q=(t*1.3+i/14)%1;if(t<.6)break;fall+=`<circle cx="${300+i*38}" cy="${lerp(600,960,q)}" r="${10+i%3*5}" fill="#fff" stroke="${INK}" stroke-width="4"/>`;}
   return diningTable()+sparkle(250,880,back(P(t,1.2,.3)))+sparkle(820,900,back(P(t,1.4,.3)))
     +mat(540,lerp(790,470,l),760,320,lerp(0,-14,l))+dust(Math.round(26*(1-f)),230,850,lerp(700,380,l),lerp(860,540,l),5)+fall;},
 // 4 2번 두부·김치 물기 짜기: 면보가 비틀리며 물방울
 t=>{const w=Math.sin(t*6)*.5+.5;
   return kitchen()+basin({top:820,water:.3+.3*P(t,0,3),t})+drops(t,520,700,540,860,9)
     +G(`<path d="M-160 -120 Q0 ${-160-30*w} 160 -120 L110 60 Q0 ${110+20*w} -110 60 Z" fill="#F7F2E8" ${S}/><path d="M-120 -80 Q0 ${-40+30*w} 120 -80 M-100 0 Q0 ${30-30*w} 100 0" fill="none" ${S} stroke-opacity=".5"/>`,540,560,10*Math.sin(t*6))
     +glove(330,520,30+8*w,.8,'#F2A08B')+glove(750,520,-30-8*w,.8,'#F2A08B')+G(label('두부·김치',0,0,400,MUS,INK),540,360,0,back(P(t,.2,.3))+.001);},
 // 5 소가 질면 만두피가 찢어져요
 t=>{const k=out(P(t,.3,.6));
   return diningTable()+dumpling({x:540,y:760,mood:t<.5?'worry':'shock',t,s:1.5,tear:k,r:3*Math.sin(t*20)*k})+drops(t,600,800,640,960,5)+burst(620,700,P(t,.3,.4));},
 // 6 3번 생고기 만진 손은 바로 씻기
 t=>{const k=out(P(t,.1,.5));let w='';for(let i=0;i<6;i++)for(let j=0;j<4;j++){const q=(t*2.2+j*.25+i*.13)%1;w+=`<path d="M${500+i*16} ${470+q*260} v40" stroke="#4FA3D1" stroke-width="12" stroke-linecap="round" opacity="${k*(1-q*.5)}"/>`;}
   return kitchen()+basin({top:820,water:.4,t})+`<path d="M540 300 V380 Q540 420 580 420 H600" fill="none" stroke="${INK}" stroke-width="60" stroke-linecap="round"/><path d="M540 300 V380 Q540 420 580 420 H600" fill="none" stroke="${STEEL}" stroke-width="38" stroke-linecap="round"/><rect x="480" y="420" width="140" height="50" rx="16" fill="${STEEL}" ${S}/>`
     +w+glove(460,690,20+10*Math.sin(t*9),.75,'#F2C6A8')+glove(640,690,-20-10*Math.sin(t*9),.75,'#F2C6A8')+bubbles(400,700,640,k,t)
     +G(label('생고기 손',0,0,380),540,300,-3,back(P(t,.3,.3))+.001);},
 // 7 4번 쟁반에 떨어뜨려 먼저 얼리기 → 지퍼백
 t=>{const z=out(P(t,1.2,.6));let d='';[[360,720],[540,720],[720,720],[360,840],[540,840],[720,840]].forEach(([x,y],i)=>{const k=back(P(t,.1+i*.12,.3));if(k>0)d+=dumpling({x:lerp(x,540,z),y:lerp(y-200*(1-k),620,z),s:.42*(1-.3*z),frost:t>.7?1:0});});
   return `<rect width="1080" height="1920" fill="#CFE8F2"/><rect y="980" width="1080" height="940" fill="#7DA9BC"/>`+tray(540,780)+d
     +(t>.7?snow(200,450,1)+snow(880,520,1.2)+snow(300,600,.8):'')+(z>0?zipbag(540,640,0,z*.9+.001):'')+tag2("서로 안 붙어요",540,360,520,P(t,1.6,.3));},
 // 8 CTA
 t=>{const p=back(P(t,.35,.35));
   return diningTable()+mat(540,790,760,320)+dumpling({x:400,y:770,s:.8,mood:'ok',t})+dumpling({x:680,y:790,s:.8,mood:'ok',t:t+1,r:6})+sparkle(200,620,.9+.3*Math.sin(t*6))+sparkle(900,640,.9+.3*Math.sin(t*6+2))
     +G(`<path d="M-220 -90 H220 Q250 -90 250 -60 V50 Q250 80 220 80 H40 L-20 140 L-30 80 H-220 Q-250 80 -250 50 V-60 Q-250 -90 -220 -90 Z" fill="${WHITE}" ${S}/>`+txt('매트',0,34,120,RED),540,390,2*Math.sin(t*5),p+.001);},
];
function tag2(s,x,y,w,p){ if(p<=0)return ''; return G(`<rect x="${-w/2}" y="-66" width="${w}" height="104" rx="30" fill="${WHITE}" ${S}/>`+txt(s,0,12,62),x,y,0,back(p)+.001); }
