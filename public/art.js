// Standalone vector illustrations for the repair catalog.
function art(type, color) {
  const uid='device'+(art.serial=(art.serial||0)+1)+'-'
  const accent=/^#[a-f0-9]{3,8}$/i.test(color)?color:'#686aff'
  const many=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('')
  const g=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>'
  const move=(x,y,body)=>g('translate('+x+' '+y+')',body)
  const fill=c=>c[0]==='@'?'url(#'+uid+c.slice(1)+')':c
  const pen=(c,w)=>c?' stroke="'+fill(c)+'" stroke-width="'+(w||1)+'"':''
  const r=(x,y,w,h,rad,c,s,t)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill(c)+'"'+pen(s,t)+'/>'
  const p=(d,c,s,t)=>'<path d="'+d+'" fill="'+fill(c)+'"'+pen(s,t)+'/>'
  const dot=(x,y,rad,c,s,t)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+fill(c)+'"'+pen(s,t)+'/>'
  const stops=colors=>colors.split(' ').map((v,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="'+v+'"/>').join('')
  const grad=(id,colors,dir='x2="1" y2="1"')=>'<linearGradient id="'+uid+id+'" '+dir+'>'+stops(colors)+'</linearGradient>'
  const radial=(id,colors)=>'<radialGradient id="'+uid+id+'">'+stops(colors)+'</radialGradient>'
  let defs=grad('alloy','#e7efff #99a6bb #5c6f85 #dce3f5 #fff #8491aa #5d6e85 #bac7dd')+
    grad('edge','#212d43 #8595af #465167 #141c2a #2b364b #b2c6de #e8faff #5f7393 #101628','x2="1" y2="0"')+
    grad('case','#ffffff #edf2ff #c2cee1 #8796b3','x2=".2" y2="1"')+
    grad('glass','#424c64 #0d1425 #040817 #18243a')+
    grad('rim','#fff #68799b #d0e3ff #fff #839cb8')+
    grad('gold','#a4661a #fce2a8 #ce8b3d #ffdb8c')+
    grad('chip','#475872 #17223a #0c1121')+
    grad('wall','#0d1240 '+accent+' #100944 #10142f','x2="0.4" y2="1"')+
    grad('f1','#b3feff '+accent+' #202470 #080d38','x1="1" y1=".1" x2=".2" y2=".9"')+
    grad('f2','#2a288d '+accent+' #99eaff #e6fffc #7ca6ff')+
    grad('f3','#d6dfff '+accent+' #222979 #111656 #080d32','x2=".25" y2="1"')+
    grad('f4','#211a5d '+accent+' #a8c7ff #f4fcff','x1="0" y1=".9" x2=".8" y2=".1"')+
    radial('lens','#819cff #101428 #233454 #080e20 #030712')+
    radial('fan','#111931 #1d2745 #5d6097 '+accent+' #c6ffff #364569')+
    '<radialGradient id="'+uid+'shade"><stop stop-color="#171f3c" stop-opacity=".34"/><stop offset="1" stop-color="#243869" stop-opacity="0"/></radialGradient>'
  const shadow=(x,y,w,h)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="url(#'+uid+'shade)"/>'
  const screen=(x,y,w,h,corner)=>{
    defs+='<clipPath id="'+uid+'display">'+r(x,y,w,h,corner,'white')+'</clipPath>'
    const waves=r(0,0,200,240,0,'@wall')+
      p('M-1 10 C56 131 74 66 122 38 Q172 1 210 57 V210 H-1Z','@f1')+
      p('M-1 80 C44 181 99 10 210 57 C100 23 103 221 -1 189Z','@f2')+
      p('M-1 80 C47 179 95 8 210 57 C86 23 119 227 -1 197Z','@f3')+
      p('M-1 196 C110 210 74 70 210 57 C132 72 116 169 210 159 V245 H-1Z','@f2')+
      p('M-1 201 C129 209 90 65 210 57 V245 H-1Z','@f1')+
      p('M43 244 C122 189 134 85 210 111 V245Z','@f4')+
      p('M71 244 C147 172 129 86 210 111 V245Z','@f3')+
      '<g opacity=".17">'+many(10,i=>p('M-4 '+(116+i*3)+' Q63 '+(153+i*7)+' 117 84 T216 59','none','#cfebff',.45))+'</g>'+
      '<path fill="white" opacity=".09" d="M0 0H121L0 142Z"/>'
    return '<g clip-path="url(#'+uid+'display)">'+g('translate('+x+' '+y+') scale('+w/200+' '+h/240+')',waves)+'</g>'
  }
  const camera=(x,y,size)=>dot(x,y,size,'@glass','@rim',1.4)+dot(x,y,size*.78,'@lens','#566583',.8)+dot(x-size*.25,y-size*.35,size*.12,'#dbeafe')
  const chip=(x,y,s)=>{
    const pins=many(10,i=>r(7+i*3,-3,1.65,5,.3,'@gold'))
    return g('translate('+x+' '+y+') scale('+s+')',many(4,i=>g('rotate('+(i*90)+' 21 21)',pins))+
      r(0,2,42,42,3,'#060a13')+r(0,0,42,42,3,'@chip','#7284a0',.8)+
      dot(5,5,1.6,'@gold')+r(10,10,22,22,2,'#122039','#526889',.7)+
      many(4,i=>r(14,14+3*i,13-i,1,0,'#536785')))
  }
  function hero(){
    const layer=(y,body)=>g('matrix(.963 .334 -.571 .513 192 '+y+')',body)
    const plate=(c,edge='@rim')=>r(0,0,154,302,22,c,edge,1.7)
    const body=layer(144,plate('@edge'))+layer(139,plate('@alloy'))+
      layer(133,plate('@glass')+r(5,5,144,292,19,'@case')+
        r(13,42,127,233,9,'@chip')+r(26,74,102,175,11,'#161e32')+
        dot(77,175,53,'none','#53627e',8)+many(8,i=>dot(16+17*i,284,3,'#334054')))+
      layer(141,r(60,160,9,20,2,'none')+r(62,301,30,6,3,'#070d18','@rim',.7)+many(5,i=>dot(30+i*5,304,1.5,'#091122')+dot(104+i*5,304,1.5,'#091122')))
    const board=layer(98,plate('@edge'))+layer(92,plate('#091a29')+
      r(5,5,144,292,18,'#15313b','#428484',1)+
      many(20,i=>p('M'+(14+i*6)+' 26v'+(50+i%5*7)+'l-8 10v'+(67+i%3*12)+'l9 10v89','none',i%3?'#4b7478':'#b99155',1))+
      r(16,76,83,157,9,'#0b1321','#8996a7',1.6)+r(18,78,79,151,8,'@chip')+
      r(27,89,61,126,6,'#101c2a')+dot(58,149,24,'none','#33445a',2)+
      chip(100,114,.92)+chip(104,176,.8)+chip(37,239,1.13)+chip(97,251,.67)+
      many(12,i=>r(9+i*2.1,247,1.3,22,.5,'@gold')+r(103+i*3,222,1.8,12,.5,'@gold'))+
      many(7,i=>r(10,96+i*17,4,10,1,'@alloy')+r(139,112+i*17,4,10,1,'@gold'))+
      r(12,10,79,60,14,'@alloy')+camera(34,38,19)+camera(70,38,15)+chip(104,31,.8)+
      many(4,i=>dot(16+122*(i%2),20+261*(i>>1),3,'@rim')+dot(16+122*(i%2),20+261*(i>>1),1.6,'#001625')))
    const glass=layer(62,plate('@edge'))+layer(59,plate('@alloy')+r(4,4,146,294,20,'@chip','#bce8ff')+
      many(8,i=>r(12+i*3,253,1.6,34,1,'@gold'))+r(116,260,26,19,3,'@gold')+r(118,262,22,14,2,'#151722'))
    const top=layer(17,plate('@edge'))+layer(11,plate('@glass','#e6f6ff')+screen(5,5,144,292,18)+
      r(54,10,46,8,4,'#070d18')+dot(94,14,2.2,'@lens')+r(55,291,44,2,1,'white'))+
      layer(15,r(-2,57,3,18,1,'@rim')+r(-2,88,3,34,1,'@rim')+r(-2,127,3,34,1,'@rim'))
    return shadow(167,307,146,49)+body+board+glass+top
  }
  function phone(tablet){
    const w=tablet?219:151
    const h=tablet?268:301
    const shell=(x,y,c)=>r(x,y,w,h,22,c)
    return shadow(175,324,148,26)+g('translate(180 172) rotate('+(tablet?-13:17)+') translate('+(-w/2)+' '+(-h/2)+')',
      shell(-8,6,'@glass')+shell(-7,5,'@alloy')+shell(-4,3,'@edge')+
      r(-8,56,5,16,2,'@rim','#243454')+r(-8,86,5,32,2,'@rim','#243454')+r(-8,125,5,32,2,'@rim','#243454')+
      r(0,0,w,h,22,'@glass','@edge',3)+screen(6,6,w-12,h-12,17)+
      (tablet?dot(w/2,3,1.5,'#426288')+r(w+6,34,11,195,5,'@case','#93a0b1',.5)+p('M225 226l5 19 6-19Z','@rim'):r(51,12,49,12,6,'#050915')+dot(94,18,3,'@lens'))+
      r(w/2-25,h-14,50,3,2,'white'))
  }
  function laptop(big){
    const base=(x,y,body)=>g('matrix(.985 .286 -.484 .478 '+x+' '+y+')',body)
    const lid=(x,y,body)=>g('matrix(.985 .286 .125 1 '+x+' '+y+')',body)
    return shadow(179,300,172,56)+
      base(91,195,r(0,0,248,150,9,'@edge'))+base(91,191,r(0,0,248,150,9,'@alloy'))+
      base(91,186,r(0,0,248,150,9,'@case','#f7fbff')+r(13,6,222,6,2,'#252d43')+
        r(17,17,214,79,4,'#66728d')+many(6,j=>many(14,i=>r(19+i*15,19+j*12.6,13,11,2,'@glass','#586780',.4)))+
        r(64,82,88,11,1.5,'#141b30')+r(80,101,88,43,4,'#b7c5d9','#8b99b4')+r(90,146,68,4,2,'@edge')+
        many(14,i=>r(8,22+i*5,5,2,1,'#7486a0')+r(235,22+i*5,5,2,1,'#7486a0')))+
      lid(74,22,r(0,0,248,161,9,'@alloy'))+lid(71,25,r(0,0,248,161,9,'@glass','@rim',1.5)+
        screen(5,5,238,148,5)+r(109,4,30,6,2,'#111524')+dot(124,6,1.7,'#324059'))+
      (big?g('matrix(.89 -.44 .22 1 15 119)',chip(0,6,1.85)+chip(0,0,1.85)+r(15,14,48,48,6,'@alloy')+r(20,19,38,38,4,accent)+
        p('M44 23L25 43H36L32 54L51 33H40Z','white')):'')
  }
  function desktop(){
    const fan=(x,y)=>move(x,y,dot(0,0,44,'@fan','#12162b',2)+many(9,i=>g('rotate('+(40*i)+')',p('M0 0Q-4 -34 18 -31Q7 -12 6 2Z','@chip')))+dot(0,0,11,'@edge','#829ab7'))
    return shadow(182,310,164,43)+p('M39 59L153 14L316 59L202 115Z','@case','#788498')+
      g('matrix(1 .323 0 1 39 59)',r(8,206,137,20,5,'@glass')+r(0,0,165,220,4,'@edge')+
        r(7,7,151,204,2,'#10162c')+fan(60,61)+chip(112,50,.75)+r(16,112,134,33,5,'@chip','#8e99b7')+
        r(18,118,126,8,2,accent)+r(16,169,135,30,3,'@glass')+
        '<path fill="white" opacity=".13" d="M7 7H149L7 207Z"/>'+
        many(4,i=>dot(7+i%2*151,7+(i>>1)*204,3,'@alloy')))+
      g('matrix(1 -.46 0 1 203 112)',r(11,200,92,29,5,'@glass')+r(0,0,114,220,5,'@chip','@glass',2)+
        r(8,7,98,206,5,'#0b1122')+fan(57,56)+fan(57,155)+r(2,12,3,196,1,'@rim'))+
      g('matrix(1 .29 -.97 .4 152 18)',many(8,i=>r(8,8+8*i,102,5,2,'#444e66'))+dot(134,87,8,'@glass')+dot(134,87,4,accent))
  }
  function controller(){
    const shell='M38 229Q49 90 107 94Q180 106 253 94Q311 90 322 229Q339 342 252 234Q239 218 223 218H137Q121 218 108 234Q21 342 38 229Z'
    const knob=(x,y)=>dot(x,y,25,'@edge')+dot(x,y,21,'#080e20')+dot(x,y-5,16,'@glass','#748197',2)+dot(x,y-6,10,'@chip')
    return shadow(179,291,174,42)+g('rotate(-15 180 180)',
      r(86,85,49,33,13,'@glass')+r(225,85,49,33,13,'@glass')+
      move(0,10,p(shell,'@edge'))+p(shell,'@case','#919db4',1.5)+
      p('M113 104H247L243 165Q240 198 294 270Q286 270 250 235Q239 218 223 218H137Q121 218 110 235Q80 266 66 270Q120 198 117 165Z','@glass')+
      r(121,105,118,59,18,'@chip',accent,4)+
      knob(135,199)+knob(225,199)+
      p('M83 129H99V144H114V160H99V175H83V160H68V144H83Z','@glass')+
      many(4,i=>g('rotate('+(i*90)+' 269 152)',dot(269,132,10,'@glass')+dot(269,132,5,'none',accent,2)))+
      dot(180,193,8,'@chip','#8592ac'))
  }
  if(type==='max'){
    const pad=r(0,0,84,135,37,'@edge')+r(9,4,83,131,36,'@alloy')+r(16,7,72,124,32,'@case','#acb6ca',2)+r(32,-8,19,10,4,'@edge')
    const band='M60 193V135C60 0 300 0 300 135V194'
    const shell=p(band,'none','@edge',22)+p(band,'none','@alloy',15)+p('M68 115Q88 14 180 29Q272 14 292 115Q235 42 180 55Q125 42 68 115','@edge')
    return '<svg viewBox="0 0 360 360"><defs>'+defs+'</defs>'+g('rotate(-12 180 180)',shell+g('translate(7 193) rotate(-12)',pad)+g('translate(270 193) scale(-1 1) rotate(-12)',pad))+'</svg>'
  }
  const paths={printer:'M90 139V36H270V139M90 249H38V140H322V249H270M91 214H269V323H91ZM250 177H276M129 257H228M129 290H209',chip:'M68 68H292V292H68ZM120 120H240V240H120ZM127 30V68M180 30V68M233 30V68M127 292V330M180 292V330M233 292V330M30 127H68M30 180H68M30 233H68M292 127H330M292 180H330M292 233H330',kettle:'M100 90H236L254 270Q250 310 211 310H106Q72 303 75 268ZM109 52H226M243 117Q338 93 316 193Q308 246 256 246M95 125L34 111L86 192M154 155V230',scooter:'M64 269H211L272 184M295 260L243 52H204M34 275a31 31 0 1 0 62 0a31 31 0 1 0-62 0M264 275a31 31 0 1 0 62 0a31 31 0 1 0-62 0'}
  if(paths[type])return '<svg viewBox="0 0 360 360"><defs>'+defs+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+p(paths[type],'none','@edge',21)+p(paths[type],'none',accent,11)+'</g></svg>'
  const content=type==='hero'?hero():type==='heroPC'||type==='laptop'?laptop(type==='heroPC'):type==='pc'?desktop():type==='console'?controller():phone(type==='tablet')
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" aria-hidden="true" focusable="false"><defs>'+defs+'</defs>'+content+'</svg>'
}
