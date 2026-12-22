window.LAB_CONFIG = {
  "topic": 6,
  "kicker": "TOPOLOGY DESIGN",
  "title": "Network Topology & Architecture",
  "description": "Compare star, ring, mesh and hierarchical designs; break a link and inspect the impact on connectivity.",
  "objective": "Evaluate resilience and single points of failure in a topology.",
  "prevUrl": "../../topics/topic-05.html",
  "nextUrl": "../../topics/topic-07.html",
  "nodes": [
    {
      "id": "core",
      "label": "Core",
      "sub": "Backbone",
      "x": 450,
      "y": 70,
      "kind": "device"
    },
    {
      "id": "dist1",
      "label": "Distribution A",
      "sub": "Layer 3",
      "x": 250,
      "y": 210,
      "kind": "device"
    },
    {
      "id": "dist2",
      "label": "Distribution B",
      "sub": "Layer 3",
      "x": 650,
      "y": 210,
      "kind": "device"
    },
    {
      "id": "acc1",
      "label": "Access A",
      "sub": "Users",
      "x": 120,
      "y": 380,
      "kind": "device"
    },
    {
      "id": "acc2",
      "label": "Access B",
      "sub": "Servers",
      "x": 450,
      "y": 380,
      "kind": "device"
    },
    {
      "id": "acc3",
      "label": "Access C",
      "sub": "Users",
      "x": 780,
      "y": 380,
      "kind": "device"
    }
  ],
  "links": [
    [
      "core",
      "dist1"
    ],
    [
      "core",
      "dist2"
    ],
    [
      "dist1",
      "dist2"
    ],
    [
      "dist1",
      "acc1"
    ],
    [
      "dist1",
      "acc2"
    ],
    [
      "dist2",
      "acc2"
    ],
    [
      "dist2",
      "acc3"
    ]
  ],
  "scenarios": [
    {
      "id": "redundant",
      "name": "Redundant hierarchical campus",
      "summary": "Dual distribution paths improve resilience; a link failure may still leave an alternate route.",
      "steps": [
        [
          "Normal state",
          "Core has active paths to both distribution blocks.",
          "core",
          "dist1",
          "Traffic path",
          "Normal",
          "Both distribution uplinks available"
        ],
        [
          "Load distribution",
          "User and server traffic use available paths according to routing policy.",
          "dist1",
          "acc2",
          "Forwarding",
          "Traffic engineering",
          "Capacity and routing policy matter"
        ],
        [
          "Link failure",
          "One distribution path becomes unavailable.",
          "dist1",
          "dist2",
          "Link-down event",
          "Fault injection",
          "A routing adjacency or link state changes"
        ],
        [
          "Convergence",
          "Routing recalculates and uses the remaining valid path.",
          "core",
          "dist2",
          "Alternate path",
          "Convergence",
          "Recovery time depends on protocol and design"
        ],
        [
          "Service check",
          "Verify required endpoints remain reachable.",
          "dist2",
          "acc3",
          "Connectivity test",
          "Validation",
          "Redundancy improves availability but does not remove all failure modes"
        ]
      ]
    },
    {
      "id": "single",
      "name": "Single point of failure",
      "summary": "A single uplink failure can isolate an access block when there is no alternate path.",
      "steps": [
        [
          "Topology baseline",
          "Access block has only one upstream path.",
          "dist1",
          "acc1",
          "Normal traffic",
          "Baseline",
          "Single uplink"
        ],
        [
          "Uplink fails",
          "The only upstream edge is removed.",
          "dist1",
          "acc1",
          "Link failure",
          "Fault injection",
          "No alternate path"
        ],
        [
          "Reachability lost",
          "Access block becomes disconnected from core resources.",
          "acc1",
          "acc1",
          "Path unavailable",
          "Impact",
          "Local switching may still work"
        ],
        [
          "Recovery action",
          "Restore link or add a redundant upstream path.",
          "dist1",
          "acc1",
          "Remediation",
          "Design fix",
          "Validate failover with controlled testing"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Topology profile</h3><div class=\"field\"><label>Design pattern</label><select id=\"topologyMode\"><option value=\"hier\">Hierarchical campus</option><option value=\"star\">Star</option><option value=\"ring\">Ring</option><option value=\"mesh\">Partial mesh</option></select></div><button class=\"btn primary\" id=\"applyTopology\">Render topology</button><div class=\"tool-output\" id=\"topologyOutput\">Choose a design to view its resilience properties.</div></div>\n<div class=\"tool-panel\"><h3>Failure injection</h3><div class=\"field\"><label>Test failure</label><select id=\"failureMode\"><option value=\"none\">No failure</option><option value=\"uplink\">Distribution uplink failure</option><option value=\"core\">Core node failure</option></select></div><button class=\"btn\" id=\"testFailure\">Evaluate impact</button><div class=\"tool-output\" id=\"failureOutput\">Failure injection is an illustrative connectivity model.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const baseNodes=window.LAB_CONFIG.nodes,baseLinks=window.LAB_CONFIG.links;
 const patterns={hier:{nodes:baseNodes,links:baseLinks,desc:'Hierarchical: access, distribution and core roles; redundant distribution links can improve resilience.'},
 star:{nodes:[{id:'core',label:'Central switch',sub:'Hub node',x:410,y:210},{id:'a',label:'Endpoint A',sub:'Access',x:100,y:80},{id:'b',label:'Endpoint B',sub:'Access',x:720,y:80},{id:'c',label:'Endpoint C',sub:'Access',x:100,y:380},{id:'d',label:'Endpoint D',sub:'Access',x:720,y:380}],links:[['core','a'],['core','b'],['core','c'],['core','d']],desc:'Star: simple edge management, but the central node is a single point of failure.'},
 ring:{nodes:[{id:'a',label:'Node A',sub:'Ring',x:410,y:40},{id:'b',label:'Node B',sub:'Ring',x:730,y:170},{id:'c',label:'Node C',sub:'Ring',x:650,y:390},{id:'d',label:'Node D',sub:'Ring',x:180,y:390},{id:'e',label:'Node E',sub:'Ring',x:90,y:170}],links:[['a','b'],['b','c'],['c','d'],['d','e'],['e','a']],desc:'Ring: alternate direction may preserve connectivity if the design and protocols support it.'},
 mesh:{nodes:[{id:'a',label:'Node A',sub:'Router',x:130,y:90},{id:'b',label:'Node B',sub:'Router',x:700,y:90},{id:'c',label:'Node C',sub:'Router',x:420,y:360},{id:'d',label:'Node D',sub:'Router',x:420,y:90}],links:[['a','b'],['a','c'],['b','c'],['a','d'],['d','b'],['d','c']],desc:'Partial mesh: multiple paths improve resilience but add design and operations complexity.'}};
 document.getElementById('applyTopology').onclick=()=>{const p=patterns[document.getElementById('topologyMode').value];api.setTopology(p.nodes,p.links);document.getElementById('topologyOutput').textContent=p.desc};
 document.getElementById('testFailure').onclick=()=>{const f=document.getElementById('failureMode').value,mode=document.getElementById('topologyMode').value,p=patterns[mode];let ns=p.nodes.map(n=>({...n})),ls=p.links.map(e=>[...e]);if(f==='uplink'){const i=ls.findIndex(e=>(e[0]==='core'&&e[1]==='dist1')||(e[1]==='core'&&e[0]==='dist1'));if(i>=0)ls.splice(i,1);else if(ls.length)ls.splice(0,1)}if(f==='core'){let victim=ns.find(n=>/core|central/i.test(n.id+' '+n.label))||ns[0];ns=ns.filter(n=>n.id!==victim.id);ls=ls.filter(e=>e[0]!==victim.id&&e[1]!==victim.id)}if(f==='none'){ns=p.nodes.map(n=>({...n}));ls=p.links.map(e=>[...e])}api.setTopology(ns,ls);const adj=Object.fromEntries(ns.map(n=>[n.id,[]]));ls.forEach(([a,b])=>{if(adj[a]&&adj[b]){adj[a].push(b);adj[b].push(a)}});let connected=0,total=0;for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){total++;let q=[ns[i].id],seen=new Set(q);while(q.length){const u=q.shift();for(const v of (adj[u]||[]))if(!seen.has(v)){seen.add(v);q.push(v)}}if(seen.has(ns[j].id))connected++}document.getElementById('failureOutput').textContent=`${f==='none'?'BASELINE RESTORED':f==='uplink'?'UPLINK FAILURE INJECTED':'NODE FAILURE INJECTED'}\\nREACHABLE NODE PAIRS ${connected}/${total}\\nACTIVE LINKS ${ls.length}\\n\\n${f==='none'?'No link or node is failed.':f==='uplink'?'The selected uplink was removed from the displayed graph.':'The core/central node was removed with its attached links.'}\\nInspect the changed topology and identify any isolated segment.`};

};
