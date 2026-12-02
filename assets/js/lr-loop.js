/* Live Reporting loop: the organisation dashboard evolving over two months. Vanilla, no dependencies. */
(function(){
  const root=document.querySelector('[data-lr-loop]');if(!root)return;
  const W=1215,H=640,DAYS=60,SPD=0.34,HOLD=1.6,FADE=0.45;
  const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),eo=x=>1-Math.pow(1-x,3);
  const DAY=864e5,T0=Date.UTC(2026,10,27); // 27 Nov 2026
  const dt=d=>new Date(T0+Math.round(d)*DAY);
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dl=d=>{const x=dt(d);return x.getUTCDate()+' '+MON[x.getUTCMonth()];};
  const M=v=>'$'+(v/1e6).toFixed(2).replace(/0$/,'')+'M';
  const M2=v=>'$'+(v/1e6).toFixed(2)+'M';
  const money=v=>'$'+v.toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
  let seed=3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};

  // ---------- cash model (day 0 = 27 Nov) ----------
  const REV={10:3.0,11:3.4,0:3.9,1:4.3,2:4.8,3:5.2,4:5.6,5:6.0,6:6.4}; // monthly revenue $M by month index
  const D0=-40,D1=DAYS+50,N=D1-D0+1;
  const plan=[],act=[];
  for(let i=0;i<N;i++){const d=D0+i,x=dt(d),dom=x.getUTCDate(),mo=x.getUTCMonth(),wd=x.getUTCDay(),r=(REV[mo]||3)*1e6;
    const f={ar:0,ap:0,pay:0,min:0};
    if(dom>=15&&dom<=18)f.ar=r*[0.22,0.31,0.27,0.2][dom-15];
    if(dom>=20&&dom<=23)f.ap=-r*0.68*[0.26,0.3,0.24,0.2][dom-20];
    if(dom===15)f.pay=-240000;
    if((wd===2||wd===5)&&!(dom>=20&&dom<=23))f.min=-(20000+rnd()*14000);
    plan.push(f);
    const k=1+(rnd()-0.5)*0.16;act.push({ar:f.ar*k,ap:f.ap*(1+(rnd()-0.5)*0.1),pay:f.pay,min:f.min*(1+(rnd()-0.5)*0.3)});}
  const net=f=>f.ar+f.ap+f.pay+f.min;
  // calibrate opening cash so 27 Nov closes at $5,111,235.50
  let s=0;for(let i=0;i<=-D0;i++)s+=net(act[i]);const C0=5111235.50-s;
  // balance at end of day d given today t (actual up to t, plan after)
  function series(t){const out=[];let c=C0;for(let i=0;i<N;i++){const d=D0+i;c+=net(d<=t?act[i]:plan[i]);out.push(c);}return out;}

  // ---------- margin model ----------
  const P=[["Hollywood Residences",29.6e6,27.0e6],["Parkside Apartments",18.7e6,17.4e6],["Harbour Street",9.8e6,9.25e6]];
  const EV=[[35,0,0.8e6,0.5e6]]; // one margin movement only: 1 Jan (day 35), Hollywood Residences. day, project, +rev, +ffc
  const GR=[0,0,0]; // no gradual drift: margin holds steady apart from the 1 Jan movement
  function margin(t){const R=P.map(p=>[p[1],p[2]]);const flash=[0,0,0];
    R.forEach((r,i)=>{r[1]-=GR[i]*cl(t/DAYS);});
    EV.forEach(e=>{const k=eo(cl((t-e[0])/1.2));R[e[1]][0]+=e[2]*k;R[e[1]][1]+=e[3]*k;if(t>=e[0]&&t<e[0]+3)flash[e[1]]=1-(t-e[0])/3;});return {R,flash};}

  // ---------- build DOM ----------
  root.classList.add('lr-loop');
  root.innerHTML=`<div class="lr-stage"><div class="lr-in">
   <div class="lr-top"><div class="tabs"><span class="on">Org</span><span>Entity</span><span>Project</span></div><div class="tick" aria-hidden="true"></div></div>
   <div class="card c1"><div class="ch"><span class="n">1</span>Margin</div>
     <div class="big1"><b class="mg g"></b><small class="mp"></small></div>
     <table><tr><th>Project</th><th>Margin</th><th></th><th>%</th></tr>${P.map((p,i)=>`<tr class="r${i}"><td>${p[0]}</td><td class="m g"></td><td><span class="bar"><i></i></span></td><td class="pc"></td></tr>`).join('')}<tr class="tot"><td>Organisation</td><td class="m g"></td><td><span class="bar"><i></i></span></td><td class="pc"></td></tr></table></div>
   <div class="card c2"><div class="ch"><span class="n">2</span>Cost and revenue<em>To date, to complete, by month</em></div>
     <div class="big2"><div><label>Cost to date</label><b class="ctd"></b></div><div class="rt"><label>Cost to complete</label><b class="ctc"></b></div></div>
     <div class="prog"><i></i></div><label class="sub">Forecast monthly revenue</label><div class="mbars"></div></div>
   <div class="card c3"><div class="ch"><span class="n">3</span>Cashflow · 2 weeks actual, 6 weeks forecast
     <div class="lg"><span><i style="background:#22C55E"></i>Cash in · AR</span><span><i style="background:#8896A7"></i>Payroll</span><span><i style="background:#2E7DD9"></i>AP pay run</span><span><i style="background:#7AB6F5"></i>Minor AP batches</span><span><i class="ln"></i>Cumulative cash (dashed = forecast)</span></div></div>
     <div class="stats"><label>Cash today</label><b class="ct"></b><small class="ctd2"></small><label>Next 6 weeks</label><b class="g nin"></b><b class="nout"></b><label>Lowest forecast</label><b class="low"></b><small class="lowd"></small><label class="cll"></label><b class="cls"></b></div>
     <svg class="chart" viewBox="0 0 960 236" preserveAspectRatio="none"></svg><div class="bub"><small class="bd"></small><b class="bv"></b></div></div>
  </div></div>`;
  const st=root.querySelector('.lr-stage'),inn=root.querySelector('.lr-in'),q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
  const svg=q('.chart'),bub=q('.bub'),mb=q('.mbars');

  const CW=960,CH=236,PX=50,PY0=12,PY1=196,YMIN=-2e6,YMAX=14e6;
  const yv=v=>PY0+(YMAX-v)/(YMAX-YMIN)*(PY1-PY0);
  function render(t){ // t = day (fractional) 0..DAYS
    const td=Math.floor(t);
    
    // margin
    const {R,flash}=margin(t);let ta=0,tf=0;
    qa('.c1 tr[class^="r"]').forEach((tr,i)=>{const [a,f]=R[i];ta+=a;tf+=f;const m=a-f,pc=m/a*100;
      tr.querySelector('.m').textContent=M2(m);tr.querySelector('.pc').textContent=pc.toFixed(1)+'%';
      tr.querySelector('.bar i').style.width=cl(pc/12)*100+'%';tr.style.background=flash[i]>0?`rgba(34,197,94,${0.16*flash[i]})`:'';});
    const tm=ta-tf,tr=q('.c1 tr.tot');tr.querySelector('.m').textContent=M2(tm);tr.querySelector('.pc').textContent=(tm/ta*100).toFixed(1)+'%';tr.querySelector('.bar i').style.width=cl(tm/ta*100/12)*100+'%';
    q('.mg').textContent=M2(tm);q('.mp').textContent=(tm/ta*100).toFixed(1)+'%';
    // cost
    let spent=0;for(let i=-D0+1;i<=-D0+td;i++){const f=act[i];spent+=-(f.ap+f.min);}
    const ctd=27.9e6+spent,ctc=Math.max(0,tf-ctd);q('.ctd').textContent=M(ctd);q('.ctc').textContent=M(ctc);q('.prog i').style.width=(ctd/tf*100)+'%';
    // monthly bars: window of 6 months from current month+1, sliding at month change
    const x=dt(t),mi=x.getUTCMonth(),k=(mi-10+12)%12,frac=cl((x.getUTCDate()-1+(t%1))/1.5);
    const months=[11,0,1,2,3,4,5,6],vals=[3.4,3.9,4.3,4.8,5.2,5.6,6.0,6.4];
    const startIdx=k===0?0:(k-1)+eo(frac);
    let bh='';const bw=62,gap=18,x0=8;months.forEach((m,i)=>{const pos=i-startIdx;if(pos<-1||pos>6)return;const op=cl(1-Math.abs(Math.min(0,pos))*1)*cl(6-pos);const hgt=vals[i]/6.4*52;
      bh+=`<div class="mb" style="left:${x0+pos*(bw+gap)}px;opacity:${op}"><b>$${vals[i].toFixed(1)}M</b><i style="height:${hgt}px"></i><span>${MON[m]}</span></div>`;});
    mb.innerHTML=bh;
    // cash
    const S=series(td),iT=-D0+td,wS=t-14,wE=t+42,sx=(CW-PX)/(wE-wS),X=d=>PX+(d-wS)*sx;
    let h='';
    // weekend shading & grid
    for(let v=-2e6;v<=14e6;v+=4e6)h+=`<line x1="${PX}" x2="${CW}" y1="${yv(v)}" y2="${yv(v)}" stroke="rgba(122,182,245,.10)"/><text x="${PX-8}" y="${yv(v)+4}" text-anchor="end" class="yl">${v<0?'−':''}$${Math.abs(v/1e6)}M</text>`;
    for(let d=Math.floor(wS);d<=wE;d++){const w=dt(d).getUTCDay();if(w===0||w===6)h+=`<rect x="${X(d-0.5)}" y="${PY0}" width="${sx}" height="${PY1-PY0}" fill="rgba(122,182,245,.04)"/>`;
      if(w===5&&d>wS)h+=`<text x="${X(d)}" y="${CH-6}" text-anchor="middle" class="xl">${dl(d)}</text>`;}
    // bars
    const bwid=Math.max(3,sx*0.62);
    for(let d=Math.ceil(wS);d<=Math.floor(wE);d++){const i=d-D0;if(i<0||i>=N)continue;const f=d<=td?act[i]:plan[i];
      [['ar','#22C55E'],['pay','#8896A7'],['ap','#2E7DD9'],['min','#7AB6F5']].forEach(([k,c])=>{const v=f[k];if(!v)return;const y=v>0?yv(v):yv(0),hh=Math.abs(yv(v)-yv(0));h+=`<rect x="${X(d)-bwid/2}" y="${y}" width="${bwid}" height="${Math.max(1,hh)}" rx="1.5" fill="${c}" opacity="${d<=td?1:0.75}"/>`;});}
    h+=`<line x1="${PX}" x2="${CW}" y1="${yv(0)}" y2="${yv(0)}" stroke="rgba(179,212,250,.35)"/>`;
    // line: actual solid, forecast dashed
    let pa='',pf='';for(let d=Math.ceil(wS);d<=Math.floor(wE);d++){const i=d-D0;const p=`${X(d).toFixed(1)},${yv(S[i]).toFixed(1)}`;if(d<=td)pa+=(pa?' L':'M')+p;if(d>=td)pf+=(pf?' L':'M')+p;}
    h+=`<path d="${pa}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><path d="${pf}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".85"/>`;
    // today marker
    const tx=X(td),ty=yv(S[iT]);
    h+=`<line x1="${tx}" x2="${tx}" y1="${PY0}" y2="${PY1}" stroke="rgba(179,212,250,.45)" stroke-dasharray="3 4"/><text x="${tx-8}" y="${PY0+8}" text-anchor="end" class="al">ACTUAL</text><text x="${tx+8}" y="${PY0+8}" class="al">FORECAST</text>`;
    h+=`<circle cx="${tx}" cy="${ty}" r="11" fill="rgba(122,182,245,.25)"/><circle cx="${tx}" cy="${ty}" r="5.5" fill="#fff" stroke="#4A9AEE" stroke-width="2.5"/>`;
    // peak label in forecast
    let pk=-1e12,pkd=td;for(let d=td;d<=wE;d++){const v=S[d-D0];if(v>pk){pk=v;pkd=d;}}
    if(pkd>td+2&&pkd<wE-3)h+=`<text x="${Math.min(X(pkd),CW-50)}" y="${yv(pk)-9}" text-anchor="middle" class="pk">Peak ${M2(pk)}</text>`;
    svg.innerHTML=h;
    // bubble (positions in stage px: svg left 205, top 296 inside card)
    bub.style.left=(205+tx*(950/CW)+16)+'px';bub.style.top=(42+ty*(232/CH)-26)+'px';
    q('.bd').textContent='Today · '+dl(td);q('.bv').textContent=money(S[iT]);
    // stats
    let ins=0,outs=0,low=1e12,lowd=td;for(let d=td+1;d<=td+42;d++){const f=plan[d-D0];ins+=f.ar;outs+=f.ap+f.pay+f.min;const v=S[d-D0];if(v<low){low=v;lowd=d;}}
    q('.ct').textContent=M2(S[iT]);q('.ctd2').textContent=`${dl(td)}, reconciled`;q('.nin').textContent='+'+M2(ins);q('.nout').textContent='−'+M2(-outs).slice(1);
    q('.low').textContent=M2(low);q('.lowd').textContent=`${dl(lowd)}, never below zero`;q('.cll').textContent='Closing · '+dl(td+42);q('.cls').textContent=M2(S[td+42-D0]);
  }
  const fit=()=>{st.style.transform=`scale(${root.clientWidth/W})`;};fit();window.addEventListener('resize',fit);
  window.__lrRender=render;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){render(0);return;}
  const LEN=DAYS*SPD+HOLD;let t0=null,vis=true;
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;},{threshold:0}).observe(root);
  const tick=ts=>{if(t0===null)t0=ts;if(vis){const s=((ts-t0)/1000)%LEN,t=cl(s/SPD,0,DAYS);inn.style.opacity=1-Math.max(cl(1-s/FADE),cl((s-(LEN-FADE))/FADE));render(t);}requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
})();
