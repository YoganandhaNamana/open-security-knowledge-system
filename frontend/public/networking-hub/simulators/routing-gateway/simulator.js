window.LAB_CONFIG = {
  "topic": 5,
  "kicker": "ROUTING",
  "title": "Routing & Gateway Configuration",
  "description": "Inspect the routing table, apply longest-prefix matching, and watch a packet move hop by hop.",
  "objective": "Select the most specific route and explain each forwarding hop.",
  "prevUrl": "../../topics/topic-04.html",
  "nextUrl": "../../topics/topic-06.html",
  "nodes": [
    {
      "id": "pc",
      "label": "Source host",
      "sub": "192.168.10.25",
      "x": 75,
      "y": 250,
      "kind": "host"
    },
    {
      "id": "r1",
      "label": "Edge router",
      "sub": "0.0.0.0/0",
      "x": 270,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "r2",
      "label": "Core router",
      "sub": "10.0.0.0/8",
      "x": 480,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "r3",
      "label": "Distribution",
      "sub": "10.20.0.0/16",
      "x": 680,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "srv",
      "label": "Destination",
      "sub": "10.20.30.40",
      "x": 865,
      "y": 250,
      "kind": "server"
    }
  ],
  "links": [
    [
      "pc",
      "r1"
    ],
    [
      "r1",
      "r2"
    ],
    [
      "r2",
      "r3"
    ],
    [
      "r3",
      "srv"
    ]
  ],
  "scenarios": [
    {
      "id": "lpm",
      "name": "Longest-prefix forwarding",
      "summary": "Routers choose the most specific matching route, not simply the first or shortest-looking entry.",
      "steps": [
        [
          "Host checks destination",
          "Destination 10.20.30.40 is off-subnet for the source host.",
          "pc",
          "r1",
          "IP packet",
          "Default gateway",
          "Ethernet next hop = local gateway"
        ],
        [
          "Route candidates",
          "Router has 0.0.0.0/0, 10.0.0.0/8 and 10.20.0.0/16.",
          "r1",
          "r1",
          "RIB lookup",
          "Route candidates",
          "All three prefixes match 10.20.30.40"
        ],
        [
          "Longest prefix wins",
          "10.20.0.0/16 is the most specific matching entry.",
          "r1",
          "r2",
          "Forwarding decision",
          "LPM",
          "/16 beats /8 and /0"
        ],
        [
          "Next hop processing",
          "Next router performs its own route lookup and decrements TTL.",
          "r2",
          "r3",
          "Routed packet",
          "Hop-by-hop",
          "Each router makes an independent decision"
        ],
        [
          "Destination delivery",
          "Packet reaches the destination subnet and host.",
          "r3",
          "srv",
          "Delivered packet",
          "Forwarding result",
          "Return path is a separate routing decision"
        ]
      ]
    },
    {
      "id": "ttl",
      "name": "TTL and forwarding loop",
      "summary": "Each router decrements TTL. A packet whose TTL reaches zero is discarded and may trigger ICMP Time Exceeded.",
      "steps": [
        [
          "Initial packet",
          "Host sends packet with TTL 3.",
          "pc",
          "r1",
          "IPv4 packet",
          "TTL 3",
          "Initial hop limit"
        ],
        [
          "First hop",
          "Router forwards and decrements TTL to 2.",
          "r1",
          "r2",
          "IPv4 packet",
          "TTL 2",
          "Forwarding continues"
        ],
        [
          "Second hop",
          "Next router decrements TTL to 1.",
          "r2",
          "r3",
          "IPv4 packet",
          "TTL 1",
          "One hop remains"
        ],
        [
          "TTL expires",
          "Next forwarding decrement reaches zero; router discards packet.",
          "r3",
          "r3",
          "Drop + ICMP",
          "TTL expired",
          "Prevents indefinite circulation"
        ],
        [
          "Source learns",
          "ICMP Time Exceeded can help traceroute map the path.",
          "r3",
          "pc",
          "ICMP response",
          "Diagnostics",
          "Actual responses depend on filtering and device policy"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Longest-prefix route lookup</h3><div class=\"field\"><label>Destination IP</label><input id=\"routeDst\" value=\"10.20.30.40\"></div><button class=\"btn primary\" id=\"routeLookup\">Find best route</button><div class=\"tool-output\" id=\"routeOutput\">0.0.0.0/0 → ISP<br>10.0.0.0/8 → Core<br>10.20.0.0/16 → Distribution</div></div>\n<div class=\"tool-panel\"><h3>Route selection principle</h3><p class=\"muted\">Among matching prefixes, choose the longest (most specific) prefix. Administrative distance and metric help select routes before forwarding lookup, according to platform and protocol.</p><div class=\"tool-output\">Longest prefix match ≠ lowest metric across every protocol. Route installation and FIB forwarding are related but distinct operations.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const ipn=s=>{const a=s.split('.').map(Number);if(a.length!==4||a.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error('Invalid IPv4 address');return a.reduce((n,x)=>(n*256+x)>>>0,0)};
 const routes=[['0.0.0.0',0,'198.51.100.1','Default'],['10.0.0.0',8,'10.1.0.1','Core'],['10.20.0.0',16,'10.20.1.1','Distribution'],['10.20.30.0',24,'direct','Connected']];
 document.getElementById('routeLookup').onclick=()=>{try{const d=ipn(document.getElementById('routeDst').value);const matches=routes.filter(r=>{const m=r[1]===0?0:(0xffffffff<<(32-r[1]))>>>0;return (d&m)===(ipn(r[0])&m)}).sort((a,b)=>b[1]-a[1]);document.getElementById('routeOutput').textContent=matches.length?`DESTINATION ${document.getElementById('routeDst').value}\nMATCHES ${matches.map(r=>r[0]+'/'+r[1]).join('  |  ')}\nBEST ${matches[0][0]}/${matches[0][1]}\nNEXT HOP ${matches[0][2]}\nTYPE ${matches[0][3]}\n\nSelected by longest-prefix match.`:'No matching route.'}catch(e){document.getElementById('routeOutput').textContent=e.message}};

};
