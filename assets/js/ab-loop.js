/* Auto-balance hero loop: four workflows, one step per line, auto-scrolling. Transparent, no dependencies. */
(function(){
  const root=document.querySelector('[data-ab-loop]');if(!root)return;
  const W=780,H=726,RH=44,VIS=6;
  const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),p=(t,s,d)=>cl((t-s)/d),eo=x=>1-Math.pow(1-x,3);
  const eob=x=>{const c1=1.5,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};

  const WF=[
   {name:"Budget upload",trig:"Budget approved",src:"Budget v3.xlsx · Example Project 2418",amt:"$28,450,000",done:"Budget live. Forecasts held in every cost code.",tb:[["0120 Traffic management",210000,210000],["0332 Concrete place",980000,980000],["0990 General contingency",600000,600000],["43 more cost codes",26660000,26660000]],tl:"Project",
    lines:[["Lines read","214 of 214"],["Cost codes matched","46 cost codes, none unmatched"],["Budget allocated","$28,450,000"],["Forecasts created","Each set to its budget"],["Contingency held","0990 General contingency, $600,000"],["Totals reconciled","Budget equals forecast"]]},
   {name:"Subcontract commitment",trig:"Recommendation approved",src:"Concrete supply and place · Example Concrete Pty Ltd",amt:"$2,380,000",done:"Contract placed. Package balanced.",tb:[["0331 Concrete supply",0,0],["0332 Concrete place",2380000,2380000],["0335 Concrete sundries",160000,160000]],tl:"Package",
    lines:[["Commitment created","$2,380,000 to 0332 Concrete place"],["Vendor confirmed","ABN matched to the vendor register"],["Budget transfer","$1,250,000 from 0331 Concrete supply"],["Budget transfer","$150,000 of $310,000 from 0335 Concrete sundries"],["Reforecast","0331, 0332 and 0335"],["Package gain / loss","$0.00 across all three cost codes",'g']]},
   {name:"Subcontract variation",trig:"Variation claim received",src:"SV-014 slab thickening · Example Concrete Pty Ltd",amt:"$86,500",done:"Variation approved. Budget balanced.",tb:[["0332 Concrete place",2466500,2466500],["0990 General contingency",555500,555500]],tl:"Package",
    lines:[["Variation matched","SV-014 to the concrete subcontract"],["Cost code","$86,500 to 0332 Concrete place"],["Forecast drawn down","$42,000 allowance used"],["Shortfall found","0332 needs $44,500 more budget",'w'],["Contingency transfer","$44,500 from 0990 General contingency"],["Package gain / loss","$0.00",'g']]},
   {name:"Invoice, no commitment",trig:"Invoice received",src:"INV-20931 · Example Traffic Co. · No purchase order",amt:"$7,850.00",done:"Invoice coded. Forecast balanced.",tb:[["0120 Traffic management",210000,210000]],tl:"Cost code",
    lines:[["Invoice read","INV-20931, $7,850.00"],["Vendor confirmed","ABN matched to the vendor register"],["Not a duplicate","No match in 90 days"],["Coded","0120 Traffic management, Example Project 2418"],["Forecast recalculated","$22,400 to $14,550. Sufficient."],["Payment scheduled","Next pay run"]]}
  ];
  // timeline per workflow
  const L0=0.5,LS=0.2,AS=0.08;
  const T=WF.map(w=>{const n=w.lines.length,lend=L0+n*LS,click=lend+1.0,top=click+0.1,a0=top+0.35,done=a0+n*AS+0.15;return {n,lend,click,top,a0,done,D:done+2.0};});
  const DUR=T.map(x=>x.D),TOTAL=DUR.reduce((a,b)=>a+b,0);

  root.classList.add('ab-loop');
  root.innerHTML='<div class="ab-stage"></div><svg class="cursor" viewBox="0 0 34 44" aria-hidden="true"><path d="M3 2 L3 34 L11 26 L17 40 L23 37 L17 24 L29 24 Z" fill="#fff" stroke="#0F2140" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  const stage=root.querySelector('.ab-stage'),cur=root.querySelector('.cursor');
  let built=-1,E={};const f$=v=>'$'+v.toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
  function build(k){const w=WF[k];
    stage.innerHTML=`<div class="top"><span class="ai">AI</span><span class="wn">${w.name}</span><div class="dots">${[0,1,2,3].map(i=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div></div>
    <div class="src"><span class="trig">${w.trig}</span><span class="sx">${w.src}</span><b>${w.amt}</b></div>
    <div class="panel"><div class="ph">Prepared for review<span class="phs"></span></div>
     <div class="vp"><div class="list">${w.lines.map(l=>`<div class="cl${l[2]==='w'?' warn':''}${l[2]==='g'?' good':''}"><div class="ck${l[2]==='w'?' w':''}"></div><div class="t">${l[0]}<span>${l[1]}</span></div><div class="btns"><div class="b gh">Review</div><div class="b pri">Approve</div><div class="b gh">Amend</div><div class="ok">✓ Approved</div></div></div>`).join('')}</div></div>
     <div class="pf"><div class="q">Approve all?</div><div class="b pri ap">Approve all</div><div class="b gh">Amend</div><div class="b gh">Reassign</div><div class="done">✓ ${w.done}</div></div></div>
    <div class="tb"><div class="tcap">If you approve all</div><table><tr><th>Cost code</th><th>Budget</th><th>Forecast</th><th>Gain / loss</th></tr>${w.tb.map(r=>`<tr><td>${r[0]}</td><td>${f$(r[1])}</td><td>${f$(r[2])}</td><td class="gl">$0.00</td></tr>`).join('')}${w.tb.length>1?`<tr class="tot"><td>${w.tl}</td><td>${f$(w.tb.reduce((s,r)=>s+r[1],0))}</td><td>${f$(w.tb.reduce((s,r)=>s+r[2],0))}</td><td class="gl">$0.00</td></tr>`:""}</table></div>
    <div class="foot">Illustrative example</div>`;
    E={rows:[...stage.querySelectorAll('.cl')],list:stage.querySelector('.list'),phs:stage.querySelector('.phs'),pf:stage.querySelector('.pf'),tb:stage.querySelector('.tb'),tcap:stage.querySelector('.tcap'),ap:stage.querySelector('.ap'),done:stage.querySelector('.done'),panel:stage.querySelector('.panel')};
    built=k;}
  function render(k,t){if(built!==k)build(k);const w=WF[k],x=T[k],n=x.n;
    stage.style.opacity=1-Math.max(1-p(t,0,0.35),p(t,x.D-0.35,0.35));
    E.panel.style.transform=`translateY(${(1-eo(p(t,0.2,0.5)))*16}px)`;
    const rev=cl((t-L0)/LS,0,n);E.phs.textContent=rev<n?`Working… ${Math.floor(rev)} of ${n}`:`${n} of ${n} ready`;
    // scroll
    const maxOff=Math.max(0,n-VIS)*RH;
    let off=Math.min(maxOff,Math.max(0,rev-VIS)*RH);
    if(t>=x.top){const back=eo(p(t,x.top,0.3));const ar=cl((t-x.a0)/AS,0,n);const follow=Math.min(maxOff,Math.max(0,ar-VIS+2)*RH);off=t<x.a0?maxOff*(1-back):follow;}
    E.list.style.transform=`translateY(${-off}px)`;
    E.rows.forEach((el,i)=>{const s=L0+i*LS;el.style.opacity=p(t,s,0.18);el.style.transform=`translateX(${(1-eo(p(t,s,0.22)))*20}px)`;
      el.querySelector('.ck').style.transform=`scale(${eob(p(t,s+0.08,0.28))})`;
      const a=x.a0+i*AS;el.querySelectorAll('.b').forEach(b=>b.style.opacity=p(t,s+0.12,0.18)*(1-p(t,a,0.1)));
      const ok=el.querySelector('.ok');ok.style.opacity=p(t,a,0.1);ok.style.transform=`translateY(-50%) scale(${0.85+0.15*eob(p(t,a,0.22))})`;
      if(el.classList.contains('warn'))el.style.background=t>=a?'transparent':'';});
    E.pf.style.opacity=p(t,x.lend+0.1,0.25);E.tb.style.opacity=p(t,x.lend-0.2,0.3);E.tcap.textContent=t>=x.done?'Position now':'If you approve all';E.tb.classList.toggle('live',t>=x.done);
    const sr=stage.getBoundingClientRect(),sc=sr.width/W||1,r=E.ap.getBoundingClientRect();
    const tx=(r.left-sr.left)/sc+r.width/sc*0.45,ty=(r.top-sr.top)/sc+r.height/sc*0.55,m=eo(p(t,x.lend+0.2,0.7));
    cur.style.transform=`translate(${(720+(tx-720)*m)*sc}px,${(H-10+(ty-H+10)*m)*sc}px) scale(${sc})`;
    cur.style.opacity=p(t,x.lend+0.2,0.2)*(1-p(t,x.click+0.6,0.25));
    const press=p(t,x.click,0.1)*(1-p(t,x.click+0.15,0.12));E.ap.style.transform=`scale(${1-0.07*press})`;
    E.done.style.opacity=p(t,x.done,0.25);
  }
  const fit=()=>{stage.style.transform=`scale(${root.clientWidth/W})`;};fit();window.addEventListener('resize',fit);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){render(1,DUR[1]-0.5);stage.style.opacity=1;return;}
  window.__abRender=render;window.__abDur=DUR;
  let t0=null,visible=true;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:0}).observe(root);
  const tick=ts=>{if(t0===null)t0=ts;if(visible){let t=((ts-t0)/1000)%TOTAL,k=0;while(t>=DUR[k]){t-=DUR[k];k++;}render(k,t);}requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
})();
