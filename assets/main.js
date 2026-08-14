import { COMPONENTS, RELATED, BY_ID } from "./data/components.js";
import { HOTSPOTS } from "./data/hotspots.js";
import { SCENARIOS, SCENARIO_PERIODS } from "./data/scenarios.js";
import { readState, writeState, DEFAULTS, DEFAULT_LAYERS } from "./state.js";
import {
  clamp, fract, smooth, span, lerp, faNum, normalize, escapeHTML, richText,
  formatTime, qbez, shuffle
} from "./utils.js";

// Aliases keep the moved code byte-identical to the pre-split version, so any
// regression here is a move error rather than a rename error.
const defaultLayers = DEFAULT_LAYERS;
const defaults = DEFAULTS;

const qs = (s, root = document) => root.querySelector(s);
const qsa = (s, root = document) => [...root.querySelectorAll(s)];

function persist() { writeState(localStorage, state); }

// ---- Icon rail and focus mode ----
// State lives on #app as data attributes; CSS keys off those alone, so the
// layout has no second source of truth to drift from.
const isFocusMode = () => qs("#app").dataset.focus === "true";

function setRailCollapsed(collapsed) {
  qs("#app").dataset.rail = collapsed ? "collapsed" : "expanded";
  const toggle = qs('[data-testid="rail-toggle"]');
  toggle.setAttribute("aria-expanded", String(!collapsed));
  toggle.setAttribute("aria-label", collapsed ? "باز کردن کتابخانهٔ اجزا" : "جمع کردن کتابخانه به نوار باریک");
  updateHotspots();
}

function setFocusMode(on) {
  qs("#app").dataset.focus = String(on);
  const button = qs('[data-testid="tool-focus"]');
  button.setAttribute("aria-pressed", String(on));
  button.setAttribute("aria-label", on ? "خروج از نمای تمام‌صفحه" : "نمای تمام‌صفحهٔ سلول");
  announce(on ? "نمای تمام‌صفحه باز شد؛ برای خروج کلید Escape را بزنید" : "نمای تمام‌صفحه بسته شد");
  requestAnimationFrame(updateHotspots);
}

"use strict";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileQuery = matchMedia("(max-width: 900px)");

const persisted=readState(localStorage,SCENARIO_PERIODS,reducedMotion.matches);
const state={...persisted,playing:false,isolated:false,sectioned:false,layersOpen:false,compareOpen:false,compareId:"mitochondrion",query:"",savedOnly:false,callout:null,drawerOpen:false,modal:null,dragMoved:false};
let quiz=null, toastTimer=0, modalOpener=null, modalResume=null, drawerOpener=null, compareOpener=null, calloutOpenerId=null, lastProcessLabel="", lastSearchStatus="", motionRevision=0, lastFrame=performance.now(), lastPersist=0, hotspotResizeTimer=0;

function announce(text){qs("#globalStatus").textContent=text;}
function toast(text){const el=qs("#toast");el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2300);}

function current(){return BY_ID.get(state.selected);}
function updateRoot(){
  const app=qs("#app");
  app.dataset.selectedComponent=state.selected;
  app.dataset.simState=state.playing?"playing":"paused";
  app.dataset.simScenario=state.scenario;
  app.dataset.simTime=state.simTime.toFixed(2);
  app.dataset.simSpeed=String(state.speed);
  app.dataset.autoRotate=String(state.autoRotate);
  app.dataset.isolated=String(state.isolated);
  app.dataset.sectioned=String(state.sectioned);
  app.dataset.layers=Object.keys(state.layers).filter(key=>state.layers[key]).join(",");
  const viewer=qs('[data-testid="viewer"]');
  ["selectedComponent","simState","simScenario","simTime","simSpeed","autoRotate","isolated","sectioned","layers"].forEach(key=>viewer.dataset[key]=app.dataset[key]);
}

function renderList(){
  const term=normalize(state.query);
  const matches=COMPONENTS.filter(item=>(!state.savedOnly||state.bookmarks.includes(item.id))&&(!term||normalize(`${item.fa} ${item.en} ${item.aliases}`).includes(term)));
  const groups=[];
  matches.forEach(item=>{let group=groups.find(g=>g.name===item.cat);if(!group){group={name:item.cat,items:[]};groups.push(group);}group.items.push(item);});
  qs("#componentList").innerHTML=groups.map(group=>`<li class="component-group" aria-hidden="true">${escapeHTML(group.name)}</li>${group.items.map(item=>`
    <li class="component-item"><button type="button" data-testid="component-${item.id}" data-component-id="${item.id}" aria-current="${item.id===state.selected}">
      <span class="component-dot" style="--dot:${item.color}" aria-hidden="true">${faNum(item.index+1)}</span>
      <span><span class="component-name">${escapeHTML(item.fa)}</span><bdi class="component-science" lang="en">${escapeHTML(item.en)}</bdi></span>
      <span class="bookmark-glyph" aria-hidden="true">${state.bookmarks.includes(item.id)?"◆":""}</span>
    </button></li>`).join("")}`).join("");
  qs("#componentCount").textContent=`${faNum(matches.length)} ساختار`;
  qs("#emptyState").hidden=matches.length>0;
  qs("#savedFilter").setAttribute("aria-pressed",String(state.savedOnly));
  const searchStatus=state.query||state.savedOnly?(matches.length?`${faNum(matches.length)} ساختار پیدا شد`:`هیچ ساختاری پیدا نشد`):"";
  if(searchStatus!==lastSearchStatus){qs("#searchStatus").textContent=searchStatus;lastSearchStatus=searchStatus;}
}

function renderInfo(){
  const item=current();
  qs("#componentIndex").textContent=`ساختار / ${faNum(item.index+1).padStart(2,"۰")}`;
  qs("#componentTitle").textContent=item.fa;
  qs("#scientificName").textContent=`${item.en} · ${item.go}`;
  qs("#componentSummary").textContent=item.summary;
  qs("#viewerSubtitle").textContent=`سلول جانوری هسته‌دار · ${item.fa}`;
  const facts=[["ابعاد",item.size],["فراوانی",item.abundance],["جایگاه",item.location],["ترکیب",item.composition]];
  qs("#factGrid").innerHTML=facts.map(([key,value])=>`<div class="fact"><dt>${key}</dt><dd>${richText(value)}</dd></div>`).join("");
  const details=[["کارکرد",item.function],["ورودی و خروجی",item.io],["هم‌کنش‌ها",item.interactions],["پویایی",item.dynamics],["اهمیت پزشکی",item.medical]];
  qs("#detailList").innerHTML=details.map(([key,value])=>`<div class="detail-row"><dt>${key}</dt><dd>${richText(value)}</dd></div>`).join("");
  qs("#sourceNote").innerHTML=`<strong>مرجع و شناسه:</strong> ${richText(item.source)}<br><span>این اطلس آموزشی، شماتیک و نه‌به‌مقیاس است؛ مقدارها با نوع و حالت سلول تغییر می‌کنند و اعتبار تشخیصی ندارند.</span>`;
  const bookmark=qs('[data-testid="bookmarks-toggle"]');
  const saved=state.bookmarks.includes(item.id);
  bookmark.setAttribute("aria-pressed",String(saved));
  bookmark.setAttribute("aria-label",`${saved?"حذف":"افزودن"} ${item.fa} ${saved?"از":"به"} نشان‌شده‌ها`);
  qs("#animateAction").textContent=`نمایش ${SCENARIOS[item.scenario].fa}`;
}

function renderLearning(){
  const item=current(), scenario=SCENARIOS[item.scenario];
  const cards=[
    ["microscopic","نمای نزدیک","ریزساختار",`ابعاد، ترکیب و معماری ${item.fa} را در یک برش توضیحی ببینید.`,item.color],
    ["compare","مقایسهٔ ساختار","دو ستون",`${item.fa} را با یک جزء مرتبط از نظر اندازه، کارکرد و غشا مقایسه کنید.`,"#b9a5ff"],
    ["process","فرایند پویا","خط زمان",`${scenario.fa} را روی ساعت مشترک، پخش یا دقیقاً پیمایش کنید.`,"#53dccb"],
    ["clinical","یادداشت زیست‌پزشکی","زمینهٔ بالینی",item.medical,"#ff7d72"],
    ["system","در شبکهٔ سلول","هم‌کنش",`${item.fa} با ${((RELATED[item.id]||[]).slice(0,2).map(id=>BY_ID.get(id).fa).join(" و ")||"اجزای پیرامونی")} چگونه ارتباط دارد؟`,"#f3c969"]
  ];
  qs("#learningGrid").innerHTML=cards.map(([type,title,kind,copy,color])=>`<button class="learning-card" type="button" data-card-type="${type}" aria-label="${escapeHTML(title)} برای ${escapeHTML(item.fa)}">
    <span class="card-visual" style="--card-accent:${color};--card-bg:${color}18"><span class="card-kind">${kind}</span></span>
    <span class="card-copy"><strong>${title}</strong><span>${richText(copy)}</span><span class="card-arrow">باز کردن ←</span></span>
  </button>`).join("");
}

function renderSceneSelection(){
  const names=COMPONENTS.map(item=>item.fa).join("، ");
  qs("#cellSvgTitle").textContent="نمای تعاملی سلول جانوری در اینترفاز";
  qs("#cellSvgDesc").textContent=`نمای شماتیک و نه‌به‌مقیاس سلول جانوری هسته‌دار. ساختارهای موجود: ${names}. ساختار انتخاب‌شده: ${current().fa}.`;
  qs("#viewerCanvas").setAttribute("aria-label",`نمای تعاملی سلول جانوری در اینترفاز؛ ساختار انتخاب‌شده ${current().fa}. برای چرخش از کلیدهای جهت و برای بزرگ‌نمایی از مثبت و منفی استفاده کنید.`);
  qsa("[data-svg-component]").forEach(el=>{
    const selected=el.dataset.svgComponent===state.selected;
    const unavailable=Boolean(quiz?.active)||(state.isolated&&!selected)||!state.layers[componentLayer(el.dataset.svgComponent)];
    el.classList.toggle("is-selected",selected);
    el.setAttribute("aria-pressed",String(selected));
    el.setAttribute("tabindex",unavailable?"-1":"0");
    el.setAttribute("aria-disabled",String(unavailable));
    el.style.pointerEvents=unavailable?"none":"";
    if(selected) el.style.setProperty("--selected-color",current().color);
  });
  const canvas=qs("#viewerCanvas");
  canvas.classList.toggle("is-isolated",state.isolated);
  canvas.classList.toggle("is-sectioned",state.sectioned);
  Object.keys(defaultLayers).forEach(layer=>canvas.classList.toggle(`hide-${layer}`,!state.layers[layer]));
  qs('[data-testid="tool-isolate"]').setAttribute("aria-pressed",String(state.isolated));
  qs('[data-testid="tool-section"]').setAttribute("aria-pressed",String(state.sectioned));
  qsa("[data-layer]").forEach(input=>input.checked=Boolean(state.layers[input.dataset.layer]));
}

function componentLayer(id){
  const target=qs(`[data-svg-component="${id}"]`);
  return Object.keys(defaultLayers).find(layer=>target?.classList.contains(`${layer}-layer`))||"organelles";
}
function hotspotSet(ignoreViewerState=false){
  const ids=new Set([state.selected,...(RELATED[state.selected]||[])]);
  return HOTSPOTS.filter(point=>ids.has(point.component)&&(ignoreViewerState||(!state.isolated||point.component===state.selected)&&state.layers[componentLayer(point.component)]));
}
function renderHotspots(){
  const points=quiz?.active?HOTSPOTS.filter(point=>quiz.hotspotIds.includes(point.id)):hotspotSet();
  qs("#hotspotLayer").innerHTML=points.map((point,index)=>{
    return `<button class="hotspot-button" type="button" data-testid="hotspot-${point.id}" data-hotspot-id="${point.id}" data-target-component="${point.component}" aria-label="نقطهٔ ${escapeHTML(point.label)}" aria-pressed="${state.callout===point.id}">${faNum(index+1)}</button>`;
  }).join("");
  updateHotspots();
}
function updateWorld(){
  const stage=qs("#cellStage");
  stage.classList.toggle("is-auto",state.autoRotate);
  const yaw=Math.sin(state.rotation*Math.PI/180)*34;
  stage.style.transform=`perspective(1100px) rotateX(${-state.tilt}deg) rotateY(${yaw}deg) rotateZ(${Math.sin(state.rotation*Math.PI/360)*1.5}deg) scale(${state.zoom})`;
  updateHotspots();
}
function updateHotspots(){
  const yaw=Math.sin(state.rotation*Math.PI/180)*34,rad=yaw*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  const layer=qs("#hotspotLayer"),box=layer.getBoundingClientRect(),placed=[];
  const offsets=[[0,0],[50,0],[-50,0],[0,50],[0,-50],[36,36],[-36,36],[36,-36],[-36,-36],[82,0],[-82,0],[0,82],[0,-82]];
  qsa("[data-hotspot-id]").forEach((button,index)=>{
    const point=HOTSPOTS.find(p=>p.id===button.dataset.hotspotId);
    if(!point)return;
    const dx=(point.x-50)*state.zoom, dy=(point.y-50)*state.zoom;
    const back=!quiz?.active&&((point.face===1&&yaw<-20)||(point.face===-1&&yaw>20));
    button.classList.toggle("is-back",back);
    button.disabled=back;
    button.setAttribute("aria-hidden",String(back));
    button.style.zIndex=quiz?.active&&quiz.order[quiz.index]===point.id?"20":String(8+index);
    if(box.width&&box.height&&!back){
      const baseX=(50+dx*c)*box.width/100,baseY=(50+dy+dx*s*.1-state.tilt*.16)*box.height/100;
      let chosen=null;
      for(const [ox,oy] of offsets){
        const x=clamp(baseX+ox,24,box.width-24),y=clamp(baseY+oy,24,box.height-24);
        if(placed.every(other=>Math.hypot(x-other.x,y-other.y)>=48)){chosen={x,y};break;}
      }
      chosen||=( {x:clamp(baseX+(index%3-1)*50,24,box.width-24),y:clamp(baseY+(Math.floor(index/3)%3-1)*50,24,box.height-24)} );
      placed.push(chosen);button.style.left=`${chosen.x}px`;button.style.top=`${chosen.y}px`;
    }else{
      button.style.left=`${50+dx*c}%`;button.style.top=`${50+dy+dx*s*.1-state.tilt*.16}%`;
    }
    if(back&&state.callout===point.id){state.callout=null;calloutOpenerId=null;qs("#hotspotCallout").hidden=true;}
  });
}

function openCallout(pointId){
  if(state.callout===pointId){closeCallout();return;}
  const point=HOTSPOTS.find(p=>p.id===pointId); if(!point)return;
  const item=BY_ID.get(point.component), callout=qs("#hotspotCallout");
  if(state.layersOpen){state.layersOpen=false;updateControls();}
  calloutOpenerId=pointId;
  state.callout=pointId;
  callout.innerHTML=`<button class="close-button" type="button" data-callout-close aria-label="بستن توضیح">✕</button><h3>${escapeHTML(point.label)}</h3><bdi class="component-science" lang="en">${escapeHTML(item.en)}</bdi><p>${richText(point.detail||item.summary)}</p><button class="action-button" type="button" data-callout-select="${item.id}">نمایش اطلاعات کامل</button>`;
  callout.hidden=false;
  renderHotspots();
  setTimeout(()=>qs("[data-callout-close]",callout)?.focus(),0);
  announce(`توضیح ${point.label} باز شد`);
}
function closeCallout(announceClose=true){
  if(!state.callout)return;
  const restoreId=calloutOpenerId;calloutOpenerId=null;state.callout=null;qs("#hotspotCallout").hidden=true;renderHotspots();
  if(announceClose&&restoreId)setTimeout(()=>qs(`[data-hotspot-id="${restoreId}"]`)?.focus(),0);
  if(announceClose)announce("توضیح نقطه بسته شد");
}

function selectComponent(id,options={}){
  if(!BY_ID.has(id))return;
  if(quiz?.active) exitQuiz(true,false);
  const restoreDrawerFocus=state.drawerOpen;
  state.selected=id; state.callout=null;calloutOpenerId=null;
  qs("#hotspotCallout").hidden=true;
  closeCompare(false); closeLibrary(restoreDrawerFocus);
  setNav("explore");
  renderAll(); persist();
  if(options.focusInfo) qs("#componentTitle").focus?.();
  announce(`${BY_ID.get(id).fa} انتخاب شد`);
}

function renderAll(){
  renderList();renderInfo();renderLearning();renderSceneSelection();renderHotspots();renderCompare();updateWorld();updateControls();updateRoot();updateSimulationVisual();
}

function renderCompare(){
  const panel=qs("#comparePanel");
  if(!state.compareOpen){panel.hidden=true;return;}
  if(state.compareId===state.selected||!BY_ID.has(state.compareId)) state.compareId=(RELATED[state.selected]||COMPONENTS.map(x=>x.id)).find(id=>id!==state.selected)||COMPONENTS.find(x=>x.id!==state.selected).id;
  const a=current(),b=BY_ID.get(state.compareId);
  const options=COMPONENTS.filter(x=>x.id!==a.id).map(x=>`<option value="${x.id}" ${x.id===b.id?"selected":""}>${escapeHTML(x.fa)}</option>`).join("");
  const column=item=>`<article class="comparison-column"><h3>${escapeHTML(item.fa)}</h3><bdi class="science" lang="en">${escapeHTML(item.en)}</bdi><dl><dt>ابعاد</dt><dd>${richText(item.size)}</dd><dt>غشا و ترکیب</dt><dd>${richText(item.composition)}</dd><dt>نقش اصلی</dt><dd>${richText(item.function)}</dd><dt>پویایی</dt><dd>${richText(item.dynamics)}</dd></dl></article>`;
  panel.innerHTML=`<div class="compare-head"><div><h2>مقایسهٔ ساختاری</h2><label>ساختار دوم <select class="compare-picker" id="comparePicker">${options}</select></label></div><button class="close-button" type="button" data-compare-close aria-label="بستن مقایسه">✕</button></div><div class="comparison-grid">${column(a)}${column(b)}</div>`;
  panel.hidden=false;
}
function openCompare(opener=document.activeElement){
  if(quiz?.active)exitQuiz(true,false);
  if(state.drawerOpen)closeLibrary(false);
  if(state.layersOpen){state.layersOpen=false;updateControls();}
  compareOpener=opener;
  state.compareOpen=true;state.callout=null;qs("#hotspotCallout").hidden=true;
  renderCompare();updateControls();announce("پنل مقایسه باز شد");
  setTimeout(()=>qs("[data-compare-close]",qs("#comparePanel"))?.focus(),0);
}
function closeCompare(announceClose=true){
  if(!state.compareOpen)return;
  const opener=compareOpener;compareOpener=null;
  state.compareOpen=false;qs("#comparePanel").hidden=true;updateControls();
  if(announceClose){announce("پنل مقایسه بسته شد");setTimeout(()=>opener?.focus?.(),0);}
}

function updateControls(){
  const rotate=qs('[data-testid="tool-rotate"]'),auto=qs('[data-testid="auto-rotate"]');
  rotate.setAttribute("aria-pressed",String(state.autoRotate));auto.setAttribute("aria-pressed",String(state.autoRotate));
  const layerTool=qs('[data-testid="tool-layers"]'),layersActive=Object.values(state.layers).some(value=>!value);
  layerTool.setAttribute("aria-pressed",String(layersActive));
  layerTool.setAttribute("aria-expanded",String(state.layersOpen));
  layerTool.setAttribute("aria-controls","layersLegend");
  qs("#layersLegend").hidden=!state.layersOpen;
  const compareTool=qs('[data-testid="tool-compare"]');compareTool.setAttribute("aria-expanded",String(state.compareOpen));compareTool.setAttribute("aria-controls","comparePanel");
  const quizActive=Boolean(quiz?.active);
  qs("#viewerCanvas").classList.toggle("quiz-active",quizActive);
  qs('[data-testid="sim-play"]').disabled=state.playing||quizActive;
  qs('[data-testid="sim-pause"]').disabled=!state.playing||quizActive;
  qs('[data-testid="sim-reset"]').disabled=quizActive;
  qs('[data-testid="sim-scrubber"]').disabled=quizActive;
  qs("#simSpeed").disabled=quizActive;qs("#scenarioSelect").disabled=quizActive;
  rotate.disabled=quizActive;auto.disabled=quizActive;
  qs("#animateAction").disabled=quizActive;
  qsa('[data-card-type="process"]').forEach(button=>button.disabled=quizActive);
  qs("#simSpeed").value=String(state.speed);
  qs("#scenarioSelect").value=state.scenario;
  qs(".cell-stage").classList.toggle("is-auto",state.autoRotate);
  updateRoot();
}

function milestoneFor(scenario,u){
  let label=scenario.milestones[0][1];
  scenario.milestones.forEach(([at,text])=>{if(u>=at)label=text;});
  return label;
}
function dot(x,y,r,color,opacity=1,extra=""){return `<circle cx="${Number(x).toFixed(2)}" cy="${Number(y).toFixed(2)}" r="${r}" fill="${color}" opacity="${opacity}" ${extra}></circle>`;}

function proteinVisual(u){
  const er={x:270,y:315},cis={x:650,y:275},trans={x:780,y:335},pm={x:870,y:208},extra={x:922,y:150};
  let pos=er, label="mRNA";
  if(u<.16){pos=qbez({x:410,y:510},{x:330,y:430},er,span(u,.02,.16));label="mRNA + ریبوزوم";}
  else if(u<.53){pos={x:270+12*Math.sin(u*45),y:315};label="زنجیرهٔ نوپا";}
  else if(u<.72){pos=qbez(er,{x:500,y:20},cis,span(u,.53,.72));label="وزیکول ER → cis";}
  else if(u<.82){pos=qbez(cis,{x:715,y:300},trans,span(u,.72,.82));label="اصلاح در گلژی";}
  else if(u<.95){pos=qbez(trans,{x:842,y:260},pm,span(u,.82,.95));label="وزیکول ترشحی";}
  else{pos=qbez(pm,{x:900,y:175},extra,span(u,.95,.99));label="برون‌ریزی";}
  const beads=Array.from({length:Math.floor(14*span(u,.16,.38))},(_,i)=>dot(286+i*7,322+Math.sin(i)*9,3.5,"#f3c969",.9)).join("");
  return `<g aria-label="مسیر شماتیک ترشح پروتئین"><path d="M270 315Q500 20 650 275Q720 310 780 335Q845 260 870 208" fill="none" stroke="#f0c77d" stroke-width="4" stroke-dasharray="10 10" opacity=".7"></path>${beads}<circle cx="${pos.x}" cy="${pos.y}" r="15" fill="#f3c969" stroke="#fff2bd" stroke-width="4"></circle><text x="${pos.x+22}" y="${pos.y-12}" fill="#f3eada" font-size="18">${label}</text></g>`;
}
function transportVisual(u){
  const visual=[],membrane=`<path d="M865 100V560" stroke="#f0c77d" stroke-width="12" stroke-dasharray="3 10" stroke-linecap="round"></path>`;
  let label="";
  if(u<.28){
    const local=span(u,.1,.28);
    for(let i=0;i<7;i++){const q=fract(2.4*local+i/7);visual.push(dot(lerp(925,812,q),178+i*48,6,"#f3c969",.25+.7*Math.sin(Math.PI*q)));}
    visual.push(`<path d="M925 520H812" stroke="#f3c969" stroke-width="3" stroke-dasharray="7 8"></path><text x="795" y="548" fill="#f3eada" font-size="17">بدون پروتئین و بدون ATP</text>`);
    label="پخش ساده · مولکول خنثی کوچک";
  }else if(u<.48){
    const local=span(u,.28,.48),open=8+12*Math.sin(Math.PI*local);
    visual.push(`<path d="M843 244Q${865-open} 306 843 373M887 244Q${865+open} 306 887 373" fill="none" stroke="#84bfd6" stroke-width="15" stroke-linecap="round"></path>`);
    for(let i=0;i<6;i++){const q=fract(3*local+i/6);visual.push(dot(lerp(925,810,q),306+8*Math.sin((q+i)*Math.PI*2),6,"#b9a5ff",.3+.7*Math.sin(Math.PI*q)));}
    label="کانال یونی · حرکت در امتداد گرادیان الکتروشیمیایی";
  }else if(u<.68){
    const local=span(u,.48,.68),openRight=Math.sin(local*Math.PI*4)>0;
    visual.push(`<path d="M846 258Q${openRight?902:865} 318 846 382M884 258Q${openRight?865:828} 318 884 382" fill="#2a5d76" fill-opacity=".65" stroke="#53dccb" stroke-width="8" stroke-linecap="round"></path>`);
    for(let i=0;i<4;i++){const q=fract(2*local+i/4);visual.push(dot(lerp(920,812,q),318+10*Math.sin((q+i)*Math.PI*2),8,"#8de4ae",.3+.7*Math.sin(Math.PI*q)));}
    label="انتقال تسهیل‌شده · حامل اشباع‌پذیر و برگشت‌پذیر";
  }else if(u<.94){
    const pump=fract(2*span(u,.68,.94)),sodium=pump<.6,local=sodium?pump/.6:(pump-.6)/.4,count=sodium?3:2;
    visual.push(`<rect x="839" y="258" width="52" height="118" rx="22" fill="#2a5d76" stroke="#84bfd6" stroke-width="4"></rect>`);
    for(let i=0;i<count;i++){
      const q=fract(local+i/count),x=sodium?lerp(820,916,q):lerp(916,820,q);
      visual.push(dot(x,302+i*26,7,sodium?"#b9a5ff":"#53dccb",.35+.65*Math.sin(Math.PI*q)));
    }
    visual.push(`<text x="786" y="407" fill="#f3c969" font-size="17">۱ ATP / چرخه</text>`);
    label=sodium?"پمپ Na⁺/K⁺ · ۳ Na⁺ به بیرون":"پمپ Na⁺/K⁺ · ۲ K⁺ به درون";
  }else{
    visual.push(`<path d="M925 210H812" stroke="#f3c969" stroke-width="4" stroke-dasharray="8 7"></path><text x="758" y="205" fill="#f3eada" font-size="16">پخش ساده ← غیرفعال</text><path d="M925 315H812" stroke="#b9a5ff" stroke-width="4" stroke-dasharray="8 7"></path><rect x="849" y="284" width="32" height="62" rx="14" fill="#2a5d76" stroke="#84bfd6" stroke-width="3"></rect><text x="744" y="310" fill="#f3eada" font-size="16">کانال/حامل ← غیرفعال</text><path d="M812 430H925M925 455H812" stroke="#53dccb" stroke-width="4" stroke-dasharray="8 7"></path><text x="747" y="420" fill="#f3eada" font-size="16">پمپ ⇄ فعال + ATP</text>`);
    label="مقایسهٔ انتقال غیرفعال، تسهیل‌شده و فعال";
  }
  return `<g aria-label="برش شماتیک انتقال غشایی">${membrane}${visual.join("")}<text x="785" y="125" fill="#f3eada" font-size="17">بیرون سلول</text><text x="785" y="590" fill="#a9c3c4" font-size="17">${label}</text></g>`;
}
function endocytosisVisual(u){
  const pit={x:870,y:228},endo={x:820,y:270},lyso={x:800,y:405},outside={x:930,y:205};
  let cargo;
  if(u<.28)cargo=qbez(outside,{x:900,y:205},pit,span(u,.02,.28));
  else if(u<.48)cargo=qbez(pit,{x:850,y:245},endo,span(u,.28,.48));
  else cargo=qbez(endo,{x:820,y:340},lyso,span(u,.56,.88));
  let receptor;
  if(u<.28)receptor=pit;
  else if(u<.5)receptor=qbez(pit,{x:850,y:245},endo,span(u,.28,.48));
  else receptor=qbez(endo,{x:902,y:274},{x:872,y:150},span(u,.54,.76));
  const pitDepth=34*span(u,.08,.24)*(1-span(u,.28,.34));
  const salvage=Array.from({length:8},(_,i)=>{const q=span(u,.87+i*.004,.98),a=i*.79,r=8+55*q;return dot(lyso.x+r*Math.cos(a),lyso.y+r*Math.sin(a),4,"#8de4ae",q>0?Math.sin(Math.PI*q):0);}).join("");
  return `<g aria-label="اندوسیتوز شبیه LDL"><path d="M870 130Q${870-pitDepth} 228 870 330" fill="none" stroke="#f0c77d" stroke-width="10" stroke-dasharray="3 9"></path><path d="M930 205Q870 228 820 270Q820 340 800 405" fill="none" stroke="#d7bd8e" stroke-width="3" stroke-dasharray="8 9"></path><path d="M820 270Q902 274 872 150" fill="none" stroke="#53dccb" stroke-width="4" stroke-dasharray="7 7"></path>${dot(cargo.x,cargo.y,11,"#ff7d72",1)}<rect x="${receptor.x-7}" y="${receptor.y-7}" width="14" height="14" rx="3" fill="#53dccb" stroke="#d8fff8" stroke-width="3" transform="rotate(45 ${receptor.x} ${receptor.y})"></rect>${salvage}<text x="754" y="145" fill="#53dccb" font-size="16">بازگشت گیرنده به غشا</text><text x="760" y="448" fill="#f3eada" font-size="17">تجزیه و بازیافت واحدهای کوچک</text></g>`;
}
function atpVisual(u){
  const protons=[],electrons=[],pumpSites=[654,681,708];
  for(let i=0;i<9;i++){
    const q=fract(3*u+i/9),site=pumpSites[i%3];
    protons.push(dot(site+5*Math.sin((q+i)*Math.PI*2),lerp(470,400,smooth(q)),4.5,"#53dccb",.35+.65*Math.sin(Math.PI*q)));
  }
  for(let i=0;i<4;i++){
    const q=fract(4*u+i/4);
    protons.push(dot(720+5*Math.sin((q+i)*Math.PI*2),lerp(512,462,smooth(q)),4.5,"#b9a5ff",.35+.65*Math.sin(Math.PI*q)));
  }
  for(let i=0;i<5;i++){
    const q=fract(2*u+i/5);
    electrons.push(dot(lerp(641,718,q),424+4*Math.sin((q+i)*Math.PI*2),3.5,"#f3c969",.3+.7*Math.sin(Math.PI*q)));
  }
  const rotor=360*4*u,atp=fract(3*u);
  return `<g aria-label="فسفریلاسیون اکسیداتیو شماتیک"><path d="M642 418c35-28 91-19 102 15 11 33-17 73-65 73-50 0-79-58-37-88Z" fill="none" stroke="#ffd7a8" stroke-width="4"></path><path d="M646 430C661 412 671 456 687 431S716 463 738 439M647 474C665 452 676 496 696 469S720 488 733 475" fill="none" stroke="#7e3348" stroke-width="6" stroke-linecap="round"></path>${pumpSites.map((x,i)=>`<rect x="${x-8}" y="411" width="16" height="27" rx="5" fill="#2a5d76" stroke="#84bfd6" stroke-width="3"></rect><text x="${x}" y="405" text-anchor="middle" fill="#f3eada" font-size="12">${["I","III","IV"][i]}</text>`).join("")}${electrons.join("")}${protons.join("")}<path d="M720 507V482" stroke="#fff2bd" stroke-width="7" stroke-linecap="round"></path><g transform="translate(720 472) rotate(${rotor})"><circle r="15" fill="#2a5d76" stroke="#fff2bd" stroke-width="4"></circle><path d="M-9 0H9M0-9V9" stroke="#fff2bd" stroke-width="3" stroke-linecap="round"></path></g><text x="604" y="384" fill="#f3eada" font-size="15">I، III، IV: H⁺ → فضای بین‌غشایی</text><text x="735" y="408" fill="#f3c969" font-size="14">O₂ → H₂O</text><text x="602" y="548" fill="#f3c969" font-size="17" opacity="${.5+.5*Math.sin(Math.PI*atp)}">V: H⁺ → ماتریکس · ADP + Pi → ATP</text></g>`;
}

function updateSimulationVisual(){
  const scenario=SCENARIOS[state.scenario],u=fract(state.simTime/scenario.period);
  qs("#particleLayer").innerHTML=state.scenario==="protein"?proteinVisual(u):state.scenario==="transport"?transportVisual(u):state.scenario==="endocytosis"?endocytosisVisual(u):atpVisual(u);
  const mito=qs("#mitochondrionMotion");
  if(mito)mito.setAttribute("transform",`translate(0 ${Math.sin(u*Math.PI*2)*3}) rotate(${Math.sin(u*Math.PI*2)*1.4} 686 458)`);
  qs('[data-testid="sim-scrubber"]').max=String(scenario.period);
  qs('[data-testid="sim-scrubber"]').value=String(state.simTime);
  qs('[data-testid="sim-time"]').textContent=formatTime(state.simTime);
  const processLabel=`${scenario.fa} · ${milestoneFor(scenario,u)} · زمان روایت آموزشی`;
  if(processLabel!==lastProcessLabel){qs("#processLabel").textContent=processLabel;lastProcessLabel=processLabel;}
  updateRoot();
}
function setPlaying(value,notify=true){
  state.playing=Boolean(value);lastFrame=performance.now();updateControls();persist();
  if(notify){const text=state.playing?"شبیه‌سازی پخش شد":"شبیه‌سازی مکث شد";toast(text);announce(text);}
}
function startScenario(id,play=true,reset=true){
  if(!SCENARIOS[id])return;
  if(quiz?.active){toast("برای تغییر فرایند، ابتدا از آزمون خارج شوید");announce("تغییر فرایند هنگام آزمون در دسترس نیست");return;}
  if(state.modal)closeModal(false);
  state.scenario=id;if(reset)state.simTime=0;
  setPlaying(play,false);updateSimulationVisual();persist();
  toast(`${SCENARIOS[id].fa} ${play?"در حال پخش است":"آماده است"}`);
  announce(`فرایند ${SCENARIOS[id].fa} انتخاب شد`);
}
function resetSimulation(){state.playing=false;state.simTime=0;lastFrame=performance.now();updateSimulationVisual();updateControls();persist();toast("زمان به آغاز برگشت");}

function startQuiz(){
  if(quiz?.active){retryQuiz();return;}
  const targets=hotspotSet(true).map(point=>point.id);
  if(targets.length<2){toast("برای این ساختار نقطهٔ کافی وجود ندارد");return;}
  closeCompare(false);closeCallout(false);if(state.drawerOpen)closeLibrary(false);if(state.layersOpen)state.layersOpen=false;
  quiz={active:true,hotspotIds:[...targets],order:shuffle(targets),index:0,score:0,locked:false,feedback:"",prePlaying:state.playing,preAuto:state.autoRotate,preRotation:state.rotation,motionRevision,timer:0};
  state.playing=false;state.autoRotate=false;state.rotation=0;updateWorld();renderSceneSelection();renderHotspots();renderQuiz();updateControls();
  announce(`آزمون آغاز شد؛ ${quiz.order.length} پرسش`);
  setTimeout(()=>qs("#quizPanel")?.focus(),0);
}
function renderQuiz(){
  const panel=qs("#quizPanel");
  if(!quiz?.active){panel.hidden=true;return;}
  panel.hidden=false;
  if(quiz.index>=quiz.order.length){
    panel.innerHTML=`<div><h3>آزمون تمام شد</h3><p>امتیاز شما ${faNum(quiz.score)} از ${faNum(quiz.order.length)} است. هر بار ترتیب تازه می‌شود.</p></div><div class="quiz-actions"><button class="action-button primary" type="button" data-quiz-retry>تلاش دوباره</button><button class="action-button" type="button" data-quiz-exit>خروج</button></div>`;return;
  }
  const targetPoint=HOTSPOTS.find(point=>point.id===quiz.order[quiz.index]),target=BY_ID.get(targetPoint.component);
  panel.innerHTML=`<div><h3>نقطهٔ «${escapeHTML(targetPoint.label)}» را پیدا کنید</h3><p>${quiz.feedback||richText(target.function)} — شمارهٔ درست را در نمای سلول انتخاب کنید.</p></div><div><div class="quiz-meta"><span>${faNum(quiz.index+1)} از ${faNum(quiz.order.length)}</span><span>امتیاز ${faNum(quiz.score)}</span></div><div class="quiz-actions"><button class="action-button" type="button" data-quiz-exit>خروج</button></div></div>`;
}
function answerQuiz(button){
  if(!quiz?.active||quiz.locked||quiz.index>=quiz.order.length)return;
  quiz.locked=true;
  const target=quiz.order[quiz.index],choice=button.dataset.hotspotId,correct=choice===target,targetPoint=HOTSPOTS.find(point=>point.id===target);
  if(correct){quiz.score++;quiz.feedback=`درست — ${targetPoint.label}`;button.classList.add("is-answer");}
  else{
    quiz.feedback=`نادرست — پاسخ درست ${targetPoint.label} است.`;button.classList.add("is-wrong");
    qs(`[data-hotspot-id="${target}"]`,qs("#hotspotLayer"))?.classList.add("is-answer");
  }
  renderQuiz();announce(quiz.feedback);
  const run=quiz;
  quiz.timer=setTimeout(()=>{if(quiz!==run||!quiz.active)return;quiz.index++;quiz.locked=false;quiz.feedback="";renderHotspots();renderQuiz();if(quiz.index>=quiz.order.length)announce(`آزمون تمام شد؛ امتیاز ${quiz.score} از ${quiz.order.length}`);setTimeout(()=>{const target=qs("[data-quiz-retry]")||qs("#quizPanel");target?.focus();},0);},950);
}
function retryQuiz(){if(!quiz)return;clearTimeout(quiz.timer);const previous=quiz.order.join("|");let next=shuffle(quiz.order);for(let tries=0;next.join("|")===previous&&quiz.order.length>1&&tries<8;tries++)next=shuffle(quiz.order);quiz.order=next;quiz.index=0;quiz.score=0;quiz.locked=false;quiz.feedback="";renderHotspots();renderQuiz();announce("آزمون با ترتیب تازه آغاز شد");setTimeout(()=>qs("#quizPanel")?.focus(),0);}
function exitQuiz(restore=true,focusExit=true){
  if(!quiz?.active)return;
  clearTimeout(quiz.timer);const prior=quiz;quiz=null;qs("#quizPanel").hidden=true;
  if(restore){const motionUnchanged=prior.motionRevision===motionRevision;state.playing=motionUnchanged?prior.prePlaying:false;state.autoRotate=motionUnchanged?prior.preAuto:false;state.rotation=prior.preRotation;lastFrame=performance.now();}
  renderSceneSelection();renderHotspots();updateControls();announce("از آزمون خارج شدید");
  if(focusExit)setTimeout(()=>qs("#quizAction")?.focus(),0);
}

function animationFrame(now){
  const dt=Math.min(.12,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
  let simChanged=false,viewChanged=false;
  if(state.playing){state.simTime=(state.simTime+dt*state.speed)%SCENARIOS[state.scenario].period;simChanged=true;}
  if(state.autoRotate&&!state.modal&&!quiz?.active){state.rotation=(state.rotation+dt*5)%360;viewChanged=true;}
  if(simChanged)updateSimulationVisual();
  if(viewChanged)updateWorld();
  if((simChanged||viewChanged)&&now-lastPersist>1800){persist();lastPersist=now;}
  requestAnimationFrame(animationFrame);
}

function setNav(name){
  qsa("[data-testid^='nav-']").forEach(button=>{
    if(button.dataset.testid===`nav-${name}`)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
  });
}
function modalContent(type){
  const item=current(),related=(RELATED[item.id]||[]).map(id=>BY_ID.get(id));
  if(type==="lesson")return [`درس کوتاه: ${item.fa}`,`<p>${richText(item.summary)}</p><h3>سه ایستگاه یادگیری</h3><ol><li><strong>هندسه:</strong> ${richText(item.size)}؛ جایگاه: ${richText(item.location)}.</li><li><strong>ماده و کار:</strong> ${richText(item.composition)}. ${richText(item.function)}</li><li><strong>رفت‌وآمد:</strong> ${richText(item.io)}</li></ol><h3>یک نکتهٔ مهم</h3><p>${richText(item.dynamics)}</p><button class="action-button primary" type="button" data-modal-scenario="${item.scenario}">دیدن ${SCENARIOS[item.scenario].fa}</button>`];
  if(type==="microscopic")return [`نمای نزدیک ${item.fa}`,`<div class="system-map"><div class="system-node"><strong>مقیاس تقریبی</strong><span>${richText(item.size)}</span></div><div class="system-node"><strong>ترکیب</strong><span>${richText(item.composition)}</span></div><div class="system-node"><strong>جایگاه</strong><span>${richText(item.location)}</span></div></div><h3>اگر واقعاً بزرگ‌نمایی کنیم</h3><p>رنگ‌ها قراردادی‌اند و اندازهٔ ${escapeHTML(item.fa)} نسبت به اجزای دیگر در نمای کلی عمداً برای آموزش تغییر کرده است. این تصویر جای میکروسکوپ الکترونی یا دادهٔ توموگرافی را نمی‌گیرد.</p><p class="source-note">${richText(item.source)}</p>`];
  if(type==="clinical")return [`زمینهٔ زیست‌پزشکی ${item.fa}`,`<h3>ارتباط شناخته‌شده</h3><p>${richText(item.medical)}</p><h3>مرز تفسیر</h3><p>این ارتباط به معنی تشخیص یا علت مستقیم در یک فرد نیست. نوع سلول، ژن، بافت و شرایط آزمایش نتیجه را تغییر می‌دهد.</p><p class="source-note">مرجع آموزشی: ${richText(item.source)}</p>`];
  if(type==="system")return [`${item.fa} در شبکهٔ سلول`,`<p>${richText(item.interactions)}</p><div class="system-map">${related.map(rel=>`<button class="system-node" type="button" data-modal-select="${rel.id}"><strong>${escapeHTML(rel.fa)}</strong><span>${richText(rel.function)}</span></button>`).join("")}</div><h3>فرایند مرتبط</h3><p>${escapeHTML(SCENARIOS[item.scenario].fa)}: ${richText(SCENARIOS[item.scenario].caveat)}</p><button class="action-button primary" type="button" data-modal-scenario="${item.scenario}">باز کردن خط زمان</button>`];
  if(type==="systems")return ["سامانه‌های زندهٔ سلول",`<p>چهار روایت تعاملی زیر روی یک ساعت قطعی اجرا می‌شوند؛ هر فریم فقط تابع زمان است، پس مکث و پیمایش دقیقاً همان وضعیت را بازمی‌سازد.</p><div class="system-map">${Object.entries(SCENARIOS).map(([id,s])=>`<button class="system-node" type="button" data-modal-scenario="${id}"><strong>${escapeHTML(s.fa)}</strong><span>${richText(s.caveat)}</span></button>`).join("")}</div>`];
  if(type==="lessons")return ["درس‌های ساختار سلول",`<p>هر درس از هندسه به کارکرد و سپس به شبکهٔ هم‌کنش می‌رود.</p><div class="system-map">${COMPONENTS.map(part=>`<button class="system-node" type="button" data-modal-select="${part.id}"><strong>${escapeHTML(part.fa)}</strong><span>${richText(part.summary)}</span></button>`).join("")}</div>`];
  if(type==="notes")return ["یادداشت‌های من",`<label for="noteArea">یادداشت محلی دربارهٔ سلول</label><textarea class="note-area" id="noteArea" maxlength="20000" placeholder="مشاهده، پرسش یا نکتهٔ خود را بنویسید…">${escapeHTML(state.notes)}</textarea><div class="settings-row"><span id="noteStatus">تغییرها فقط روی همین مرورگر ذخیره می‌شوند.</span><button class="action-button primary" type="button" data-modal-close>ذخیره و بستن</button></div>`];
  if(type==="profile")return ["تنظیمات و دربارهٔ سلول زنده",`<p>سلول زنده یک اطلس فارسی آفلاین برای سلول جانوری هسته‌دارِ تعمیم‌یافته در اینترفاز است.</p><div class="settings-row"><span>زبان و جهت رابط</span><strong>فارسی · راست‌به‌چپ</strong></div><div class="settings-row"><span>ترجیح حرکت کمتر</span><strong>${reducedMotion.matches?"فعال؛ شروع خودکار خاموش است":"در سامانه فعال نیست"}</strong></div><div class="settings-row"><span>ذخیرهٔ محلی</span><span>انتخاب، نشان‌ها، یادداشت، سرعت، زمان و لایه‌ها</span></div><h3>پاک‌کردن دادهٔ همین برنامه</h3><p>این کار هیچ دادهٔ دیگری را لمس نمی‌کند و برای تأیید به دو بار انتخاب نیاز دارد.</p><button class="danger-button" type="button" data-reset-saved>بازنشانی دادهٔ ذخیره‌شده</button>`];
  if(type==="fidelity"){
    const s=SCENARIOS[state.scenario];
    return [`دقت و فرض‌های ${s.fa}`,`<p>${escapeHTML(s.caveat)}</p><h3>چه چیزی مدل می‌شود؟</h3><ul><li>هندسه و مسیرهای کیفیِ سازگار با زیست‌شناسی سلول</li><li>حرکت قطعی، قابل مکث و قابل پیمایش با یک حلقهٔ زمانی</li><li>ترتیب علّیِ مراحل برای یادگیری</li></ul><h3>چه چیزی مدل نمی‌شود؟</h3><ul><li>استوکیومتری کامل، برخورد مولکولی و سینتیک ویژهٔ یک ردهٔ سلولی</li><li>مقیاس واقعی اندازه، تعداد، غلظت یا زمان زیستی</li><li>پیش‌بینی درمانی یا اعتبار بالینی</li></ul><p class="source-note">این مدل «کل سلول پیش‌بین» نیست؛ اطلس سه‌بعدی‌نما با پویایی فیزیک‌الهام و چهار روایت زیست‌فیزیکی است.</p>`];
  }
  return ["سلول زنده","<p>محتوا در دسترس است.</p>"];
}
function setModalBackground(inert){
  [qs(".site-header"),qs(".intro-strip"),qs("#exploreView"),qs(".timeline"),qs('[data-testid="library-open"]'),qs("#comparePanel")].forEach(element=>{if(element)element.inert=inert;});
}
function openModal(type,opener=document.activeElement){
  closeCompare(false);closeCallout(false);if(state.drawerOpen)closeLibrary(false);
  if(!state.modal)modalResume={playing:state.playing,autoRotate:state.autoRotate,motionRevision};
  modalOpener=opener;state.modal=type;state.playing=false;state.autoRotate=false;
  const [title,body]=modalContent(type);qs("#modalTitle").textContent=title;qs("#modalBody").innerHTML=body;qs("#modalBackdrop").hidden=false;setModalBackground(true);
  const navMap={systems:"systems",lessons:"lessons",notes:"notes"};setNav(navMap[type]||"explore");updateControls();
  setTimeout(()=>qs("#modalClose").focus(),0);announce(`پنجرهٔ ${title} باز شد`);
}
function closeModal(restore=true){
  if(!state.modal)return;
  const prior=modalResume;state.modal=null;qs("#modalBackdrop").hidden=true;setModalBackground(false);setNav("explore");
  if(restore&&prior){const motionUnchanged=prior.motionRevision===motionRevision;state.playing=motionUnchanged?prior.playing:false;state.autoRotate=motionUnchanged?prior.autoRotate:false;lastFrame=performance.now();}
  modalResume=null;updateControls();persist();
  const focusTarget=modalOpener;modalOpener=null;if(focusTarget?.isConnected)setTimeout(()=>focusTarget.focus(),0);
  announce("پنجره بسته شد");
}
function resetSavedState(button){
  if(button.dataset.confirmed!=="true"){
    button.dataset.confirmed="true";button.textContent="برای تأیید، دوباره بزنید";toast("برای تأیید بازنشانی، دکمه را دوباره بزنید");
    setTimeout(()=>{if(button.isConnected){delete button.dataset.confirmed;button.textContent="بازنشانی دادهٔ ذخیره‌شده";}},4500);return;
  }
  try{localStorage.removeItem(STORAGE_KEY);}catch(error){}
  setModalBackground(false);
  Object.assign(state,{...defaults,bookmarks:[],notes:"",layers:{...defaultLayers},playing:false,isolated:false,sectioned:false,layersOpen:false,compareOpen:false,query:"",savedOnly:false,callout:null,drawerOpen:false,modal:null});
  if(quiz?.timer)clearTimeout(quiz.timer);
  quiz=null;modalResume=null;modalOpener=null;qs("#modalBackdrop").hidden=true;renderAll();toast("دادهٔ سلول زنده بازنشانی شد");setTimeout(()=>qs('[data-testid="brand-home"]')?.focus(),0);
}

function setDrawerBackground(inert){
  [qs(".site-header"),qs(".intro-strip"),qs(".viewer-panel"),qs(".info-panel"),qs(".learning-section"),qs(".timeline"),qs('[data-testid="library-open"]'),qs("#comparePanel")].forEach(element=>{if(element)element.inert=inert;});
}
function syncDrawerAccessibility(){
  const panel=qs("#libraryPanel"),closed=mobileQuery.matches&&!state.drawerOpen;
  panel.inert=closed;panel.setAttribute("aria-hidden",String(closed));
  qsa('[aria-controls="libraryPanel"]').forEach(trigger=>trigger.setAttribute("aria-expanded",String(state.drawerOpen)));
}
function openLibrary(opener=document.activeElement){
  if(state.drawerOpen)return;
  if(quiz?.active)exitQuiz(true,false);closeCompare(false);closeCallout(false);if(state.layersOpen)state.layersOpen=false;
  drawerOpener=opener;setNav("library");
  if(mobileQuery.matches){state.drawerOpen=true;const panel=qs("#libraryPanel");panel.dataset.open="true";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");qs("#drawerBackdrop").dataset.open="true";syncDrawerAccessibility();setDrawerBackground(true);setTimeout(()=>qs("#componentSearch").focus(),40);}
  else{qs("#libraryPanel").scrollIntoView({block:"nearest"});qs("#componentSearch").focus();}
  announce("کتابخانهٔ اجزا آماده است");
}
function closeLibrary(restore=true){
  if(!state.drawerOpen)return;
  state.drawerOpen=false;const panel=qs("#libraryPanel");panel.dataset.open="false";panel.removeAttribute("role");panel.removeAttribute("aria-modal");qs("#drawerBackdrop").dataset.open="false";syncDrawerAccessibility();setDrawerBackground(false);setNav("explore");
  if(restore&&drawerOpener?.isConnected)setTimeout(()=>drawerOpener.focus(),0);drawerOpener=null;
}
function resetViewer(){
  state.rotation=0;state.tilt=0;state.zoom=1;state.isolated=false;state.sectioned=false;state.layers={...defaultLayers};state.layersOpen=false;state.autoRotate=false;closeCallout(false);closeCompare(false);
  renderSceneSelection();renderHotspots();updateWorld();updateControls();persist();toast("نمای سلول بازنشانی شد");
}

qs("#componentList").addEventListener("click",event=>{const button=event.target.closest("[data-component-id]");if(button)selectComponent(button.dataset.componentId);});
qs("#componentSearch").addEventListener("input",event=>{state.query=event.target.value;if(!state.query)state.savedOnly=false;renderList();});
qs("#savedFilter").addEventListener("click",()=>{state.savedOnly=!state.savedOnly;renderList();announce(state.savedOnly?"فقط نشان‌شده‌ها نمایش داده می‌شوند":"همهٔ ساختارها نمایش داده می‌شوند");});
qs("#viewAll").addEventListener("click",()=>{state.query="";state.savedOnly=false;qs("#componentSearch").value="";renderList();announce("فیلترها پاک شدند");});
qs('[data-testid="bookmarks-toggle"]').addEventListener("click",()=>{
  const id=state.selected,index=state.bookmarks.indexOf(id);
  if(index>=0)state.bookmarks.splice(index,1);else state.bookmarks.push(id);
  renderList();renderInfo();persist();toast(index>=0?"از نشان‌شده‌ها حذف شد":"در نشان‌شده‌ها ذخیره شد");
});

qs("#learningGrid").addEventListener("click",event=>{
  const card=event.target.closest("[data-card-type]");if(!card)return;
  const type=card.dataset.cardType;
  if(type==="compare")openCompare();else if(type==="process")startScenario(current().scenario,true,true);else openModal(type,card);
});
qs("#lessonAction").addEventListener("click",event=>openModal("lesson",event.currentTarget));
qs("#animateAction").addEventListener("click",()=>startScenario(current().scenario,true,true));
qs("#quizAction").addEventListener("click",startQuiz);
qs("#compareAction").addEventListener("click",event=>openCompare(event.currentTarget));

qs("#hotspotLayer").addEventListener("click",event=>{
  const button=event.target.closest("[data-hotspot-id]");if(!button||button.disabled)return;
  if(quiz?.active)answerQuiz(button);else openCallout(button.dataset.hotspotId);
});
qs("#hotspotCallout").addEventListener("click",event=>{
  if(event.target.closest("[data-callout-close]"))closeCallout();
  const select=event.target.closest("[data-callout-select]");if(select)selectComponent(select.dataset.calloutSelect);
});
qs("#quizPanel").addEventListener("click",event=>{
  if(event.target.closest("[data-quiz-retry]"))retryQuiz();
  if(event.target.closest("[data-quiz-exit]"))exitQuiz(true);
});

qs("#comparePanel").addEventListener("click",event=>{if(event.target.closest("[data-compare-close]"))closeCompare();});
qs("#comparePanel").addEventListener("change",event=>{if(event.target.id==="comparePicker"){state.compareId=event.target.value;renderCompare();setTimeout(()=>qs("#comparePicker")?.focus(),0);announce(`مقایسه با ${BY_ID.get(state.compareId).fa}`);}});

qs('[data-testid="brand-home"]').addEventListener("click",()=>{if(state.modal)closeModal(false);setNav("explore");selectComponent("nucleus");resetViewer();qs("#exploreView").scrollIntoView({block:"start"});});
qs('[data-testid="nav-explore"]').addEventListener("click",()=>{if(state.modal)closeModal();closeCompare(false);closeLibrary(false);setNav("explore");qs("#exploreView").scrollIntoView({behavior:reducedMotion.matches?"auto":"smooth",block:"start"});});
qs('[data-testid="nav-systems"]').addEventListener("click",event=>openModal("systems",event.currentTarget));
qs('[data-testid="nav-lessons"]').addEventListener("click",event=>openModal("lessons",event.currentTarget));
qs('[data-testid="nav-library"]').addEventListener("click",event=>openLibrary(event.currentTarget));
qs('[data-testid="nav-notes"]').addEventListener("click",event=>openModal("notes",event.currentTarget));
qs('[data-testid="profile"]').addEventListener("click",event=>openModal("profile",event.currentTarget));
qs("#headerSearchButton").addEventListener("click",event=>openLibrary(event.currentTarget));
qs('[data-testid="library-open"]').addEventListener("click",event=>openLibrary(event.currentTarget));
qs('[data-testid="library-close"]').addEventListener("click",()=>closeLibrary());
qs("#drawerBackdrop").addEventListener("click",()=>closeLibrary());

qs("#modalClose").addEventListener("click",()=>closeModal());
qs("#modalBackdrop").addEventListener("click",event=>{if(event.target===event.currentTarget)closeModal();});
qs("#modalBody").addEventListener("input",event=>{if(event.target.id==="noteArea"){state.notes=event.target.value;persist();const status=qs("#noteStatus");if(status)status.textContent="ذخیره شد.";}});
qs("#modalBody").addEventListener("click",event=>{
  const close=event.target.closest("[data-modal-close]");if(close){closeModal();return;}
  const scenario=event.target.closest("[data-modal-scenario]");if(scenario){const id=scenario.dataset.modalScenario;modalResume=null;closeModal(false);startScenario(id,true,true);return;}
  const select=event.target.closest("[data-modal-select]");if(select){closeModal();selectComponent(select.dataset.modalSelect);return;}
  const reset=event.target.closest("[data-reset-saved]");if(reset)resetSavedState(reset);
});

qs('[data-testid="tool-rotate"]').addEventListener("click",()=>{state.autoRotate=!state.autoRotate;updateControls();persist();announce(state.autoRotate?"چرخش خودکار روشن شد":"چرخش خودکار خاموش شد");});
qs('[data-testid="auto-rotate"]').addEventListener("click",()=>{state.autoRotate=!state.autoRotate;updateControls();persist();announce(state.autoRotate?"چرخش خودکار روشن شد":"چرخش خودکار خاموش شد");});
qs('[data-testid="tool-zoom"]').addEventListener("click",()=>{state.zoom=clamp(state.zoom+.2,.68,2.2);updateWorld();persist();announce(`بزرگ‌نمایی ${faNum(Math.round(state.zoom*100))} درصد`);});
qs('[data-testid="tool-isolate"]').addEventListener("click",()=>{state.isolated=!state.isolated;renderSceneSelection();renderHotspots();updateControls();announce(state.isolated?`${current().fa} جدا شد`:"همهٔ ساختارها بازگشتند");});
qs('[data-testid="tool-section"]').addEventListener("click",()=>{state.sectioned=!state.sectioned;renderSceneSelection();updateControls();announce(state.sectioned?"برش سلولی باز شد":"نمای کامل سلول بازگشت");});
qs('[data-testid="tool-layers"]').addEventListener("click",()=>{
  closeCompare(false);closeCallout(false);
  state.layersOpen=!state.layersOpen;
  announce(state.layersOpen?"راهنمای لایه‌های زیستی باز شد؛ وضعیت هر لایه را می‌توانید جداگانه تغییر دهید":"راهنمای لایه‌های زیستی بسته شد؛ انتخاب لایه‌ها حفظ شد");
  updateControls();
  if(state.layersOpen)setTimeout(()=>qs("#layersLegend [data-layer]")?.focus(),0);
  else setTimeout(()=>qs('[data-testid="tool-layers"]')?.focus(),0);
});
qs('[data-testid="tool-compare"]').addEventListener("click",()=>state.compareOpen?closeCompare():openCompare());
qs('[data-testid="tool-reset"]').addEventListener("click",resetViewer);
qs("#layersLegend").addEventListener("change",event=>{const input=event.target.closest("[data-layer]");if(!input)return;state.layers[input.dataset.layer]=input.checked;renderSceneSelection();renderHotspots();updateRoot();persist();announce(`${input.parentElement.textContent.trim()} ${input.checked?"نمایان":"پنهان"} شد`);});

qs('[data-testid="sim-play"]').addEventListener("click",()=>setPlaying(true));
qs('[data-testid="sim-pause"]').addEventListener("click",()=>setPlaying(false));
qs('[data-testid="sim-reset"]').addEventListener("click",resetSimulation);
qs("#simSpeed").addEventListener("change",event=>{state.speed=Number(event.target.value);updateControls();persist();announce(`سرعت ${state.speed} برابر شد`);});
qs("#scenarioSelect").addEventListener("change",event=>startScenario(event.target.value,false,true));
qs("#fidelityButton").addEventListener("click",event=>openModal("fidelity",event.currentTarget));
const scrubber=qs('[data-testid="sim-scrubber"]');let scrubResume=false;
function beginScrub(){scrubResume=state.playing;if(state.playing)setPlaying(false,false);}
function endScrub(){if(scrubResume)setPlaying(true,false);scrubResume=false;persist();}
scrubber.addEventListener("pointerdown",beginScrub);scrubber.addEventListener("pointerup",endScrub);scrubber.addEventListener("pointercancel",endScrub);
scrubber.addEventListener("keydown",event=>{if(["ArrowLeft","ArrowRight","Home","End","PageUp","PageDown"].includes(event.key)&&!event.repeat)beginScrub();});
scrubber.addEventListener("keyup",endScrub);
scrubber.addEventListener("input",event=>{state.simTime=clamp(Number(event.target.value)||0,0,SCENARIOS[state.scenario].period);updateSimulationVisual();});

const viewer=qs("#viewerCanvas"),pointers=new Map();let gesture=null;
viewer.addEventListener("pointerdown",event=>{
  if(event.target.closest("button,input,select,textarea"))return;
  state.dragMoved=false;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});viewer.setPointerCapture?.(event.pointerId);
  if(pointers.size===1)gesture={x:event.clientX,y:event.clientY,rotation:state.rotation,tilt:state.tilt};
  else if(pointers.size===2){const pts=[...pointers.values()],d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);gesture={distance:d,zoom:state.zoom};}
});
viewer.addEventListener("pointermove",event=>{
  if(!pointers.has(event.pointerId))return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointers.size===2){const pts=[...pointers.values()],d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(gesture?.distance){state.zoom=clamp(gesture.zoom*d/gesture.distance,.68,2.2);state.dragMoved=true;updateWorld();event.preventDefault();}}
  else if(pointers.size===1&&gesture?.x!=null){const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;if(Math.hypot(dx,dy)>5)state.dragMoved=true;state.rotation=gesture.rotation+dx*.35;state.tilt=clamp(gesture.tilt-dy*.12,-24,24);if(state.dragMoved){state.autoRotate=false;updateWorld();updateControls();event.preventDefault();}}
});
function endPointer(event){pointers.delete(event.pointerId);if(!pointers.size){persist();setTimeout(()=>state.dragMoved=false,0);}else if(pointers.size===1){const p=[...pointers.values()][0];gesture={x:p.x,y:p.y,rotation:state.rotation,tilt:state.tilt};}}
viewer.addEventListener("pointerup",endPointer);viewer.addEventListener("pointercancel",endPointer);
viewer.addEventListener("click",event=>{if(state.dragMoved){event.preventDefault();event.stopPropagation();}},true);
// Plain wheel must scroll the PAGE. Previously this swallowed every wheel
// event over the canvas, so scrolling past the cell trapped the user and
// silently ratcheted the zoom instead. ctrl/meta+wheel is the conventional
// zoom gesture and is what a trackpad pinch already emits.
viewer.addEventListener("wheel",event=>{
  if(!event.ctrlKey&&!event.metaKey)return;
  event.preventDefault();
  state.zoom=clamp(state.zoom+(event.deltaY<0?.1:-.1),.68,2.2);
  updateWorld();persist();
},{passive:false});
viewer.addEventListener("keydown",event=>{
  if(event.target!==viewer)return;
  if(event.key==="ArrowLeft"){state.rotation-=8;event.preventDefault();}
  else if(event.key==="ArrowRight"){state.rotation+=8;event.preventDefault();}
  else if(event.key==="ArrowUp"){state.tilt=clamp(state.tilt+4,-24,24);event.preventDefault();}
  else if(event.key==="ArrowDown"){state.tilt=clamp(state.tilt-4,-24,24);event.preventDefault();}
  else if(event.key==="+"||event.key==="="){state.zoom=clamp(state.zoom+.1,.68,2.2);event.preventDefault();}
  else if(event.key==="-"||event.key==="_"){state.zoom=clamp(state.zoom-.1,.68,2.2);event.preventDefault();}
  else return;
  state.autoRotate=false;updateWorld();updateControls();persist();
});
qs("#cellSvg").addEventListener("click",event=>{if(state.dragMoved||quiz?.active)return;const target=event.target.closest("[data-svg-component]");if(target)selectComponent(target.dataset.svgComponent);});
qsa("[data-svg-component]").forEach(target=>target.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&!quiz?.active){event.preventDefault();selectComponent(event.currentTarget.dataset.svgComponent);}}));

document.addEventListener("keydown",event=>{
  if(event.key==="Tab"&&(state.modal||state.drawerOpen)){
    const trapRoot=state.modal?qs("#modalDialog"):qs("#libraryPanel");
    const focusable=qsa('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',trapRoot).filter(el=>!el.hidden&&el.offsetParent!==null);
    if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
  if(event.key!=="Escape")return;
  if(state.modal)closeModal();else if(state.drawerOpen)closeLibrary();else if(state.compareOpen)closeCompare();else if(state.callout)closeCallout();else if(state.layersOpen){state.layersOpen=false;updateControls();setTimeout(()=>qs('[data-testid="tool-layers"]')?.focus(),0);}else if(quiz?.active)exitQuiz(true);else if(isFocusMode()){setFocusMode(false);qs('[data-testid="tool-focus"]').focus();}
});
document.addEventListener("visibilitychange",()=>{lastFrame=performance.now();});
window.addEventListener("beforeunload",persist);
window.addEventListener("resize",()=>{clearTimeout(hotspotResizeTimer);hotspotResizeTimer=setTimeout(updateHotspots,50);});
mobileQuery.addEventListener?.("change",event=>{if(!event.matches&&state.drawerOpen)closeLibrary(false);syncDrawerAccessibility();renderSceneSelection();updateHotspots();});
reducedMotion.addEventListener?.("change",event=>{motionRevision++;if(event.matches){state.playing=false;state.autoRotate=false;updateControls();toast("حرکت کمتر فعال شد؛ پخش خودکار متوقف است");}});

renderAll();
syncDrawerAccessibility();
updateSimulationVisual();
requestAnimationFrame(animationFrame);

// ---- Rail and focus wiring ----
qs("#app").dataset.rail = "expanded";
qs("#app").dataset.focus = "false";
qs('[data-testid="rail-toggle"]').addEventListener("click", () => {
  setRailCollapsed(qs("#app").dataset.rail !== "collapsed");
});
qs('[data-testid="tool-focus"]').addEventListener("click", () => setFocusMode(!isFocusMode()));
