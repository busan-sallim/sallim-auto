// 그림 릴스 공용 그림 도구 (모두 직접 그린 그림 — 남의 영상·사진 없음)
// 화면 1080x1920. 움직임은 위쪽 y 320~980 에서 보이게 하고, 자막은 y 1000~1380 에 얹힌다.
const INK='#222222', CREAM='#F6F1E7', MUS='#E8A33D', RED='#D9482B', BLUE='#7DB7D6', WHITE='#FFFFFF', STEEL='#B9C2C8';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,s,d)=>clamp((t-s)/d);                       // s초부터 d초 동안 0→1
const out=x=>1-Math.pow(1-x,3);                        // 빠르게 시작해 부드럽게 멈춤
const back=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}; // 살짝 튕김
const lerp=(a,b,p)=>a+(b-a)*p;
const S=`stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"`;
const G=(inner,x=0,y=0,r=0,s=1,cx=0,cy=0)=>`<g transform="translate(${x} ${y}) rotate(${r} ${cx} ${cy}) translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;

function kitchen(wall='#F3DDB0', top='#8C5A3C'){
  let tiles='';
  for(let y=0;y<1030;y+=160)for(let x=(y/160%2?-90:0);x<1080;x+=180)tiles+=`<rect x="${x}" y="${y}" width="180" height="160" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6"/>`;
  return `<rect width="1080" height="1920" fill="${wall}"/>${tiles}<rect y="1030" width="1080" height="890" fill="${top}"/><rect y="1030" width="1080" height="60" fill="#B07A55" ${S}/><path d="M540 1130 V1920" ${S} stroke-opacity=".5"/><rect x="60" y="1150" width="430" height="800" rx="20" fill="none" ${S} stroke-opacity=".35"/><rect x="590" y="1150" width="430" height="800" rx="20" fill="none" ${S} stroke-opacity=".35"/>`;
}
function stove(){ return `<rect x="180" y="972" width="720" height="66" rx="18" fill="#4A4F55" ${S}/><rect x="300" y="944" width="480" height="30" rx="10" fill="#2f3338" ${S}/>`; }
function flame(size,t,color='#3E8FD0'){            // size 0~1
  if(size<=0.02)return ''; let o='';
  for(let i=0;i<7;i++){const x=330+i*70,h=(96+22*Math.sin(t*19+i*1.7))*size; o+=`<path d="M${x-28} 952 Q${x-26} ${952-h*.5} ${x} ${952-h} Q${x+26} ${952-h*.5} ${x+28} 952 Z" fill="${i%2?color:MUS}" stroke="${INK}" stroke-width="6"/>`;}
  return o;
}
function face(cx,cy,mood,t){                       // mood: ok | worry | shock
  const blink=(t%2.3)>2.15?0.15:1, e=mood==='shock'?30:20;
  const eye=x=>`<ellipse cx="${x}" cy="${cy}" rx="${e*.8}" ry="${e*blink}" fill="${INK}"/><circle cx="${x+6}" cy="${cy-8}" r="${blink<1?0:6}" fill="#fff"/>`;
  const m=mood==='ok'?`<path d="M${cx-34} ${cy+42} Q${cx} ${cy+82} ${cx+34} ${cy+42}" fill="none" ${S}/>`
    :mood==='worry'?`<path d="M${cx-34} ${cy+66} Q${cx} ${cy+36} ${cx+34} ${cy+66}" fill="none" ${S}/>`
    :`<ellipse cx="${cx}" cy="${cy+64}" rx="26" ry="34" fill="${INK}"/>`;
  const brow=mood==='ok'?'':`<path d="M${cx-98} ${cy-34} L${cx-52} ${cy-52} M${cx+98} ${cy-34} L${cx+52} ${cy-52}" ${S}/>`;
  return eye(cx-72)+eye(cx+72)+m+brow+`<circle cx="${cx-122}" cy="${cy+36}" r="20" fill="#F2A08B" opacity=".8"/><circle cx="${cx+122}" cy="${cy+36}" r="20" fill="#F2A08B" opacity=".8"/>`;
}
// 냄비: x 280~800, y 610~866. mood 를 주면 얼굴, level(0~1)을 주면 속이 보이는 냄비
function pot({mood,level,t=0,color=RED}={}){
  let o=`<rect x="196" y="672" width="100" height="44" rx="20" fill="${INK}"/><rect x="784" y="672" width="100" height="44" rx="20" fill="${INK}"/>`;
  const body='M280 610 H800 V800 Q800 866 734 866 H346 Q280 866 280 800 Z';
  if(level!==undefined){
    const y=866-256*level, w=i=>10*Math.sin(t*6+i);
    o+=`<path d="${body}" fill="#FFF9EC"/><clipPath id="pc"><path d="${body}"/></clipPath><g clip-path="url(#pc)"><path d="M270 ${y+w(0)} Q400 ${y+w(1)-14} 540 ${y+w(2)} T810 ${y+w(3)} V880 H270 Z" fill="#F0A24A"/>`;
    for(let i=0;i<14;i++){const k=(t*.9+i*.37)%1; o+=`<circle cx="${310+((i*97)%460)}" cy="${860-k*(256*level-10)}" r="${8+i%3*5}" fill="#FFE2B0" stroke="${INK}" stroke-width="4"/>`;}
    o+=`</g><path d="${body}" fill="none" ${S}/>`;
  } else o+=`<path d="${body}" fill="${color}" ${S}/><path d="M318 650 V780" stroke="#fff" stroke-opacity=".45" stroke-width="18" stroke-linecap="round"/>`;
  if(mood)o+=face(540,718,mood,t);
  return o+`<rect x="262" y="594" width="556" height="34" rx="16" fill="${STEEL}" ${S}/>`;
}
function lid(x=0,y=0,r=0){ return G(`<path d="M276 594 Q540 440 804 594 Z" fill="#DDE6EA" ${S}/><path d="M360 560 Q440 512 520 502" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/><circle cx="540" cy="494" r="30" fill="${INK}"/>`,x,y,r,1,804,594); }
function foam(a,t){                                  // a 0~1: 넘치는 정도
  if(a<=0)return ''; let c='';
  const n=17; for(let i=0;i<n;i++){const u=i/(n-1),x=285+u*510,r=(34+(i*13)%30)*a+4*Math.sin(t*9+i); c+=`<circle cx="${x}" cy="${600-26*a+6*Math.sin(t*7+i*2)}" r="${Math.max(2,r)}"/>`;}
  for(const [x,l] of [[290,230],[352,120],[470,170],[610,110],[720,190],[792,250]]){const L=l*clamp(a*1.3-.3); if(L>4)c+=`<rect x="${x-26}" y="600" width="52" height="${L}" rx="26"/>`;}
  return `<g fill="${INK}" stroke="${INK}" stroke-width="22">${c}</g><g fill="#FFF3D6">${c}</g>`;
}
function steam(n,t,x=540,y=560,spread=160,h=300){ let o='';
  for(let i=0;i<n;i++){const k=(t*.8+i/n)%1,xx=x+spread*(i/(n-1||1)-.5)+18*Math.sin(t*4+i*2),yy=y-k*h;
    o+=`<path d="M${xx} ${yy} q-34 -40 0 -80 t0 -80" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" opacity="${Math.sin(k*Math.PI)*.95}"/>`;}
  return o; }
function arrow(x,y,r,s=1,c=MUS){ return G(`<path d="M-90 -26 H20 V-70 L100 0 L20 70 V26 H-90 Z" fill="${c}" ${S}/>`,x,y,r,s); }
function txt(s,x,y,size,fill=INK,anchor='middle',weight=900){ return `<text x="${x}" y="${y}" font-family="Pretendard" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`; }
function burst(x,y,p){ if(p<=0||p>=1)return ''; let o=''; for(let i=0;i<10;i++){const a=i*Math.PI/5; const r1=90+240*p,r2=r1+70*(1-p); o+=`<path d="M${x+Math.cos(a)*r1} ${y+Math.sin(a)*r1*.6} L${x+Math.cos(a)*r2} ${y+Math.sin(a)*r2*.6}" ${S}/>`;} return o; }
function shake(inner,t,a){ return G(inner,a*Math.sin(t*47),a*.6*Math.sin(t*61)); }
// ── 욕실 (2026-12-21, 155 줄눈) : 가운데 타일 x 328~752, y 438~862 / 줄눈 폭 56 / 위 줄눈 y 410, 아래 줄눈 y 890
function bath({dirt=0,mood,t=0,wet=0,tile='#BFE3DE',grout='#F2EBDD'}={}){
  let o=`<rect y="-300" width="1080" height="2400" fill="${grout}"/>`, d='';
  for(let r=-2;r<4;r++)for(let c=-1;c<3;c++){const x=328+(c-0)*480,y=438+r*480;
    o+=`<rect x="${x}" y="${y}" width="424" height="424" rx="22" fill="${tile}" ${S}/><path d="M${x+40} ${y+130} V${y+64} Q${x+40} ${y+40} ${x+64} ${y+40} H${x+130}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="16" stroke-linecap="round"/>`;}
  if(dirt>0){for(let i=0;i<22;i++){const x=-10+i*52; for(const y of [410,890])d+=`<ellipse cx="${x}" cy="${y+(i*7)%13-6}" rx="${30+(i*11)%14}" ry="${15+(i*5)%8}"/>`;}
    for(const x of [300,780])for(let i=0;i<9;i++)d+=`<ellipse cx="${x+(i*7)%13-6}" cy="${440+i*52}" rx="${15+(i*5)%8}" ry="30"/>`;
    o+=`<g fill="#7A5B3A" opacity="${dirt}">${d}</g>`;}
  if(wet>0)for(let i=0;i<12;i++){const x=60+(i*173)%960,y=430+((i*211)%560)+30*((t*.8+i*.2)%1);o+=`<path d="M${x} ${y-24} Q${x+20} ${y+4} ${x} ${y+16} Q${x-20} ${y+4} ${x} ${y-24} Z" fill="#6FB6DC" opacity="${wet*.9}" stroke="${INK}" stroke-width="5"/>`;}
  return o+(mood?G(face(540,640,mood,t),0,0,0,1.15,540,650):'');
}
function wireBrush(x,y,r=0){ let b=''; for(let i=0;i<19;i++)b+=`<path d="M${-200+i*22} -80 L${-206+i*22.6} 0" stroke="${i%2?'#7C868D':'#4A4F55'}" stroke-width="10" stroke-linecap="round"/>`;
  return G(b+`<path d="M-226 -80 V-140 Q-226 -170 -196 -170 H196 Q226 -170 226 -140 V-80 Z" fill="#A5673F" ${S}/><path d="M-170 -128 H60" stroke="#fff" stroke-opacity=".4" stroke-width="12" stroke-linecap="round"/>`,x,y,r); }
function toothbrush(x,y,r=0){ let b=''; for(let i=0;i<7;i++)b+=`<rect x="${-66+i*20}" y="-56" width="17" height="56" rx="7" fill="${i%2?WHITE:'#9ED3EC'}" stroke="${INK}" stroke-width="5"/>`;
  return G(b+`<path d="M-80 -92 H70 Q120 -92 170 -104 L520 -150 Q560 -154 562 -124 Q562 -98 526 -94 L180 -54 H-80 Q-100 -56 -100 -74 Q-100 -92 -80 -92 Z" fill="${MUS}" ${S}/>`,x,y,r); }
function sparkle(x,y,s,c=WHITE){ return G(`<path d="M0 -60 Q8 -8 60 0 Q8 8 0 60 Q-8 8 -60 0 Q-8 -8 0 -60 Z" fill="${c}" stroke="${INK}" stroke-width="7"/>`,x,y,0,Math.max(.001,s)); }
function bubbles(x0,x1,y,a,t){ if(a<=0)return ''; let c=''; const n=Math.round((x1-x0)/44); for(let i=0;i<=n;i++)c+=`<circle cx="${x0+i*(x1-x0)/n}" cy="${y+10*Math.sin(i*2.1+t*3)}" r="${(34+(i*13)%16)*a}"/>`;
  return `<g fill="${INK}" stroke="${INK}" stroke-width="20">${c}</g><g fill="${WHITE}">${c}</g>`; }
function bottle(label,color,x,y,r=0,s=1){ return G(`<rect x="-40" y="-250" width="80" height="60" rx="12" fill="${INK}"/><path d="M-50 -190 H50 Q110 -160 110 -90 V170 Q110 200 80 200 H-80 Q-110 200 -110 170 V-90 Q-110 -160 -50 -190 Z" fill="${color}" ${S}/><rect x="-92" y="-60" width="184" height="150" rx="14" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>`+label.map((l,i)=>txt(l,0,(label.length>1?2:34)+i*64,label.length>1?54:66)).join(''),x,y,r,s); }
// ── 빨래 (2026-12-22, 158 흰 양말) : 양말·대야·고무장갑·세탁기·시계·빨래솔
// 양말: 가운데 (0,0) 기준 발목 x -90~90 y -260~60, 발끝 x 290 / dirt 0~1 누런 때 / hole 0~1 구멍
function sock({x=540,y=620,r=0,s=1,mood,t=0,dirt=0,hole=0,color=WHITE}={}){
  const body='M-90 -260 H90 V40 Q90 70 120 80 H220 Q290 90 290 160 Q290 230 220 230 H-20 Q-90 230 -90 160 Z';
  let o=`<path d="${body}" fill="${color}" ${S}/><path d="M-90 -200 H90" ${S}/>`;
  for(let i=0;i<5;i++)o+=`<path d="M${-60+i*30} -250 V-210" stroke="${INK}" stroke-width="6" stroke-opacity=".35" stroke-linecap="round"/>`;
  o+=`<path d="M200 82 Q232 160 200 230" fill="none" stroke="${INK}" stroke-width="7" stroke-opacity=".3"/><path d="M-90 150 Q-40 150 -30 230" fill="none" stroke="${INK}" stroke-width="7" stroke-opacity=".3"/>`;
  if(dirt>0)o+=`<g fill="#D9B44A" opacity="${dirt*.85}"><ellipse cx="150" cy="200" rx="110" ry="26"/><ellipse cx="-40" cy="196" rx="44" ry="28"/><ellipse cx="240" cy="170" rx="34" ry="40"/></g>`;
  if(hole>0){let h='';for(let i=0;i<12;i++){const a=i*Math.PI/6,rr=(i%2?34:46)*hole;h+=`${i?'L':'M'}${-30+Math.cos(a)*rr} ${190+Math.sin(a)*rr*.7}`;}
    o+=`<path d="${h}Z" fill="${INK}"/>`;for(let i=0;i<6;i++){const a=i*1.05;o+=`<path d="M${-30+Math.cos(a)*44*hole} ${190+Math.sin(a)*31*hole} q${Math.cos(a)*26} ${10+Math.sin(a)*20} ${Math.cos(a)*44} ${Math.sin(a)*44}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;}}
  if(mood)o+=G(face(0,-90,mood,t),0,0,0,.62,0,-90);
  return G(o,x,y,r,s);
}
// 대야: 테두리 가운데 (540, top), 너비 720 / water 0~1 물 높이
function basin({top=760,water=0,t=0,color='#7DB7D6',inner=''}={}){
  const wy=top+150-130*water, w=i=>6*Math.sin(t*5+i);
  let o=`<path d="M190 ${top} L270 ${top+200} Q276 ${top+214} 296 ${top+214} H784 Q804 ${top+214} 810 ${top+200} L890 ${top} Z" fill="${color}" ${S}/>`;
  o+=`<ellipse cx="540" cy="${top}" rx="350" ry="66" fill="#5D9CC0" ${S}/>`;
  if(water>0)o+=`<path d="M${200+40*(1-water)} ${top+4} Q370 ${top+56+w(1)} 540 ${top+62} T${880-40*(1-water)} ${top+4} Q710 ${top-50+w(2)} 540 ${top-54} T${200+40*(1-water)} ${top+4} Z" fill="#BFE6F7" stroke="${INK}" stroke-width="6" opacity="${.35+.65*water}"/>`;
  return o+inner+`<path d="M190 ${top} Q540 ${top+150} 890 ${top}" fill="none" ${S}/>`;
}
function glove(x,y,r=0,s=1,c='#F4C430'){ let f='';
  [[-66,-210,120],[-22,-236,140],[22,-232,136],[66,-200,112]].forEach(([fx,fy,h])=>f+=`<rect x="${fx-22}" y="${fy}" width="44" height="${h+40}" rx="22" fill="${c}" ${S}/>`);
  return G(f+`<path d="M-92 -90 Q-150 -170 -186 -140 Q-200 -110 -150 -40 L-96 20 Z" fill="${c}" ${S}/><path d="M-96 -110 H96 V60 Q96 110 46 110 H-46 Q-96 110 -96 60 Z" fill="${c}" ${S}/><rect x="-84" y="110" width="168" height="180" rx="16" fill="${c}" ${S}/><path d="M-84 160 H84" ${S} stroke-opacity=".4"/>`,x,y,r,s); }
function washer(x=540,y=650,t=0,inner=''){
  return G(`<rect x="-270" y="-300" width="540" height="600" rx="40" fill="#F4F6F7" ${S}/><path d="M-270 -190 H270" ${S}/><circle cx="-180" cy="-245" r="24" fill="${MUS}" ${S}/><rect x="40" y="-266" width="170" height="42" rx="14" fill="#9ED3EC" ${S}/><circle cy="60" r="200" fill="#DDE6EA" ${S}/><clipPath id="wd"><circle cy="60" r="160"/></clipPath><circle cy="60" r="160" fill="#8CCBEA"/><g clip-path="url(#wd)">${inner}</g><circle cy="60" r="160" fill="none" ${S}/><path d="M-90 -40 Q-40 -80 20 -86" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".8"/>`,x,y);
}
function clock(x,y,p,s=1,label=''){ return G(`<circle r="170" fill="${WHITE}" ${S}/><path d="M0 0 L0 0 A150 150 0 ${p>.5?1:0} 1 ${150*Math.sin(p*2*Math.PI)} ${-150*Math.cos(p*2*Math.PI)} Z" fill="${MUS}" opacity=".75" transform="translate(0 0)"/><path d="M0 0 V-130" ${S} transform="rotate(${360*p})"/><path d="M0 0 H70" ${S}/><circle r="14" fill="${INK}"/>`+(label?txt(label,0,250,96):''),x,y,0,s); }
function scrubBrush(x,y,r=0){ let b=''; for(let i=0;i<17;i++)b+=`<path d="M${-176+i*22} -70 L${-180+i*22.5} 0" stroke="${i%2?'#FFFFFF':'#E8E1D3'}" stroke-width="12" stroke-linecap="round"/>`;
  return G(`<g stroke="${INK}" stroke-width="22" stroke-linecap="round">`+b.replace(/stroke="#[^"]+" stroke-width="12"/g,'')+`</g>`+b+`<path d="M-200 -70 V-130 Q-200 -160 -170 -160 H170 Q200 -160 200 -130 V-70 Z" fill="#C98A55" ${S}/><path d="M-150 -120 H40" stroke="#fff" stroke-opacity=".4" stroke-width="12" stroke-linecap="round"/>`,x,y,r); }
// ── 간식 보관 (2026-12-23, 153 과자 보관) : 과자 봉지·과자·집게·밀폐 용기·실링기·김·방습제·지퍼백·냉동실·눈송이·습기 방울
// 과자 봉지: 가운데 (0,0), x -215~215 y -260~260 / fold 0~1 입구 접힘 / sealed 0~1 실링 줄
function snackBag({x=540,y=620,r=0,s=1,mood,t=0,fold=0,sealed=0,color='#E8A33D',label='과자'}={}){
  const top=-260+150*fold;
  let o=`<path d="M-200 ${top} H200 L215 230 Q215 260 185 260 H-185 Q-215 260 -215 230 Z" fill="${color}" ${S}/>`;
  if(fold<0.05){let z='';for(let i=0;i<=20;i++)z+=`${i?'L':'M'}${-200+i*20} ${top+(i%2?14:0)}`;o+=`<path d="${z}" fill="none" stroke="${INK}" stroke-width="6"/>`;}
  else for(let i=0;i<3;i++)if(fold>i/3+.02)o+=`<rect x="-206" y="${top+i*34}" width="412" height="34" rx="8" fill="#C9822A" stroke="${INK}" stroke-width="7"/>`;
  if(sealed>0)o+=`<rect x="-200" y="${top+18}" width="${400*sealed}" height="22" fill="#fff" fill-opacity=".7" stroke="${INK}" stroke-width="5"/>`;
  o+=`<path d="M-160 ${top+70} V200" stroke="#fff" stroke-opacity=".4" stroke-width="22" stroke-linecap="round"/>`;
  o+=`<rect x="-120" y="120" width="240" height="90" rx="40" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>`+txt(label,0,182,58);
  if(mood)o+=G(face(0,-10,mood,t),0,0,0,.75,0,-10);
  return G(o,x,y,r,s);
}
function chip(x,y,r=0,s=1,soggy=0){ const d=70*soggy, c=soggy>.5?'#CDAE5C':'#F7D774';
  return G(`<path d="M-60 ${d} Q-30 -40 0 -20 Q30 -40 60 ${d} Q30 40 0 20 Q-30 40 -60 ${d} Z" fill="${c}" stroke="${INK}" stroke-width="7"/><circle cx="-14" cy="0" r="5" fill="#C9822A"/><circle cx="18" cy="4" r="4" fill="#C9822A"/>`,x,y,r,s); }
function clip(x,y,r=0,s=1,c='#3E8FD0'){ return G(`<rect x="-160" y="-36" width="320" height="72" rx="22" fill="${c}" ${S}/><path d="M-140 0 H140" stroke="${INK}" stroke-width="6"/><rect x="140" y="-54" width="56" height="108" rx="18" fill="${c}" ${S}/>`,x,y,r,s); }
// 밀폐 용기: 가운데 (0,0) x -260~260 y -150~150 / lid 0 닫힘 ~ 1 열림 / inner 는 용기 안 그림
function box(x,y,lid=0,inner='',s=1){
  return G(inner+`<rect x="-260" y="-150" width="520" height="300" rx="34" fill="#DFF1F8" fill-opacity=".5" ${S}/><path d="M-220 -110 V100" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".8"/>`
    +G(`<rect x="-285" y="-206" width="570" height="62" rx="24" fill="${BLUE}" ${S}/><rect x="-300" y="-170" width="60" height="40" rx="12" fill="${BLUE}" ${S}/><rect x="240" y="-170" width="60" height="40" rx="12" fill="${BLUE}" ${S}/>`,-60*lid,-230*lid,-14*lid),x,y,0,s);
}
// 미니 실링기: 경첩은 오른쪽 끝 / open 0~1 위 손잡이 열림 / hot 0~1 열선 빨갛게
function sealer(x,y,r=0,s=1,open=0,hot=0){
  let heat='';if(hot>0)for(let i=0;i<4;i++)heat+=`<path d="M${-120+i*70} -24 q-16 -30 0 -60 t0 -60" fill="none" stroke="${RED}" stroke-width="9" stroke-linecap="round" opacity="${hot*(open>.3?1:0)}"/>`;
  return G(`<rect x="-240" y="0" width="480" height="76" rx="32" fill="#F4F6F7" ${S}/><rect x="-170" y="-10" width="280" height="22" rx="10" fill="${hot>0?RED:'#9AA3A8'}" stroke="${INK}" stroke-width="6"/>`+heat
    +G(`<rect x="-240" y="-80" width="480" height="76" rx="32" fill="${MUS}" ${S}/><rect x="-150" y="-62" width="160" height="16" rx="8" fill="#fff" opacity=".6"/>`,0,0,24*open,1,230,-4),x,y,r,s);
}
function gim(x,y,r=0,s=1){ let o='';for(let i=2;i>=0;i--)o+=`<rect x="${-170+i*14}" y="${-120-i*14}" width="340" height="240" rx="10" fill="${i?'#2E4D3B':'#1F3B2C'}" ${S}/>`;
  return G(o+`<path d="M-130 -80 L-40 -100 M-120 -40 L-60 -52" stroke="#6E8F7A" stroke-width="10" stroke-linecap="round"/>`,x,y,r,s); }
function packet(x,y,r=0,s=1){ return G(`<rect x="-80" y="-56" width="160" height="112" rx="12" fill="${WHITE}" ${S}/><rect x="-62" y="-40" width="124" height="80" rx="8" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/>`+txt('방습제',0,14,36),x,y,r,s); }
function zipbag(x,y,r=0,s=1,inner=''){ return G(inner+`<rect x="-240" y="-200" width="480" height="400" rx="20" fill="#EAF6FB" fill-opacity=".5" ${S}/><path d="M-230 -160 H230" stroke="#3E8FD0" stroke-width="18"/><rect x="150" y="-182" width="56" height="44" rx="10" fill="#3E8FD0" ${S}/>`,x,y,r,s); }
function snow(x,y,s=1){ return G(`<path d="M0 -40 V40 M-35 -20 L35 20 M-35 20 L35 -20" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M0 -40 V40 M-35 -20 L35 20 M-35 20 L35 -20" stroke="#5D9CC0" stroke-width="4" stroke-linecap="round"/>`,x,y,0,s); }
// 냉동실: 가운데 (x,y), 폭 600 높이 640 / open 0~1 문 열림(왼쪽 경첩)
function freezer(x,y,open=0,inner=''){ const w=600*(1-.82*open);
  return G(`<rect x="-300" y="-320" width="600" height="640" rx="30" fill="#EEF3F5" ${S}/><rect x="-260" y="-280" width="520" height="560" rx="18" fill="#BFE3F2" ${S}/><path d="M-260 60 H260" ${S} stroke-opacity=".5"/>`+inner
    +`<rect x="-300" y="-320" width="${w}" height="640" rx="30" fill="#F7FAFB" ${S}/><rect x="${-300+w-60}" y="-140" width="22" height="200" rx="11" fill="${STEEL}" ${S} opacity="${w>120?1:0}"/>`,x,y); }
function drops(t,x0,y0,x1,y1,n=8,c='#4FA3D1'){ let o='';for(let i=0;i<n;i++){const k=(t*.9+i/n)%1;const x=lerp(x0,x1,k)+30*Math.sin(i*2.1+t*3),y=lerp(y0,y1,k)+40*Math.sin(i*1.3);
  o+=G(`<path d="M0 -34 Q26 0 0 22 Q-26 0 0 -34 Z" fill="${c}" stroke="${INK}" stroke-width="5"/>`,x,y,0,.8+.4*(i%3)/2);}return o; }
// 만두 (2026-12-24): 반달 모양, (x,y) 가운데, mood 얼굴, tear 0~1 찢어짐(소가 삐져나옴)
function dumpling({x=540,y=620,r=0,s=1,mood,t=0,tear=0,frost=0}={}){
  let pl='';for(let i=0;i<6;i++){const a=Math.PI*(.18+.64*i/5);pl+=`<path d="M${-150*Math.cos(a)} ${-120*Math.sin(a)+14} q${10} ${30} ${-6} ${46}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;}
  const tr=tear>0?`<path d="M30 ${-60} l${30*tear} ${26*tear} l${-18*tear} ${24*tear} l${34*tear} ${30*tear}" fill="none" ${S}/>`+G(`<circle r="26" fill="#C9433A" ${S}/><circle cx="34" cy="20" r="20" fill="#5E9E4A" ${S}/>`,80,-10+60*tear,0,tear+.001):'';
  const body=`<path d="M-170 40 Q-170 -130 0 -140 Q170 -130 170 40 Q0 76 -170 40 Z" fill="${frost?'#F1F7FA':'#FBF3E2'}" ${S}/>`+pl+tr;
  const f=mood?G(face(0,-10,mood,t),0,0,0,.52,0,-10):'';
  const fr=frost?`<path d="M-120 -60 l14 0 M-113 -67 l0 14" stroke="#5D9CC0" stroke-width="6" stroke-linecap="round"/><path d="M110 -40 l14 0 M117 -47 l0 14" stroke="#5D9CC0" stroke-width="6" stroke-linecap="round"/>`:'';
  return G(body+f+fr,x,y,r,s);
}
// 식탁 장면 배경: 벽 + 원근 식탁(y 560~980)
function diningTable(wall='#F3DDB0',wood='#C98B5A'){
  return `<rect width="1080" height="1920" fill="${wall}"/><rect y="980" width="1080" height="940" fill="#8C5A3C"/><path d="M90 560 H990 L1080 980 H0 Z" fill="${wood}" ${S}/><path d="M0 980 H1080 V1030 H0 Z" fill="#9C6440" ${S}/>`;
}
// 매트: 둥근 사각, (x,y) 가운데, lift 0~1 들어 올림(기울어짐)
function mat(x=540,y=780,w=720,h=300,r=0,s=1,c='#9ED3EC'){ return G(`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="40" fill="${c}" ${S}/><rect x="${-w/2+30}" y="${-h/2+30}" width="${w-60}" height="${h-60}" rx="26" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="26 18"/>`,x,y,r,s); }
// 밀가루 구름: p 0~1 퍼짐
function flourCloud(x,y,p,t=0){ if(p<=0)return ''; let o='';for(let i=0;i<11;i++){const a=i*0.571+.3,d=(60+i%4*40)*p;o+=`<circle cx="${x+Math.cos(a)*d*2.2}" cy="${y+Math.sin(a)*d*.9-60*p}" r="${(50+i%3*22)*(.4+p*.8)}" fill="#FFFFFF" stroke="${INK}" stroke-width="6" opacity="${.95-.25*p}"/>`;}return o; }
// ── 전기 안전 (2026-12-25) ──
// 거실 배경: 벽(y<980) + 걸레받이 + 바닥
function room(wall='#E9DCC4',floor='#B98A5E'){
  return `<rect width="1080" height="1920" fill="${wall}"/><rect y="900" width="1080" height="1020" fill="${floor}"/><rect y="880" width="1080" height="34" fill="#F7F2E8" ${S}/>`;
}
// 벽 콘센트: (x,y) 가운데, 둥근 구멍 2개. mood 얼굴(작게)
function outlet(x,y,s=1,mood,t=0){
  const f=mood?G(face(0,-150,mood,t),0,0,0,.45,0,-150):'';
  return G(`<rect x="-110" y="-130" width="220" height="260" rx="34" fill="${WHITE}" ${S}/><circle r="70" fill="#EEE8DD" stroke="${INK}" stroke-width="8"/><circle cx="-28" r="13" fill="${INK}"/><circle cx="28" r="13" fill="${INK}"/>`+f,x,y,0,s);
}
// 멀티탭: (x,y) 가운데, 길이 520. hot 0~1 빨개짐+열기, n 구멍 수, mood 얼굴
function powerStrip({x=540,y=800,r=0,s=1,hot=0,mood,t=0,cord=true}={}){
  const c=hot>0?`rgb(${255},${Math.round(255-130*hot)},${Math.round(255-150*hot)})`:WHITE;
  let h='';for(let i=0;i<4;i++){const cx=-180+i*120;h+=`<circle cx="${cx}" cy="0" r="40" fill="#EEE8DD" stroke="${INK}" stroke-width="6"/><circle cx="${cx-14}" cy="0" r="7" fill="${INK}"/><circle cx="${cx+14}" cy="0" r="7" fill="${INK}"/>`;}
  const cd=cord?`<path d="M260 0 Q340 0 360 60 T420 160" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>`:'';
  let w='';if(hot>.2)for(let i=0;i<3;i++){const k=(t*1.2+i/3)%1;w+=`<path d="M${-140+i*140} ${-80-k*120} q20 -20 0 -40 q-20 -20 0 -40" fill="none" stroke="${RED}" stroke-width="9" stroke-linecap="round" opacity="${hot*(1-k)}"/>`;}
  const f=mood?G(face(0,-150,mood,t),0,0,0,.5,0,-150):'';
  return G(cd+`<rect x="-260" y="-70" width="520" height="140" rx="40" fill="${c}" ${S}/>`+h+w+f,x,y,r,s);
}
// 플러그: (x,y) = 몸통 가운데, 핀은 위쪽(-y). dust 0~1 핀 사이 먼지
function plug(x,y,r=0,s=1,dust=0,cordLen=260){
  const d=dust>0?`<g opacity="${dust}"><ellipse cx="0" cy="-92" rx="34" ry="16" fill="#9A958C" stroke="${INK}" stroke-width="5"/><ellipse cx="-22" cy="-108" rx="16" ry="10" fill="#B3ADA2"/><ellipse cx="20" cy="-104" rx="14" ry="9" fill="#B3ADA2"/></g>`:'';
  return G(`<path d="M0 70 V${70+cordLen}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><rect x="-30" y="-150" width="16" height="74" rx="8" fill="${STEEL}" stroke="${INK}" stroke-width="6"/><rect x="14" y="-150" width="16" height="74" rx="8" fill="${STEEL}" stroke="${INK}" stroke-width="6"/><path d="M-70 -80 H70 V40 Q70 74 36 74 H-36 Q-70 74 -70 40 Z" fill="#F7F2E8" ${S}/>`+d,x,y,r,s);
}
// 전기히터: (x,y) 가운데 몸통 400x460. on 0~1 주황 불빛, mood 얼굴
function heater({x=540,y=640,s=1,on=1,mood,t=0}={}){
  let b='';for(let i=0;i<4;i++)b+=`<rect x="-140" y="${-150+i*70}" width="280" height="30" rx="15" fill="${on>0?'#F06A2B':'#8D8D8D'}" opacity="${.4+.6*on*(.8+.2*Math.sin(t*9+i))}" stroke="${INK}" stroke-width="6"/>`;
  const f=mood?G(face(0,170,mood,t),0,0,0,.42,0,170):'';
  return G(`<rect x="-200" y="-230" width="400" height="460" rx="50" fill="#DCE3E7" ${S}/><rect x="-170" y="-190" width="340" height="300" rx="24" fill="#4A4F55" ${S}/>`+b+`<rect x="-160" y="230" width="60" height="40" rx="10" fill="${INK}"/><rect x="100" y="230" width="60" height="40" rx="10" fill="${INK}"/>`+f,x,y,0,s);
}
// 불꽃 튐: (x,y), p 0~1
function sparks(x,y,p,t=0){ if(p<=0)return ''; let o='';for(let i=0;i<9;i++){const a=i*0.7+t*3,d=40+120*p*(.6+.4*((i*37)%10)/10);
  o+=G(`<path d="M0 -22 L8 -6 L24 0 L8 6 L0 22 L-8 6 L-24 0 L-8 -6 Z" fill="${i%2?MUS:'#FFD54A'}" stroke="${INK}" stroke-width="4"/>`,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,0,1.2*(1-p*.5));}return o; }
// 연기: p 0~1 진하기
function smoke(x,y,p,t=0){ if(p<=0)return ''; let o='';for(let i=0;i<6;i++){const k=(t*.7+i/6)%1;o+=`<circle cx="${x+40*Math.sin(t*2+i)}" cy="${y-k*260}" r="${30+k*60}" fill="#8A8A8A" opacity="${p*.55*(1-k)}"/>`;}return o; }
// 빨간 X 도장
function bigX(x,y,p){ if(p<=0)return ''; return G(`<path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${INK}" stroke-width="64" stroke-linecap="round"/><path d="M-150 -150 L150 150 M150 -150 L-150 150" stroke="${RED}" stroke-width="40" stroke-linecap="round"/>`,x,y,0,back(p)+.001); }
// 초록 동그라미 체크
function okCheck(x,y,p,s=1){ if(p<=0)return ''; return G(`<circle r="110" fill="#5E9E4A" ${S}/><path d="M-50 0 L-12 40 L56 -40" fill="none" stroke="${WHITE}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`,x,y,0,(back(p)+.001)*s); }
// 소화기(일반 그림): (x,y) 몸통 가운데
function extinguisher(x,y,r=0,s=1,mood,t=0){
  const f=mood?G(face(0,20,mood,t),0,0,0,.5,0,20):'';
  return G(`<path d="M-30 -230 H40 L80 -200 H-30 Z" fill="${INK}"/><path d="M40 -215 Q130 -210 140 -120 L150 0" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><rect x="-26" y="-270" width="52" height="60" rx="10" fill="${STEEL}" ${S}/><rect x="-110" y="-200" width="220" height="440" rx="70" fill="${RED}" ${S}/><rect x="-80" y="-60" width="160" height="120" rx="14" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>`+f,x,y,r,s); }
// 천(걸레): (x,y), 흔들림
function cloth(x,y,r=0,s=1,c='#9ED3EC'){ return G(`<path d="M-120 -70 Q-60 -100 0 -76 Q70 -100 120 -66 L110 70 Q50 96 0 74 Q-60 96 -114 70 Z" fill="${c}" ${S}/><path d="M-80 -30 Q0 -10 80 -30 M-80 20 Q0 40 80 20" fill="none" stroke="${INK}" stroke-width="5" stroke-opacity=".4"/>`,x,y,r,s); }
// 159 건조기: 먼지 뭉치·먼지 필터·건조기(문 유리에 얼굴, 위 판에 필터 자리)
function fluffBlob(x,y,s=1,c='#A39C92'){ if(s<=0)return ''; return G(`<path d="M-90 20 Q-110 -30 -60 -40 Q-50 -80 0 -70 Q40 -95 70 -50 Q115 -40 100 10 Q110 50 60 50 Q20 75 -20 55 Q-80 70 -90 20 Z" fill="${c}" ${S}/><path d="M-50 0 Q-20 -15 10 0 M20 20 Q45 10 65 25" fill="none" stroke="#7E776D" stroke-width="7" stroke-linecap="round"/>`,x,y,0,s); }
function lintFilter(x,y,r=0,s=1,fluff=0,wet=0){
  let mesh=''; for(let i=-80;i<=80;i+=32)mesh+=`<path d="M${i} -125 V125" stroke="#C9D3D8" stroke-width="6"/>`; for(let j=-110;j<=110;j+=32)mesh+=`<path d="M-95 ${j} H95" stroke="#C9D3D8" stroke-width="6"/>`;
  const f=fluff>0?fluffBlob(0,-10,.6+fluff*.7)+(fluff>.5?fluffBlob(-30,70,.5*fluff)+fluffBlob(40,-80,.45*fluff):''):'';
  const d=wet>0?`<g opacity="${wet}"><path d="M-40 150 Q-40 175 -52 190 Q-40 205 -28 190 Q-40 175 -40 150 Z" fill="#4FA3D1" ${S} stroke-width="6"/><path d="M45 150 Q45 172 35 186 Q45 200 56 186 Q45 172 45 150 Z" fill="#4FA3D1" ${S} stroke-width="6"/></g>`:'';
  return G(`<rect x="-120" y="-160" width="240" height="320" rx="26" fill="${WHITE}" ${S}/><rect x="-60" y="-200" width="120" height="52" rx="18" fill="${MUS}" ${S}/>`+mesh+`<rect x="-100" y="-130" width="200" height="260" rx="14" fill="none" stroke="${INK}" stroke-width="8"/>`+f+d,x,y,r,s);
}
function dryer({x=540,y=650,s=1,mood='ok',t=0,fluff=0,slot='in',hot=0}={}){
  const sl=slot==='empty'?`<rect x="-230" y="-276" width="200" height="56" rx="12" fill="#3A3A3A" ${S}/>`:`<rect x="-230" y="-276" width="200" height="56" rx="12" fill="${WHITE}" ${S}/><rect x="-170" y="-262" width="80" height="26" rx="10" fill="${MUS}" ${S} stroke-width="6"/>`;
  const fl=fluff>0?fluffBlob(-130,-260,.35+fluff*.55)+(fluff>.4?fluffBlob(-60,-300,.3*fluff)+fluffBlob(-200,-300,.32*fluff):''):'';
  const glass=hot>0?`<circle cy="60" r="160" fill="${RED}" opacity="${.45*hot}"/>`:'';
  return G(`<rect x="-270" y="-300" width="540" height="600" rx="40" fill="#F4F6F7" ${S}/><path d="M-270 -200 H270" ${S}/><circle cx="200" cy="-250" r="24" fill="${RED}" ${S}/><rect x="60" y="-266" width="100" height="32" rx="12" fill="#9ED3EC" ${S}/>`+sl+fl
   +`<circle cy="60" r="200" fill="#DDE6EA" ${S}/><circle cy="60" r="160" fill="#CFE3EE"/>`+glass+face(0,40,mood,t)+`<circle cy="60" r="160" fill="none" ${S}/>`,x,y,0,s);
}
// 163 리모컨: 리모컨(위에 얼굴, 버튼, 손때)·건전지·물티슈·분무기·면봉·이쑤시개·촛불
function remote({x=540,y=640,s=1,r=0,mood='ok',t=0,dirt=0}={}){
  let b='';for(let i=0;i<9;i++){const bx=-62+(i%3)*62,by=110+Math.floor(i/3)*66;b+=`<rect x="${bx-24}" y="${by-20}" width="48" height="40" rx="14" fill="${i%3===1?'#9ED3EC':'#E6E2DA'}" stroke="${INK}" stroke-width="6"/>`;}
  let d='';if(dirt>0)[[-50,-20],[40,30],[-60,140],[10,200],[60,250],[-20,90]].forEach(([dx,dy],i)=>{d+=`<ellipse cx="${dx}" cy="${dy}" rx="${26+i%3*8}" ry="${16+i%2*6}" fill="#7A5A3A" opacity="${.55*dirt}"/>`;});
  return G(`<rect x="-120" y="-320" width="240" height="640" rx="90" fill="#4A4F55" ${S}/><circle cy="-262" r="26" fill="${RED}" stroke="${INK}" stroke-width="7"/><rect x="-96" y="-226" width="192" height="130" rx="40" fill="#F4F6F7" stroke="${INK}" stroke-width="7"/>`
   +G(face(0,-190,mood,t),0,0,0,.5,0,-190)+`<circle cy="-10" r="70" fill="#E6E2DA" stroke="${INK}" stroke-width="7"/><circle cy="-10" r="26" fill="${MUS}" stroke="${INK}" stroke-width="6"/>`+b+d,x,y,r,s);
}
function battery(x,y,r=0,s=1){ return G(`<rect x="-34" y="-110" width="68" height="220" rx="18" fill="${MUS}" ${S}/><rect x="-34" y="20" width="68" height="90" rx="18" fill="${INK}"/><rect x="-14" y="-132" width="28" height="22" rx="6" fill="${STEEL}" stroke="${INK}" stroke-width="6"/>`+txt('+',0,-40,60,INK),x,y,r,s); }
function wetWipe(x,y,r=0,s=1){ return G(`<path d="M-130 -90 Q-60 -120 10 -94 Q80 -120 130 -86 L120 90 Q60 116 0 94 Q-70 116 -124 90 Z" fill="${WHITE}" ${S}/>`+[[-60,-40],[30,-30],[-20,30],[70,40],[-80,60]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="12" fill="#9ED3EC"/>`).join(''),x,y,r,s); }
function sprayBottle(x,y,r=0,s=1){ return G(`<path d="M-40 -200 H60 L110 -170 V-140 H-40 Z" fill="${INK}"/><path d="M-20 -140 V-80 M30 -140 V-80" ${S}/><path d="M-80 -80 H80 Q110 -40 110 10 V190 Q110 220 80 220 H-80 Q-110 220 -110 190 V10 Q-110 -40 -80 -80 Z" fill="#9ED3EC" fill-opacity=".85" ${S}/><path d="M-90 60 H90" stroke="#fff" stroke-width="10" stroke-opacity=".7"/>`,x,y,r,s); }
function swab(x,y,r=0,s=1){ return G(`<rect x="-10" y="-200" width="20" height="400" rx="10" fill="${WHITE}" stroke="${INK}" stroke-width="7"/><ellipse cy="-210" rx="30" ry="46" fill="${WHITE}" ${S}/><ellipse cy="210" rx="30" ry="46" fill="${WHITE}" ${S}/>`,x,y,r,s); }
function toothpick(x,y,r=0,s=1){ return G(`<path d="M0 -230 L14 -170 V170 L0 230 L-14 170 V-170 Z" fill="#E3C08A" ${S}/>`,x,y,r,s); }
function candle(x,y,t=0,s=1){ const f=1+.08*Math.sin(t*17); return G(`<rect x="-50" y="-120" width="100" height="240" rx="16" fill="${WHITE}" ${S}/><path d="M0 -120 V-150" ${S}/>`+G(`<path d="M0 -260 Q40 -200 30 -170 Q20 -140 0 -140 Q-20 -140 -30 -170 Q-40 -200 0 -260 Z" fill="${MUS}" stroke="${INK}" stroke-width="7"/><path d="M0 -210 Q16 -180 10 -165 Q0 -155 -10 -165 Q-16 -180 0 -210 Z" fill="#FFD54A"/>`,0,0,0,f,0,-150),x,y,0,s); }
// 164 레인지후드: 후드(덮개에 얼굴, 아래 필터 자리)·후드 필터(금속 결, 기름때, 변색)·열기 물결
// 후드: 가운데 x, 덮개 y 340~640 (s=1). filter 'in' | 'out'(빈 자리), heat 0~1 빨간 열기
function rangeHood({x=540,y=0,s=1,mood='ok',t=0,filter='in',heat=0,grease=0}={}){
  const slot=filter==='in'?`<rect x="-300" y="612" width="600" height="46" rx="10" fill="${STEEL}" ${S}/>`+[...Array(9)].map((_,i)=>`<path d="M${-270+i*68} 620 L${-240+i*68} 650" stroke="${INK}" stroke-width="5" stroke-opacity=".5"/>`).join('')
    :`<rect x="-300" y="612" width="600" height="46" rx="10" fill="#3A3A3A" ${S}/>`;
  const g=grease>0?[[-200,630],[-60,640],[90,628],[220,640]].map(([a,b],i)=>`<ellipse cx="${a}" cy="${b}" rx="${36+i%2*14}" ry="12" fill="#7A5A3A" opacity="${.8*grease}"/>`).join(''):'';
  let h='';if(heat>0)for(let i=0;i<4;i++){const k=(t*.8+i/4)%1,hx=-210+i*140;h+=`<path d="M${hx} ${780-k*90} q20 -30 0 -60 q-20 -30 0 -60" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" opacity="${heat*(1-k)}"/>`;}
  return G(`<rect x="-110" y="-20" width="220" height="380" fill="#D9DEE1" ${S}/><path d="M-250 340 H250 L370 610 H-370 Z" fill="#EEF1F2" ${S}/><path d="M-370 610 H370 V664 H-370 Z" fill="#D9DEE1" ${S}/>`+slot+g
    +G(face(0,470,mood,t),0,0,0,.62,0,470)+h,x,y,0,s);
}
// 후드 필터: 가운데 (0,0), x -210~210 y -140~140. grease 0~1 기름때, dark 0~1 변색(거뭇한 얼룩), mood 주면 작은 얼굴
function hoodFilter(x,y,r=0,s=1,{grease=0,dark=0,mood,t=0,shine=0}={}){
  let slat='';for(let i=-170;i<=170;i+=34)slat+=`<path d="M${i-14} -110 L${i+14} 110" stroke="#9AA5AC" stroke-width="9" stroke-linecap="round"/>`;
  const gr=grease>0?[[-120,-50,60],[40,-70,50],[130,40,64],[-60,60,56],[60,90,40]].map(([a,b,rr])=>`<ellipse cx="${a}" cy="${b}" rx="${rr}" ry="${rr*.7}" fill="#8A5A2B" opacity="${.75*grease}"/>`).join(''):'';
  const dk=dark>0?[[-120,30,80],[100,10,90],[0,80,60],[-30,-10,50]].map(([a,b,rr])=>`<ellipse cx="${a}" cy="${b}" rx="${rr}" ry="${rr*.75}" fill="#2A2E31" opacity="${.92*dark}"/>`).join(''):'';
  const fc=mood?`<rect x="-80" y="-128" width="160" height="92" rx="30" fill="${WHITE}" stroke="${INK}" stroke-width="6"/>`+G(face(0,-92,mood,t),0,0,0,.36,0,-92):'';
  const sh=shine>0?`<path d="M-160 -100 L-90 -100 L-150 100 L-220 100 Z" fill="#fff" opacity="${.5*shine}"/>`:'';
  return G(`<rect x="-210" y="-140" width="420" height="280" rx="22" fill="#C9D1D6" ${S}/><rect x="-180" y="-112" width="360" height="224" rx="10" fill="#B4BEC4" stroke="${INK}" stroke-width="7"/>`+slat+gr+dk+sh
    +`<rect x="-40" y="104" width="80" height="26" rx="10" fill="${INK}"/>`+fc,x,y,r,s);
}
// 165 스텐 싱크대: 싱크(앞면에 얼굴, 수전)·스펀지
// 싱크: 개수대 x 200~880 y 620~960 (s=1). stain 0~1 갈색 얼룩, spots 0~1 하얀 물때, scratch 0~1 흠집, shine 0~1, water 0~1 수전 물줄기
function sink({x=540,y=0,s=1,mood='ok',t=0,stain=0,spots=0,scratch=0,shine=0,water=0}={}){
  const st=stain>0?[[-200,780],[-40,860],[150,800],[60,720],[-140,900]].map(([a,b],i)=>`<ellipse cx="${a}" cy="${b}" rx="${44+i%3*16}" ry="${26+i%2*8}" fill="#9A5B2A" opacity="${.8*stain}"/>`).join(''):'';
  const sp=spots>0?[[-230,700],[-110,740],[10,690],[200,740],[260,880],[-250,860],[120,900]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="16" fill="#FFFFFF" stroke="#C9D1D6" stroke-width="4" opacity="${spots}"/>`).join(''):'';
  const sc=scratch>0?[[-220,700,-120,760],[-60,820,60,760],[120,880,240,820],[-180,880,-80,840]].map(([a,b,c,d])=>`<path d="M${a} ${b} L${c} ${d}" stroke="#6E777C" stroke-width="6" stroke-linecap="round" opacity="${scratch}"/>`).join(''):'';
  const sh=shine>0?`<path d="M-250 660 L-180 660 L-240 940 L-310 940 Z" fill="#fff" opacity="${.55*shine}"/>`:'';
  const w=water>0?`<path d="M316 450 Q${330-10*Math.sin(t*20)} 600 ${330-10*Math.sin(t*20)} 760 L346 760 Q340 600 344 450 Z" fill="#9ED3EC" opacity="${water}" stroke="${INK}" stroke-width="5"/>`:'';
  return G(`<rect x="-400" y="600" width="800" height="40" rx="12" fill="#D9DEE1" ${S}/><path d="M-340 630 H340 L300 940 Q296 965 270 965 H-270 Q-296 965 -300 940 Z" fill="#C9D1D6" ${S}/>`+st+sp+sc+sh
   +`<rect x="200" y="540" width="70" height="80" rx="14" fill="${STEEL}" ${S}/><path d="M235 540 V420 Q235 380 275 380 H300 Q330 380 330 410 V440" fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round"/><path d="M235 540 V420 Q235 380 275 380 H300 Q330 380 330 410 V440" fill="none" stroke="${STEEL}" stroke-width="24" stroke-linecap="round"/>`
   +w+G(face(0,790,mood,t),0,0,0,.6,0,790),x,y,0,s);
}
function sponge(x,y,r=0,s=1){ return G(`<rect x="-120" y="-60" width="240" height="70" rx="18" fill="#F4C430" ${S}/><rect x="-120" y="0" width="240" height="56" rx="16" fill="#5E9E4A" ${S}/>`+[[-70,-30],[0,-20],[60,-34],[-30,-40],[90,-18]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" fill="#D9A81E"/>`).join(''),x,y,r,s); }
// ── 옷장 (2026-12-29, 161 옷장 곰팡이): (x,y)=바닥 가운데, 몸통 폭 460·높이 560. open 0~1 문 열림, inner=안쪽(로컬 좌표, 봉 y -490), mold 0~1 왼쪽 곰팡이 점, wet 0~1 물방울
function wardrobe({x=540,y=900,s=1,open=0,mood,t=0,mold=0,wet=0,inner=''}={}){
  const W=230,H=560; let o=`<rect x="${-W-14}" y="${-H-34}" width="${2*W+28}" height="44" rx="12" fill="#A9744F" ${S}/><rect x="${-W}" y="${-H}" width="${2*W}" height="${H}" fill="#C98F62" ${S}/>`;
  o+=`<rect x="${-W+16}" y="${-H+16}" width="${2*W-32}" height="${H-32}" fill="#5E4231"/><path d="M${-W+30} ${-H+70} H${W-30}" stroke="${STEEL}" stroke-width="14" stroke-linecap="round"/>`+inner;
  const dw=W*(1-.86*open);
  if(dw>4){ o+=`<rect x="${-W}" y="${-H}" width="${dw}" height="${H}" fill="#D9A274" ${S}/><rect x="${W-dw}" y="${-H}" width="${dw}" height="${H}" fill="#D9A274" ${S}/>`;
    if(open<.3) o+=`<circle cx="-28" cy="${-H*.36}" r="12" fill="${INK}"/><circle cx="28" cy="${-H*.36}" r="12" fill="${INK}"/>`; }
  o+=`<rect x="${-W+20}" y="0" width="44" height="24" fill="${INK}"/><rect x="${W-64}" y="0" width="44" height="24" fill="${INK}"/>`;
  for(let i=0;i<14;i++){ if(i/14>=mold)break; o+=`<circle cx="${-W+26+(i*53)%120}" cy="${-H+60+(i*97)%460}" r="${12+i%3*9}" fill="#5F7254" opacity=".85"/><circle cx="${-W+44+(i*71)%110}" cy="${-H+90+(i*131)%430}" r="6" fill="#4A5A40"/>`; }
  if(wet>0) for(let i=0;i<5;i++) o+=G(`<path d="M0 -26 Q20 0 0 17 Q-20 0 0 -26 Z" fill="#4FA3D1" stroke="${INK}" stroke-width="5"/>`,-W+20+(i%2)*40,-H+100+i*95+((t*60+i*30)%40)*wet,0,wet);
  if(mood&&open<.3) o+=G(face(0,0,mood,t),0,-H*.62,0,.72);
  return G(o,x,y,0,s);
}
// 옷걸이 셔츠: (x,y)=옷걸이 고리 아래, 폭 280·길이 260. sq 가로 눌림, damp 0~1 덜 마름(얼룩+물방울)
function shirt(x,y,s=1,c='#9ED3EC',{mood,t=0,damp=0,sq=1}={}){
  let o=`<path d="M0 -6 Q0 -46 22 -46 Q42 -46 42 -28" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-104 32 L0 -8 L104 32" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`;
  let b=`<path d="M-42 0 L-112 40 L-142 122 L-98 138 L-80 98 L-80 262 H80 V98 L98 138 L142 122 L112 40 L42 0 Q0 30 -42 0 Z" fill="${c}" ${S}/>`;
  if(damp>0) b+=`<ellipse cx="-30" cy="170" rx="44" ry="56" fill="#3D6E8A" opacity="${.35*damp}"/><ellipse cx="40" cy="220" rx="34" ry="30" fill="#3D6E8A" opacity="${.35*damp}"/>`;
  if(mood) b+=G(face(0,0,mood,t),0,150,0,.42);
  o+=`<g transform="scale(${sq} 1)">${b}</g>`;
  if(damp>0) o+=drops(t,-40,270,40,380,Math.round(3*damp));
  return G(o,x,y,0,s);
}
// 제습제 통: (x,y)=바닥 가운데, 폭 200·높이 300. level 0~1 고인 물, mood 얼굴
function dehum(x,y,s=1,level=0,mood,t=0){
  let o=`<path d="M-100 -300 H100 V-20 Q100 0 80 0 H-80 Q-100 0 -100 -20 Z" fill="#EAF6FB" ${S}/>`;
  if(level>0){const h=260*level,w=6*Math.sin(t*5); o+=`<path d="M-88 ${-h+w} Q0 ${-h-12-w} 88 ${-h+w} V-22 Q88 -12 76 -12 H-76 Q-88 -12 -88 -22 Z" fill="#7DB7D6" opacity=".9"/>`;}
  o+=`<rect x="-112" y="-330" width="224" height="50" rx="12" fill="#3E8FD0" ${S}/><rect x="-70" y="-200" width="140" height="70" rx="10" fill="${WHITE}" stroke="${INK}" stroke-width="6"/>`+txt('제습제',0,-150,40);
  if(mood) o+=G(face(0,0,mood,t),0,-70,0,.42);
  return G(o,x,y,0,s);
}
// 해 뜬 창문: (x,y) 가운데, 300x360. open 0~1 오른쪽 창이 열림
function sunWindow(x,y,open=0,t=0){
  const sx=open*130; let o=`<rect x="-160" y="-190" width="320" height="380" rx="10" fill="#FFFFFF" ${S}/><rect x="-140" y="-170" width="280" height="340" fill="#BFE4F5"/>`;
  o+=G(`<circle r="54" fill="${MUS}" ${S}/>`+[0,1,2,3,4,5,6,7].map(i=>`<path d="M${Math.cos(i*Math.PI/4)*74} ${Math.sin(i*Math.PI/4)*74} L${Math.cos(i*Math.PI/4)*100} ${Math.sin(i*Math.PI/4)*100}" stroke="${MUS}" stroke-width="12" stroke-linecap="round"/>`).join(''),60,-80,t*40);
  o+=`<rect x="-140" y="-170" width="140" height="340" fill="#DFF2FA" fill-opacity=".55" stroke="${INK}" stroke-width="10"/><rect x="${0+sx}" y="-170" width="140" height="340" fill="#DFF2FA" fill-opacity=".55" stroke="${INK}" stroke-width="10"/>`;
  return G(o,x,y);
}
// 바람 줄: x0→x1 방향으로 흐르는 선 n개
function wind(t,x0,y0,x1,n=4,c=WHITE){ let o=''; for(let i=0;i<n;i++){const k=(t*.9+i/n)%1,x=lerp(x0,x1,k),y=y0+i*60+12*Math.sin(t*5+i); const d=x1<x0?1:-1;
  o+=`<path d="M${x} ${y} q${d*60} -24 ${d*120} 0 t${d*120} 0" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round" opacity="${Math.sin(k*Math.PI)}"/><path d="M${x} ${y} q${d*60} -24 ${d*120} 0 t${d*120} 0" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity="${Math.sin(k*Math.PI)}"/>`;} return o; }
// 차가운 바깥벽(왼쪽 띠 x 0~170): cold 0~1 파랗게 + 눈송이, wet 0~1 물방울이 흘러내림
function coldWall(cold=0,wet=0,t=0){
  let o=`<rect x="-20" y="-20" width="190" height="940" fill="#D8C7AC" ${S}/>`;
  if(cold>0) o+=`<rect x="0" y="0" width="160" height="900" fill="#A9D3EA" opacity="${.85*cold}"/>`+[[80,180],[60,420],[100,660]].map(([x,y])=>snow(x,y,cold*1.3)).join('');
  if(wet>0) o+=drops(t,90,120,90,860,Math.round(6*wet));
  return o;
}
// 냄새 줄(초록 물결): 상한 냄새·산패 표시. n줄, (x,y)에서 위로 h만큼
function stink(n,t,x=540,y=560,spread=160,h=260,c='#8DBB4C'){ let o='';
  for(let i=0;i<n;i++){const k=(t*.8+i/n)%1,xx=x+spread*(i/(n-1||1)-.5)+16*Math.sin(t*4+i*2),yy=y-k*h,a=Math.sin(k*Math.PI);
    o+=`<path d="M${xx} ${yy} q-30 -30 0 -60 t0 -60" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" opacity="${a}"/><path d="M${xx} ${yy} q-30 -30 0 -60 t0 -60" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" opacity="${a}"/>`;}
  return o; }
// 기름병 (2026-12-29, 162 들기름·참기름): bottle 에 얼굴·뿌연 정도(cloud 0~1)·뚜껑 열림(cap 0~1)
function oilBottle(label,color,x,y,s=1,{mood,t=0,cloud=0,r=0}={}){
  let o=bottle([label],color,0,0,0,1);
  if(cloud>0) o+=`<path d="M-100 100 H100 V170 Q100 192 80 192 H-80 Q-100 192 -100 170 Z" fill="#F4EEDD" opacity="${.85*cloud}"/><path d="M-100 -110 H100 V-70 H-100 Z" fill="#F4EEDD" opacity="${.7*cloud}"/>`;
  if(mood) o+=G(face(0,0,mood,t),0,138,0,.4);
  return G(o,x,y,r,s);
}
// 서늘한 수납장: (x,y) 가운데 480x520, open 0~1 문(왼쪽) 열림, inner 안쪽
function cupboard(x,y,open=1,inner=''){ const w=240*(1-.85*open);
  return G(`<rect x="-240" y="-260" width="480" height="520" rx="14" fill="#C98F62" ${S}/><rect x="-220" y="-240" width="440" height="480" fill="#6B4A36"/><path d="M-220 40 H220" stroke="#A9744F" stroke-width="16"/>`+inner
    +`<rect x="-240" y="-260" width="${w}" height="520" rx="14" fill="#D9A274" ${S}/>`,x,y); }
// 도마: 가운데 (x,y) 폭 760
function board(x=540,y=900){ return G(`<rect x="-380" y="-50" width="760" height="110" rx="26" fill="#D9A86C" ${S}/><path d="M-330 0 H300" stroke="${INK}" stroke-width="5" stroke-opacity=".25"/><circle cx="330" cy="5" r="18" fill="#8C5A3C" ${S}/>`,x,y); }
// 양파: 가운데 (x,y), cut 0~1 잘린 정도(오른쪽부터 썬 조각), cry 0~1 눈물, cold 0~1 서리, root 뿌리 강조
function onion({x=540,y=760,s=1,mood='ok',t=0,cut=0,cry=0,cold=0,root=0}={}){
  let o=`<path d="M0 -190 Q30 -150 24 -120 Q170 -90 180 30 Q180 160 0 170 Q-180 160 -180 30 Q-170 -90 -24 -120 Q-30 -150 0 -190 Z" fill="${cold>0?'#F1E6F5':'#E9C9EE'}" ${S}/>`
   +`<path d="M-60 -100 Q-110 20 -40 160 M60 -100 Q110 20 40 160 M0 -118 V168" fill="none" stroke="#B57CC0" stroke-width="7"/>`
   +`<path d="M-30 170 L-44 214 M0 172 L0 222 M30 170 L44 214" stroke="${root>0?RED:'#8C5A3C'}" stroke-width="${10+8*root}" stroke-linecap="round"/>`;
  if(root>0)o+=`<circle cx="0" cy="196" r="${70+10*Math.sin(t*8)}" fill="none" stroke="${RED}" stroke-width="10" stroke-dasharray="22 16" opacity="${root}"/>`;
  if(cold>0)for(let i=0;i<6;i++)o+=snow(-130+i*52,-40+((i*67)%150),.55*cold);
  o+=`<g transform="translate(0 -30) scale(.72)">${face(0,0,mood,t)}</g>`;
  if(cry>0)for(let i=0;i<2;i++){const k=(t*1.4+i*.5)%1;o+=[-52,52].map(ex=>`<path d="M${ex} ${-10+k*150} q14 22 0 32 q-14 -10 0 -32 Z" fill="#4FA3D1" stroke="${INK}" stroke-width="4" opacity="${cry*(1-k*.6)}"/>`).join('');}
  for(let i=0;i<Math.floor(cut*5);i++)o+=`<rect x="${200+i*34}" y="30" width="24" height="140" rx="10" fill="#F4E6F7" stroke="${INK}" stroke-width="6"/>`;
  return G(o,x,y,0,s);
}
// 칼: 손잡이 끝 기준 (x,y), 회전 r. dull=1 이면 날이 둥글고 이빨 빠짐
function knife(x,y,r=0,s=1,dull=0){ const edge=dull?`<path d="M40 30 Q120 46 200 38 Q260 44 330 26" fill="none" stroke="#7B858B" stroke-width="10" stroke-dasharray="26 14"/>`:`<path d="M40 30 L340 30" stroke="#FFFFFF" stroke-width="6"/>`;
  return G(`<rect x="-150" y="-24" width="180" height="52" rx="22" fill="#5B3A29" ${S}/><path d="M30 -30 H300 Q370 -20 380 30 H30 Z" fill="${STEEL}" ${S}/>`+edge,x,y,r,s); }
// 수동 다지기(뚜껑 있는 통): 가운데 (x,y), spin 날 회전
function chopper(x,y,s=1,spin=0,fill=0){ let bits='';for(let i=0;i<12;i++)bits+=`<rect x="${-120+(i*53)%240}" y="${120-((i*37)%90)}" width="26" height="18" rx="6" fill="#F4E6F7" stroke="${INK}" stroke-width="4" opacity="${fill}"/>`;
  return G(`<rect x="-170" y="-120" width="340" height="300" rx="40" fill="#E8F4FA" fill-opacity=".85" ${S}/>`+bits+G(`<path d="M0 0 L130 -20 L120 10 Z M0 0 L-130 20 L-120 -10 Z" fill="${STEEL}" stroke="${INK}" stroke-width="6"/>`,0,40,spin)+`<path d="M0 -120 V40" ${S}/><rect x="-190" y="-180" width="380" height="70" rx="30" fill="#5E9E4A" ${S}/><rect x="-40" y="-260" width="80" height="90" rx="20" fill="${MUS}" ${S}/>`,x,y,0,s); }
// 설거지 솔
function dishBrush(x,y,r=0,s=1){ let b='';for(let i=0;i<9;i++)b+=`<path d="M${-60+i*15} 60 L${-64+i*16} 110" stroke="${MUS}" stroke-width="10" stroke-linecap="round"/>`;
  return G(`<rect x="-24" y="-200" width="48" height="230" rx="22" fill="#7DB7D6" ${S}/><rect x="-80" y="20" width="160" height="50" rx="20" fill="${WHITE}" ${S}/>`+b,x,y,r,s); }
// 머그컵(157): 가운데 기준, 몸통 x -170~170 y -200~210. stain·scratch·paste 0~1
function mug(x,y,s=1,{mood,t=0,stain=0,scratch=0,paste=0,color=WHITE,r=0}={}){
  let o=`<path d="M160 -120 Q300 -120 300 0 Q300 120 160 120" fill="none" stroke="${INK}" stroke-width="60" stroke-linecap="round"/><path d="M160 -120 Q300 -120 300 0 Q300 120 160 120" fill="none" stroke="${color}" stroke-width="34" stroke-linecap="round"/>`;
  o+=`<path d="M-170 -200 H170 V140 Q170 210 100 210 H-100 Q-170 210 -170 140 Z" fill="${color}" ${S}/>`;
  if(stain>0)o+=`<g opacity="${stain}"><path d="M-160 -150 Q0 -118 160 -150" fill="none" stroke="#8B5A2B" stroke-width="26"/>`+[[-120,-40],[-40,-70],[70,-20],[130,-90]].map(([a,b])=>`<path d="M${a} -140 Q${a+8} ${(b-140)/2} ${a} ${b}" stroke="#9C6A3A" stroke-width="16" stroke-linecap="round" fill="none"/>`).join('')+`<circle cx="-90" cy="120" r="22" fill="#A97543"/><circle cx="110" cy="150" r="16" fill="#A97543"/></g>`;
  if(scratch>0)o+=`<g opacity="${scratch}" stroke="#7C868D" stroke-width="7" stroke-linecap="round">`+[[-140,40,-50,0],[-110,90,-10,50],[20,70,120,30],[40,140,140,100]].map(([a,b,c,d])=>`<path d="M${a} ${b} L${c} ${d}"/>`).join('')+`</g>`;
  if(paste>0)o+=G(`<path d="M-120 -130 Q-150 -170 -90 -165 Q-40 -195 10 -160 Q70 -190 110 -150 Q160 -140 130 -100 Q150 -60 90 -70 Q30 -50 -20 -80 Q-90 -60 -110 -95 Q-160 -100 -120 -130 Z" fill="#FBFBF5" stroke="#C9C2B0" stroke-width="6"/>`,0,0,0,paste+.001);
  o+=`<ellipse cx="0" cy="-200" rx="170" ry="34" fill="#6B3A1E" ${S}/>`;
  if(mood)o+=G(face(0,40,mood,t),0,0,0,.85);
  return G(o,x,y,r,s);
}
// 베이킹소다 상자(일반 명칭 글자만)
function sodaBox(x,y,r=0,s=1){ return G(`<rect x="-120" y="-170" width="240" height="320" rx="18" fill="#FFFFFF" ${S}/><rect x="-120" y="-60" width="240" height="110" fill="${BLUE}" stroke="${INK}" stroke-width="8"/>`+txt('베이킹',0,-10,54)+txt('소다',0,44,54),x,y,r,s); }
