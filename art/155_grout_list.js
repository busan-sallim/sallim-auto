// 155 줄눈 때 (장면 0~8)
const crack=(p)=>p<=0?'':`<path d="M330 410 l40 -14 l34 26 l46 -22 l40 24 l52 -26 l44 22 l48 -20 l44 24 l60 -14" fill="none" stroke="${INK}" stroke-width="${26*p}" stroke-linejoin="round"/><path d="M400 440 L440 530 L404 610 L440 690 M690 440 L650 520 L690 600 L656 670 M540 440 L526 490 L556 530" fill="none" stroke="${INK}" stroke-width="${15*p}" stroke-linecap="round"/>`;
const chips=(t,s)=>{let o='';for(let i=0;i<12;i++){const k=((t-s)*1.4+i*.29)%1;if(t<s)continue;const d=i%2?1:-1;const x=540+d*(120+i*9+300*k),y=430-(170+i%4*40)*Math.sin(k*2.6)+430*k*k;o+=G(`<path d="M-20 -14 L16 -20 L24 12 L-8 20 Z" fill="#FFF6E2" stroke="${INK}" stroke-width="6"/>`,x,y,360*k*d,1.5);}return o;};
const tag=(s,x,y,w)=>`<rect x="${x-w/2}" y="${y-66}" width="${w}" height="92" rx="26" fill="${WHITE}" ${S}/>`+txt(s,x,y+6,66);
const SCENES=[
 t=>{const a=out(P(t,.1,.35)), x=540+130*Math.sin(t*17);
   return G(shake(bath({dirt:.75,mood:t<.12?'worry':'shock',t,tile:'#F3C3B4'})+crack(a),t,12*a)+chips(t,.05)+wireBrush(x,408,3*Math.sin(t*17))+burst(540,410,P(t,.12,.45)),0,100);},
 t=>{const n=[[470,.05,46],[610,.2,40],[540,.4,54],[450,.65,44],[630,.8,48],[545,1.0,50]];let o='';
   n.forEach(([x,s,r],i)=>{const k=out(P(t,s,.4));if(k<=0)return;const y=lerp(330,[850,858,770,735,745,660][i],k);
     o+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#7A5B3A" ${S}/><circle cx="${x-14}" cy="${y-6}" r="7" fill="#fff"/><circle cx="${x+14}" cy="${y-6}" r="7" fill="#fff"/><path d="M${x-14} ${y+16} Q${x} ${y+28} ${x+14} ${y+16}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;});
   return `<rect width="1080" height="1920" fill="#F3DDB0"/><rect y="560" width="1080" height="1360" fill="#D8CDB9"/><path d="M400 570 L430 640 L396 710 L436 790 L410 880 L480 925 L560 905 L640 928 L686 870 L650 790 L690 710 L652 640 L680 570 Z" fill="#8E8371" ${S}/>`
     +o+`<rect x="-40" y="540" width="430" height="400" rx="26" fill="#BFE3DE" ${S}/><rect x="690" y="540" width="430" height="400" rx="26" fill="#BFE3DE" ${S}/>`+G(face(180,730,'worry',t),0,0,0,.8,180,730)+G(face(900,730,'worry',t+1),0,0,0,.8,900,730)
     +G(`<rect x="-190" y="-66" width="380" height="124" rx="30" fill="${RED}" ${S}/>`+txt('깎인 틈',0,26,84,WHITE),540,420,-3,back(P(t,.1,.3))+.001);},
 t=>{const k=out(P(t,.1,.5));let w='';for(let i=0;i<9;i++)for(let j=0;j<4;j++){const q=(t*2.2+j*.25+i*.13)%1;w+=`<path d="M${330+i*52+(i-4)*18*q} ${400+q*430} v52" stroke="#4FA3D1" stroke-width="13" stroke-linecap="round" opacity="${k*(1-q*.5)}"/>`;}
   return bath({dirt:.75,mood:'ok',t,wet:k})+w+steam(4,t,540,620,520,260)+G(`<path d="M560 -40 Q300 -60 210 40" fill="none" stroke="${INK}" stroke-width="66"/><path d="M560 -40 Q300 -60 210 40" fill="none" stroke="${STEEL}" stroke-width="42"/><path d="M-230 110 Q-200 -10 0 -10 Q200 -10 230 110 Z" fill="${STEEL}" ${S}/><rect x="-246" y="100" width="492" height="36" rx="16" fill="${INK}"/>`,540,lerp(100,256,k));},
 t=>{const k=out(P(t,.1,1)),x=lerp(180,900,k),c=P(t,.9,1.6);
   return bath({dirt:.75,t})+bubbles(0,Math.max(60,x),410,1,t)+bubbles(0,Math.max(60,x),890,1,t+1)
     +G(`<circle r="150" fill="${WHITE}" ${S}/><path d="M0 0 V-104" ${S} transform="rotate(${50*c})"/><path d="M0 0 H66" ${S} transform="rotate(${5*c})"/><circle r="12" fill="${INK}"/>`,540,650)
     +(t<1.3?bottle([],'#8FD0A5',x+60,200+8*Math.sin(t*20),200,.8):bottle(['중성','세제'],'#8FD0A5',900,640,6*(1-P(t,1.3,.3)),.95*back(P(t,1.3,.3))+.001));},
 t=>{const x=500+190*Math.sin(t*8),d=.75*(1-P(t,.3,1.3));
   return bath({dirt:d,mood:'ok',t})+bubbles(200,880,410,.75,t)+toothbrush(x,404,2*Math.sin(t*16))+(t>1?sparkle(250,560,back(P(t,1,.3)))+sparkle(840,760,back(P(t,1.2,.3))):'');},
 t=>{const x=lerp(250,760,.5-.5*Math.cos(t*2.6)),d=.75*(1-P(t,.1,1.5));let b='';for(let i=0;i<16;i++)b+=`<path d="M0 -118 V-164" stroke="${i%2?WHITE:'#9ED3EC'}" stroke-width="22" stroke-linecap="round" transform="rotate(${i*22.5+t*540})"/>`;
   return bath({dirt:d,t})+bubbles(120,960,890,.6,t)+G(`<path d="M0 0 L250 -560" stroke="${INK}" stroke-width="74" stroke-linecap="round"/><path d="M0 0 L250 -560" stroke="${WHITE}" stroke-width="50" stroke-linecap="round"/><circle r="170" fill="${INK}"/>${b}<circle r="120" fill="#4F8F86" ${S}/>`+G(face(0,0,'ok',t),0,-14,0,.62,0,0),x,760);},
 t=>{const a=out(P(t,.1,.35)),g=P(t,.3,.5);let gas='';for(let i=0;i<9;i++){const q=(t*.7+i/9)%1;gas+=`<circle cx="${540+(i%2?1:-1)*(30+i*13)*(.6+q)}" cy="${700-q*330}" r="${(40+i%3*16)*g*(.6+q*.7)}" fill="#C6D45A" stroke="${INK}" stroke-width="7" opacity="${.95*(1-q*.6)}"/>`;}
   const X=back(P(t,.55,.25));
   return `<rect width="1080" height="1920" fill="#E9C7B8"/><rect y="940" width="1080" height="980" fill="#8A6A5C"/><path d="M0 940 H1080" ${S}/>`+gas
     +`<path d="M330 760 H750 L710 940 H370 Z" fill="#7DB7D6" ${S}/><ellipse cx="540" cy="760" rx="210" ry="34" fill="#DDE66B" ${S}/>`+G(face(540,840,'shock',t),0,0,0,.72,540,840)
     +bottle(['락스'],'#F4F1E8',lerp(120,215,a),560,lerp(0,48,a),.95)+bottle(['산성','세제'],'#E98B7B',lerp(960,865,a),560,lerp(0,-48,a),.95)
     +(X>0?G(`<path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${INK}" stroke-width="86" stroke-linecap="round"/><path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${RED}" stroke-width="58" stroke-linecap="round"/>`,540,560,0,X):'');},
 t=>{const w=out(P(t,.1,.5)),d=1-P(t,.5,1.2);
   const win=`<rect x="-190" y="-230" width="380" height="460" fill="#8CCBEA" ${S}/><circle cx="80" cy="-110" r="46" fill="${WHITE}"/><circle cx="20" cy="-94" r="38" fill="${WHITE}"/><path d="M-190 -230 L${-120*w-10} ${-230-34*w} V${230+34*w} L-190 230 Z" fill="#E8F6FC" ${S}/><path d="M190 -230 L${120*w+10} ${-230-34*w} V${230+34*w} L190 230 Z" fill="#E8F6FC" ${S}/>`;
   let b='';for(let i=0;i<4;i++)b+=`<path d="M0 0 Q70 -50 40 -128 Q-30 -120 0 0 Z" fill="${MUS}" stroke="${INK}" stroke-width="8" transform="rotate(${i*90+t*620})"/>`;
   return bath({t,wet:d,tile:'#D3ECE8'})+G(win,270,610)+G(`<rect x="-180" y="-180" width="360" height="360" rx="34" fill="${WHITE}" ${S}/><circle r="150" fill="#5D666C" ${S}/>${b}<circle r="26" fill="${INK}"/>`,800,570)+tag('환풍기',800,850,270)+tag('창문',270,940,200)
     +[0,1,2].map(i=>arrow(560-90*((t*1.6+i*.33)%1),470+i*130,180,.5,'#fff')).join('');},
 t=>{const p=back(P(t,.35,.35));
   return bath({mood:'ok',t})+sparkle(230,520,.9+.3*Math.sin(t*6))+sparkle(860,800,.9+.3*Math.sin(t*6+2))+sparkle(250,850,.6+.25*Math.sin(t*6+4))
     +G(`<path d="M-220 -90 H220 Q250 -90 250 -60 V50 Q250 80 220 80 H40 L-20 140 L-30 80 H-220 Q-250 80 -250 50 V-60 Q-250 -90 -220 -90 Z" fill="${WHITE}" ${S}/>`+txt('타일',0,34,120,RED),540,350,2*Math.sin(t*5),p+.001);},
];
