// 153 뜯은 과자 눅눅함 막는 4가지 (장면 0~8)
const room=(c='#FBE9D0')=>`<rect width="1080" height="1920" fill="${c}"/><rect y="980" width="1080" height="940" fill="#C99A6E"/><path d="M0 980 H1080" ${S}/>`;
const tag=(s,x,y,w,c=WHITE,f=INK)=>`<rect x="${x-w/2}" y="${y-66}" width="${w}" height="92" rx="26" fill="${c}" ${S}/>`+txt(s,x,y+6,66,f);
const chips=(cx,top,soggy,t)=>[-110,-30,60,140].map((dx,i)=>chip(cx+dx,top-40-(i%2)*36+4*Math.sin(t*4+i),-20+i*14+soggy*(i%2?30:-30),1,soggy)).join('');
const finger=(x,y,r=0)=>G(`<rect x="-46" y="-40" width="92" height="300" rx="46" fill="#F2C7A5" ${S}/><path d="M-26 -10 Q0 -30 26 -10" fill="none" stroke="${INK}" stroke-width="6" opacity=".5"/>`,x,y,r);
const SCENES=[
 // 0 훅: 집게가 0.15초에 튕겨 나가고 습기가 들어와 과자가 축 처짐
 t=>{const pop=P(t,.15,.6),sog=out(P(t,.3,1.1)),f=t<.15?'worry':'shock';
   return room()+drops(t,40,380,420,470,7)+chips(540,420,sog,t)
     +shake(snackBag({x:540,y:690,s:1,mood:f,t,label:'과자'}),t,12*out(P(t,.15,.2)))
     +clip(lerp(560,960,out(pop)),lerp(440,250,out(pop))+300*pop*pop,720*pop,1)+burst(600,440,P(t,.15,.35))
     +G(`<rect x="-150" y="-60" width="300" height="110" rx="30" fill="${BLUE}" ${S}/>`+txt('눅눅',0,26,80,WHITE),830,560,6,back(P(t,.5,.3))+.001);},
 // 1 틈으로 습기가 들어가요
 t=>{const k=P(t,.1,.4);
   return room('#E3EEF2')+drops(t*1.3,60,330,470,440,10)+drops(t*1.3+.5,1020,330,620,440,10)
     +snackBag({x:540,y:700,mood:'worry',t,label:'과자'})+arrow(540,360,90,.9*back(k)+.001,MUS)
     +G(`<path d="M-170 -40 Q-170 -110 -90 -110 Q-60 -160 10 -140 Q90 -170 130 -100 Q200 -100 190 -20 Q200 50 120 50 H-110 Q-180 50 -170 -40 Z" fill="${WHITE}" ${S}/>`+txt('습기',10,10,84,'#3E8FD0'),270,380,-4,back(P(t,.3,.3))+.001);},
 // 2 1. 공기 빼고 두세 번 접기
 t=>{const sq=P(t,.1,.4),f=t<.7?0:t<1.1?.34:t<1.5?.67:1;let puff='';
   if(t>.1&&t<.8)for(let i=0;i<3;i++){const q=((t-.1)*2+i/3)%1;puff+=`<path d="M${460+i*80} ${430-q*120} q-20 -30 0 -60" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" opacity="${1-q}"/>`;}
   return room()+puff+`<g transform="translate(540 700) scale(${1-(t<.8?.1*Math.abs(Math.sin(sq*Math.PI*2)):0)} 1)">${snackBag({x:0,y:0,fold:f,mood:f>=1?'ok':'worry',t,label:'과자'})}</g>`
     +[0,1].map(i=>arrow(i?960:120,640,i?180:0,.7*out(sq)*(t<.8?1:0)+.001,MUS)).join('')
     +G(`<path d="M0 0 A70 70 0 1 1 70 70" fill="none" stroke="${RED}" stroke-width="20" stroke-linecap="round"/>`,860,380,t*200,f>0&&f<1?1:.001)+tag('공기 빼고',540,330,330,'#FFF3D6');},
 // 3 2. 밀폐 용기에 쏙
 t=>{const d=out(P(t,.1,.6)),l=t<.9?1:1-out(P(t,.9,.25));
   return room('#E6F2EC')+box(540,780,l,G(snackBag({x:0,y:0,fold:1,mood:'ok',t,label:'과자'}),0,lerp(-560,-10,d),0,.5))
     +burst(540,560,P(t,1.1,.3))+[0,1].map(i=>sparkle(260+i*560,460+i*60,back(P(t,1.2+i*.15,.3))*.9)).join('')+tag('꽉 닫히는 통',540,330,420,'#FFF3D6');},
 // 4 김에는 방습제도 같이
 t=>{const d=back(P(t,.2,.5));
   return room('#E6F2EC')+box(540,800,1,gim(0,20,0,.85)+packet(lerp(0,90,d),lerp(-520,-30,d),lerp(-40,12,d),.9))
     +sparkle(820,520,.8*back(P(t,.8,.3))+.001)+tag('방습제',540,330,300,'#FFF3D6');},
 // 5 3. 실링기로 다시 붙이기: 봉지 입구를 따라 실링기가 지나가며 줄이 생김
 t=>{const k=out(P(t,.1,1.6));
   return room()+snackBag({x:540,y:740,sealed:k,mood:k>.9?'ok':undefined,t,color:'#C9D1D6',label:'김'})
     +sealer(lerp(260,820,k),480,0,.62,0,1)+tag('다시 붙이기',540,330,380,'#FFF3D6');},
 // 6 열선은 뜨거워요: 열린 실링기의 빨간 열선 + 손가락에 X
 t=>{const a=out(P(t,.1,.4)),X=back(P(t,.55,.25));
   return room('#F3D6CB')+sealer(540,700,0,1.4,1,1)+finger(lerp(800,440,a),lerp(800,660,a),-55)
     +(X>0?G(`<path d="M-120 -120 L120 120 M120 -120 L-120 120" stroke="${INK}" stroke-width="80" stroke-linecap="round"/><path d="M-120 -120 L120 120 M120 -120 L-120 120" stroke="${RED}" stroke-width="54" stroke-linecap="round"/>`,470,600,0,X):'')
     +tag('뜨거워요',300,360,320,RED,WHITE);},
 // 7 4. 오래 둘 김은 지퍼백에 냉동
 t=>{const o=out(P(t,.05,.4)),d=out(P(t,.4,.7));let sn='';for(let i=0;i<6;i++){const q=(t*.5+i/6)%1;sn+=snow(240+i*120,380+q*500,.7+.3*(i%2));}
   return room('#E3EEF2')+freezer(540,660,o,G(zipbag(0,0,0,1,gim(0,20,0,.8)),lerp(500,0,d),-100,0,.5))+sn+tag('냉동',820,330,220,'#FFF3D6');},
 // 8 마무리: 댓글 '실링'
 t=>{const p=back(P(t,.35,.35));
   return room('#E6F2EC')+snackBag({x:330,y:740,s:.7,fold:1,mood:'ok',t,label:'과자'})+box(760,800,0,G(gim(0,20,0,.7),0,0),.6)
     +sparkle(200,520,.9+.3*Math.sin(t*6))+sparkle(920,560,.9+.3*Math.sin(t*6+2))+sparkle(600,900,.6+.25*Math.sin(t*6+4))
     +G(`<path d="M-220 -90 H220 Q250 -90 250 -60 V50 Q250 80 220 80 H40 L-20 140 L-30 80 H-220 Q-250 80 -250 50 V-60 Q-250 -90 -220 -90 Z" fill="${WHITE}" ${S}/>`+txt('실링',0,34,120,RED),540,330,2*Math.sin(t*5),p+.001);},
];
