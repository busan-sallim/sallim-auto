// 152 냄비 넘침 (장면 0~8)
const knob=(r,c=INK)=>G(`<circle r="104" fill="#EDEDED" ${S}/><rect x="-18" y="-96" width="36" height="110" rx="14" fill="${c}"/>`,0,0,r);
const SCENES=[
 t=>{const d=back(P(t,.12,.22)), boom=P(t,.42,.5), a=out(boom);
   return kitchen()+stove()+flame(1-.4*a,t)+shake(pot({mood:t<.4?'worry':'shock',t}),t,4+10*a)
     +foam(.25+.95*a,t)+shake(lid(0,lerp(-330,0,d)-lerp(0,64,a)-10*Math.abs(Math.sin(t*16))*a,0),t,8*a)+burst(540,560,P(t,.4,.45));},
 t=>{const k=out(P(t,.1,1.2));
   return kitchen('#F0C98A')+stove()+flame(1,t)+shake(pot({level:lerp(.5,.98,k),t}),t,3)+foam(P(t,1.1,.7)*.8,t)+lid(0,-6*Math.abs(Math.sin(t*14)))
     +[330,540,750].map((x,i)=>arrow(x,780-60*((t*1.6+i*.3)%1),-90,.55,'#fff')).join('');},
 t=>{const k=out(P(t,.1,.8)), ln=P(t,.5,.35), y=866-256*.667;
   return kitchen()+stove()+flame(.6,t)+pot({level:.667*k,t})
     +`<path d="M250 ${y} H${lerp(250,860,ln)}" stroke="${RED}" stroke-width="14" stroke-dasharray="34 22" stroke-linecap="round"/>`
     +G(`<rect x="-150" y="-78" width="300" height="140" rx="34" fill="${RED}" ${S}/>`+txt('⅔까지',0,24,84,WHITE),540,470,-4,back(P(t,.55,.35))+.001);},
 t=>{const r=back(P(t,.25,.35))*13;
   return kitchen()+stove()+flame(.7,t)+steam(4,t,420,560,250,250*P(t,.35,.5))+pot({mood:t<.4?'worry':'ok',t})+lid(0,0,r)
     +arrow(250,430,-120,.8*back(P(t,.6,.3))+.001);},
 t=>{const k=out(P(t,.3,.6));
   return kitchen()+G(stove()+flame(lerp(1.15,.42,k),t)+shake(pot({mood:k<.6?'worry':'ok',t}),t,5*(1-k))+foam(.55*(1-k),t),0,-90)
     +`<rect x="0" y="930" width="1080" height="110" fill="#4A4F55" ${S}/>`+G(knob(lerp(-90,20,k),RED),540,970,0,.95)
     +txt('강',330,1010,72,WHITE)+txt('중',750,1010,72,k>.8?MUS:WHITE);},
 t=>{const a=out(P(t,.0,.5)), off=P(t,.45,.2);
   return kitchen('#E2C9A6')+stove()+flame(1-off,t)+shake(pot({mood:'shock',t}),t,6*(1-off))+foam(.5+.7*a,t)
     +(off>=1?steam(5,t,540,960,480,170):'')+G(txt('?',0,0,260,RED),880,520,10*Math.sin(t*6),back(P(t,.7,.3))+.001);},
 t=>{const k=out(P(t,.1,.45)), w=out(P(t,.75,.6));
   const valve=`<path d="M-230 0 H230" stroke="${INK}" stroke-width="86"/><path d="M-230 0 H230" stroke="${MUS}" stroke-width="62"/><circle r="66" fill="#D7D7D7" ${S}/>`+G(`<rect x="-160" y="-30" width="320" height="60" rx="28" fill="${RED}" ${S}/>`,0,0,90*k);
   const win=`<rect x="-190" y="-230" width="380" height="460" fill="#BFE3F5" ${S}/><circle cx="90" cy="-120" r="46" fill="${WHITE}"/><circle cx="30" cy="-104" r="38" fill="${WHITE}"/>`
     +`<path d="M-190 -230 L${-110*w} ${-230-34*w} V${230+34*w} L-190 230 Z" fill="#E8F6FC" fill-opacity=".85" ${S}/><path d="M190 -230 L${110*w} ${-230-34*w} V${230+34*w} L190 230 Z" fill="#E8F6FC" fill-opacity=".85" ${S}/>`;
   return kitchen()+G(valve,290,640)+txt('잠그기',290,930,76)+G(win,790,590)+(w>.5?[0,1,2].map(i=>arrow(760-50*((t*1.5+i*.33)%1),470+i*120,180,.5,'#fff')).join(''):'')+txt('창문 열기',790,930,76);},
 t=>{const x=140*Math.sin(t*5.2), c=P(t,0,.9);
   return kitchen()+stove()+`<g opacity="${1-.75*P(t,.7,1.6)}">`+[300,430,560,690,800].map((v,i)=>`<ellipse cx="${v}" cy="${985+i%2*20}" rx="70" ry="20" fill="#F0A24A" stroke="${INK}" stroke-width="6"/>`).join('')+`</g>`
     +G(`<rect x="-130" y="-60" width="260" height="110" rx="34" fill="#8FC7B5" ${S}/><path d="M-90 -10 H90 M-90 20 H60" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,540+x*1.6,950,4*Math.sin(t*10))
     +G(`<circle r="150" fill="${WHITE}" ${S}/><path d="M0 0 V-100" ${S} transform="rotate(${360*c})"/><path d="M0 0 H64" ${S} transform="rotate(${30*c})"/><circle r="12" fill="${INK}"/>`,540,520)+txt('다 식은 뒤',540,770,84);},
 t=>{const p=back(P(t,.1,.35));                      // 넘침 방지 덮개(그림) + 말풍선
   const cover=`<ellipse cx="540" cy="590" rx="330" ry="62" fill="#C24A3A" ${S}/><ellipse cx="540" cy="580" rx="150" ry="30" fill="#F2B5A8" ${S}/><path d="M540 552 V608 M392 580 H688 M440 560 L640 600 M640 560 L440 600" stroke="${INK}" stroke-width="7"/>`;
   return kitchen()+stove()+flame(.5,t)+steam(3,t,540,540,120,200)+pot({mood:'ok',t,color:'#4F8F86'})+G(cover,0,lerp(-200,0,p))
     +G(`<path d="M-220 -90 H220 Q250 -90 250 -60 V50 Q250 80 220 80 H40 L-20 140 L-30 80 H-220 Q-250 80 -250 50 V-60 Q-250 -90 -220 -90 Z" fill="${WHITE}" ${S}/>`+txt('냄비',0,34,120,RED),540,400,2*Math.sin(t*5),back(P(t,.35,.35))+.001);},
];
