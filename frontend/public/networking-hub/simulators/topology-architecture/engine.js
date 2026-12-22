
(() => {
'use strict';
const cfg = window.LAB_CONFIG;
if (!cfg) { document.body.innerHTML = '<p style="color:white;padding:2rem">Simulator configuration is missing.</p>'; return; }
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root = $('#app');
const state = {scenario:0,step:0,playing:false,timer:null,completed:false,logs:[],doneScenarios:new Set(),nodes:cfg.nodes,links:cfg.links};
const completionKey = `network-lab-topic-${cfg.topic}`;
function stage(){return cfg.scenarios[state.scenario].steps[state.step]}
function render(){
 root.innerHTML = `
 <div class="shell">
  <div class="topbar">
   <div class="brand"><div class="brandmark">⌁</div><div class="brandname">NETWORK LAB <small>SECURITY TESTING PORTFOLIO / INTERACTIVE SERIES</small></div></div>
   <div class="topstatus"><span class="pill"><i class="dot"></i> LOCAL SIMULATION</span><span class="pill">TOPIC ${String(cfg.topic).padStart(2,'0')} / 10</span></div>
  </div>
  <section class="hero"><div><div class="eyebrow">FIELD SIMULATOR • ${esc(cfg.kicker)}</div><h1>${esc(cfg.title)}</h1><p>${esc(cfg.description)}</p></div><div class="hero-side"><div class="topic-no">${String(cfg.topic).padStart(2,'0')}</div><span class="pill">GUIDED LAB MODE</span></div></section>
  <div class="progress-track">${Array.from({length:10},(_,i)=>`<a class="${i+1===cfg.topic?'active':i+1<cfg.topic?'done':''}" title="Topic ${i+1}"></a>`).join('')}</div>
  <div class="layout">
   <section class="card canvas-card">
    <div class="card-head"><div><div class="card-kicker">Network topology / live packet path</div><div class="card-title">Simulation canvas</div></div><div class="canvas-tools"><button class="mini-btn" id="fitBtn">FIT VIEW</button><button class="mini-btn" id="resetViewBtn">RESET</button></div></div>
    <div class="topology"><svg id="topology" viewBox="0 0 950 500" role="img" aria-label="Interactive network topology"></svg></div>
    <div class="canvas-footer"><span id="canvasStatus">● READY • SELECT A SCENARIO</span><span>PACKET MOTION / EVENT-DRIVEN MODEL</span></div>
    <div class="controlbar">
      <div class="control-group"><button class="btn ghost" id="resetBtn">↺ Reset</button><button class="btn" id="stepBtn">Step →</button><button class="btn primary" id="playBtn">▶ Auto play</button><span class="stepcount" id="stepCount"></span></div>
      <div class="control-group"><select id="scenarioSelect" aria-label="Select scenario" style="margin:0;min-width:190px"></select></div>
    </div>
   </section>
   <aside class="inspector">
    <section class="card"><div class="card-head"><div><div class="card-kicker">Protocol / device inspector</div><div class="card-title">Current event</div></div><span class="badge" id="eventBadge">READY</span></div>
      <div class="card-body"><div class="stage-number" id="stageNumber">STAGE 00</div><div class="stage-title" id="stageTitle">Ready to simulate</div><div class="stage-detail" id="stageDetail">Choose a guided scenario and step through the packet journey.</div><div class="data-list" id="fieldList"></div></div>
    </section>
    <section class="card"><div class="card-head"><div><div class="card-kicker">Live telemetry</div><div class="card-title">Lab monitor</div></div></div>
      <div class="card-body"><div class="metric-grid"><div class="metric"><strong id="metricStep">0/0</strong><span>Stages</span></div><div class="metric"><strong id="metricEvents">0</strong><span>Events</span></div><div class="metric"><strong id="metricPath">—</strong><span>Path state</span></div><div class="metric"><strong id="metricPdu">—</strong><span>Active PDU</span></div></div></div>
    </section>
   </aside>
  </div>
  <div class="below">
   <section class="card"><div class="card-head"><div><div class="card-kicker">Guided investigation</div><div class="card-title">Packet journey timeline</div></div><span class="pill" id="scenarioSummary"></span></div><div class="card-body"><div class="trace-list" id="traceList"></div></div></section>
   <section class="card"><div class="card-head"><div><div class="card-kicker">Event stream</div><div class="card-title">Simulation console</div></div><span class="pill">LOCAL / DETERMINISTIC</span></div><div class="card-body"><div class="logbox" id="logBox"><div class="logline"><span class="logtime">00:00.000</span><span class="logtype">SYSTEM</span><span class="logmsg">Lab initialized. Awaiting packet event.</span></div></div></div></section>
  </div>
  <section class="card tools-card"><div class="card-head"><div><div class="card-kicker">Topic-specific controls</div><div class="card-title">Experiment panel</div></div><span class="pill">CHANGE INPUTS • OBSERVE THE MODEL</span></div><div class="card-body"><div id="topicTools" class="tools-grid"></div></div></section>
  <section class="navigation"><div><div class="nav-meta">Learning path / ${String(cfg.topic).padStart(2,'0')} of 10</div><div class="nav-title">${esc(cfg.objective)}</div><div class="complete-note" id="completeNote">Complete every scenario stage, then mark this lab complete to unlock the next topic in this simulator.</div></div><div class="nav-actions"><a class="nav-link" href="${esc(cfg.prevUrl)}">← Previous topic</a><button class="btn" id="completeBtn">✓ Mark lab complete</button><a class="nav-link next locked" id="nextLink" href="${esc(cfg.nextUrl)}">Next topic →</a></div></section>
 </div>`;
 $('#scenarioSelect').innerHTML = cfg.scenarios.map((s,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')} / ${esc(s.name)}</option>`).join('');
 try { state.completed = localStorage.getItem(completionKey)==='true'; } catch (_) { state.completed = false; }
 if(state.completed) unlockNext();
 renderTools();
 bindBase();
 drawTopology();
 update();
 if(cfg.initTools) cfg.initTools(api);
}
function drawTopology(){
 const svg=$('#topology');
 const nodeById=Object.fromEntries(state.nodes.map(n=>[n.id,n]));
 let out=`<defs><radialGradient id="nodeGlow"><stop offset="0" stop-color="#5de1ef" stop-opacity=".28"/><stop offset="1" stop-color="#5de1ef" stop-opacity="0"/></radialGradient><filter id="softGlow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
 for(const [a,b] of state.links){const p=nodeById[a],q=nodeById[b];if(!p||!q)continue;out+=`<path class="edge" data-edge="${a}|${b}" d="M${p.x+52},${p.y+20} L${q.x+52},${q.y+20}"/>`}
 for(const n of state.nodes){const icon=n.kind==='host'?'▣':n.kind==='server'?'▤':n.kind==='cloud'?'☁':'◈';out+=`<g class="node-group" data-node="${esc(n.id)}" transform="translate(${n.x},${n.y})"><rect class="node-box" width="116" height="62" rx="12"/><circle cx="20" cy="20" r="18" fill="#1a3851"/><text class="node-icon" x="20" y="26" text-anchor="middle">${icon}</text><text class="node-label" x="45" y="25">${esc(n.label)}</text><text class="node-sub" x="12" y="48">${esc(n.sub)}</text></g>`}
 out+=`<circle id="packet" class="packet" r="8" cx="0" cy="0"><animate attributeName="r" values="7;10;7" dur="1s" repeatCount="indefinite"/></circle>`;
 svg.innerHTML=out;
}
function animatePacket(from,to){
 const a=state.nodes.find(n=>n.id===from),b=state.nodes.find(n=>n.id===to),dot=$('#packet');
 if(!a||!b){dot.classList.remove('visible');return}
 const x1=a.x+52,y1=a.y+20,x2=b.x+52,y2=b.y+20;
 dot.classList.add('visible');const start=performance.now(),duration=950;
 const tick=now=>{const t=Math.min(1,(now-start)/duration),e=t*t*(3-2*t);dot.setAttribute('cx',x1+(x2-x1)*e);dot.setAttribute('cy',y1+(y2-y1)*e);if(t<1)requestAnimationFrame(tick);else setTimeout(()=>dot.classList.remove('visible'),250)};
 requestAnimationFrame(tick);
}
function update(){
 const sc=cfg.scenarios[state.scenario],s=stage(),steps=sc.steps.length;
 if(state.step===steps-1) state.doneScenarios.add(sc.id);
 const completedScenarios=state.doneScenarios.size;
 $('#scenarioSummary').textContent=sc.summary;
 $('#stageNumber').textContent=`STAGE ${String(state.step+1).padStart(2,'0')} / ${String(steps).padStart(2,'0')}`;
 $('#stageTitle').textContent=s.title;$('#stageDetail').textContent=s.detail;
 $('#eventBadge').textContent=s.pdu||'EVENT';
 $('#fieldList').innerHTML=`<div class="data-row"><span>Protocol / layer</span><code>${esc(s.layer||'—')}</code></div><div class="data-row"><span>PDU</span><code>${esc(s.pdu||'—')}</code></div><div class="data-row"><span>Key fields</span><code>${esc(s.fields||'—')}</code></div><div class="data-row"><span>Security note</span><code>${esc(s.note||'Inspect context')}</code></div>`;
 $('#metricStep').textContent=`${state.step+1}/${steps}`;$('#metricEvents').textContent=state.logs.length;
 $('#metricPath').textContent=s.from===s.to?'LOCAL':(s.from&&s.to?'ACTIVE':'IDLE');$('#metricPdu').textContent=(s.pdu||'—').slice(0,10);
 $('#stepCount').textContent=`${state.step+1} / ${steps} • ${completedScenarios}/${cfg.scenarios.length} scenarios done`;
 $('#traceList').innerHTML=sc.steps.map((x,i)=>`<div class="trace-item ${i===state.step?'active':''} ${i<state.step?'done':''}" data-index="${i}"><div class="trace-index">${i<state.step?'✓':String(i+1).padStart(2,'0')}</div><div><div class="trace-label">${esc(x.title)}</div><div class="trace-meta">${esc(x.layer||x.pdu||'EVENT')}</div></div><span class="trace-arrow">${i===state.step?'◉':'›'}</span></div>`).join('');
 $('#traceList').querySelectorAll('.trace-item').forEach(el=>el.addEventListener('click',()=>{pause();state.step=+el.dataset.index;emitStage();update()}));
 $('#stepBtn').disabled=state.step>=steps-1;
 $('#playBtn').textContent=state.playing?'Ⅱ Pause':(state.step>=steps-1?'↻ Replay':'▶ Auto play');
 $('#canvasStatus').textContent=`● ${state.step>=steps-1?'SCENARIO STAGE REACHED':'STAGE ACTIVE'} • ${sc.name.toUpperCase()}`;
 $('#topology').querySelectorAll('.edge').forEach(el=>el.classList.remove('active'));
 $('#topology').querySelectorAll('.node-group').forEach(el=>el.classList.remove('active'));
 if(s.from){const n=$(`#topology [data-node="${s.from}"]`);if(n)n.classList.add('active')}
 if(s.to){const n=$(`#topology [data-node="${s.to}"]`);if(n)n.classList.add('active')}
 if(s.from&&s.to){const e=$(`#topology [data-edge="${s.from}|${s.to}"],#topology [data-edge="${s.to}|${s.from}"]`);if(e)e.classList.add('active')}
 $('#completeBtn').disabled=completedScenarios!==cfg.scenarios.length||state.completed;
 if(!state.completed) $('#completeNote').textContent=`Scenario completion: ${completedScenarios} / ${cfg.scenarios.length}. Reach the final stage of every scenario, then mark this lab complete.`;
 if(state.completed)unlockNext();
}
function log(type,msg){const now=new Date(),stamp=now.toLocaleTimeString('en-GB',{hour12:false});state.logs.unshift({type,msg,stamp});state.logs=state.logs.slice(0,30);$('#logBox').innerHTML=state.logs.map(x=>`<div class="logline"><span class="logtime">${x.stamp}</span><span class="logtype">${esc(x.type)}</span><span class="logmsg">${esc(x.msg)}</span></div>`).join('')}
function emitStage(){const s=stage();animatePacket(s.from,s.to);log('TRACE',`${s.title} — ${s.pdu||'event'}`);if(s.note)log('INSIGHT',s.note)}
function pause(){state.playing=false;clearInterval(state.timer);state.timer=null}
function step(){if(state.step<cfg.scenarios[state.scenario].steps.length-1){state.step++;emitStage();update()}else{pause();update()}}
function play(){if(state.playing){pause();update();return}if(state.step>=cfg.scenarios[state.scenario].steps.length-1){state.step=0;state.logs=[]}state.playing=true;update();emitStage();state.timer=setInterval(()=>{if(state.step>=cfg.scenarios[state.scenario].steps.length-1){pause();update()}else step()},1350)}
function reset(){pause();state.doneScenarios.delete(cfg.scenarios[state.scenario].id);state.step=0;state.logs=[];$('#logBox').innerHTML='<div class="logline"><span class="logtime">00:00.000</span><span class="logtype">SYSTEM</span><span class="logmsg">Scenario reset. Awaiting packet event.</span></div>';update()}
function unlockNext(){const a=$('#nextLink');a.classList.remove('locked');$('#completeNote').textContent='Lab marked complete on this browser. Continue to the next topic when ready.';$('#completeBtn').textContent='✓ Completed';$('#completeBtn').disabled=true}
function renderTools(){const holder=$('#topicTools');holder.innerHTML=cfg.toolsHtml||'<div class="tool-panel"><h3>Guided focus</h3><p class="muted">Use Step or Auto play and inspect every event.</p></div>'}
function bindBase(){
 $('#stepBtn').onclick=step;$('#playBtn').onclick=play;$('#resetBtn').onclick=reset;
 $('#scenarioSelect').onchange=e=>{pause();state.scenario=+e.target.value;state.step=0;state.logs=[];update();if(cfg.onScenarioChange)cfg.onScenarioChange(api)};
 $('#completeBtn').onclick=()=>{if(state.doneScenarios.size===cfg.scenarios.length){state.completed=true;try { localStorage.setItem(completionKey,'true'); } catch (_) {} unlockNext();log('STATUS','Topic lab marked complete on this browser.')}};
 $('#fitBtn').onclick=()=>{$('#topology').setAttribute('viewBox','0 0 950 500');log('UI','Canvas view fitted')};
 $('#resetViewBtn').onclick=()=>{drawTopology();update();log('UI','Topology layout reset')};
}
const api={
  log,update,reset,step,pause,
  getState:()=>state,
  setTopology:(nodes,links)=>{state.nodes=nodes;state.links=links;drawTopology();update()},
  setInspector:(title,detail,fields=[])=>{$('#stageTitle').textContent=title;$('#stageDetail').textContent=detail;$('#fieldList').innerHTML=fields.map(x=>`<div class="data-row"><span>${esc(x[0])}</span><code>${esc(x[1])}</code></div>`).join('')},
  setToolOutput:(id,text)=>{const e=$('#'+id);if(e)e.textContent=text},
  setMetric:(id,value)=>{const e=$('#'+id);if(e)e.textContent=value},
  setScenario:(index)=>{$('#scenarioSelect').value=index;$('#scenarioSelect').dispatchEvent(new Event('change'))}
};
window.NETWORK_LAB_API=api;
render();
})();
