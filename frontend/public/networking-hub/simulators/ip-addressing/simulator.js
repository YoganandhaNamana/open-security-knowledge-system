window.LAB_CONFIG = {
  "topic": 2,
  "kicker": "IP ADDRESSING",
  "title": "IP Addressing & Subnetting",
  "description": "Calculate subnets, inspect binary boundaries, and decide whether a host sends locally or through its gateway.",
  "objective": "Calculate the network boundary and verify same-subnet reachability.",
  "prevUrl": "../../topics/topic-01.html",
  "nextUrl": "../../topics/topic-03.html",
  "nodes": [
    {
      "id": "hostA",
      "label": "Host A",
      "sub": "192.168.10.25/24",
      "x": 100,
      "y": 250,
      "kind": "host"
    },
    {
      "id": "switch",
      "label": "L2 switch",
      "sub": "VLAN 10",
      "x": 320,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "gateway",
      "label": "Default gateway",
      "sub": "192.168.10.1",
      "x": 555,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "hostB",
      "label": "Host B",
      "sub": "192.168.10.80/24",
      "x": 800,
      "y": 150,
      "kind": "host"
    },
    {
      "id": "remote",
      "label": "Remote host",
      "sub": "192.168.20.50/24",
      "x": 800,
      "y": 365,
      "kind": "server"
    }
  ],
  "links": [
    [
      "hostA",
      "switch"
    ],
    [
      "switch",
      "hostB"
    ],
    [
      "switch",
      "gateway"
    ],
    [
      "gateway",
      "remote"
    ]
  ],
  "scenarios": [
    {
      "id": "local",
      "name": "Same-subnet delivery",
      "summary": "Both hosts share /24, so Host A resolves Host B's MAC and sends directly through the switch.",
      "steps": [
        [
          "Apply subnet mask",
          "Host A calculates its network: 192.168.10.0/24.",
          "hostA",
          "hostA",
          "IP decision",
          "Subnet check",
          "Destination shares the local prefix"
        ],
        [
          "ARP request",
          "Host A broadcasts: who has 192.168.10.80?",
          "hostA",
          "switch",
          "ARP request",
          "L2 broadcast",
          "ff:ff:ff:ff:ff:ff"
        ],
        [
          "ARP reply",
          "Host B answers with its MAC address.",
          "hostB",
          "switch",
          "ARP reply",
          "L2 unicast",
          "IP-to-MAC mapping learned"
        ],
        [
          "Direct frame forwarding",
          "The switch forwards the frame to Host B's port.",
          "switch",
          "hostB",
          "Ethernet + IPv4",
          "Local delivery",
          "Default gateway is not used"
        ],
        [
          "Host B receives packet",
          "Destination host accepts the IP packet.",
          "hostB",
          "hostB",
          "Delivered",
          "Result",
          "Same subnet: direct L2 delivery"
        ]
      ]
    },
    {
      "id": "remote",
      "name": "Remote-subnet delivery",
      "summary": "The remote host is outside /24; Host A sends the frame to its default gateway.",
      "steps": [
        [
          "Compare network IDs",
          "Host A computes 192.168.10.0/24; remote host is 192.168.20.0/24.",
          "hostA",
          "hostA",
          "Subnet comparison",
          "IP decision",
          "Different networks"
        ],
        [
          "Resolve gateway MAC",
          "Host A ARPs for 192.168.10.1, not for the remote host.",
          "hostA",
          "switch",
          "ARP request",
          "ARP",
          "Destination IP remains 192.168.20.50"
        ],
        [
          "Send to gateway",
          "Ethernet destination is the gateway MAC; IP destination remains remote host.",
          "switch",
          "gateway",
          "Ethernet frame",
          "Next hop",
          "L2 next hop differs from L3 destination"
        ],
        [
          "Route to remote network",
          "Gateway selects an onward route and forwards the IP packet.",
          "gateway",
          "remote",
          "Routed packet",
          "Routing",
          "TTL decreases; new L2 header on each link"
        ],
        [
          "Remote host receives",
          "Packet reaches the destination network.",
          "remote",
          "remote",
          "Delivered",
          "Result",
          "Default gateway enabled off-subnet communication"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>IPv4 subnet calculator</h3><div class=\"field\"><label>IPv4 address</label><input id=\"ipInput\" value=\"192.168.10.25\"></div><div class=\"field\"><label>Prefix length</label><input id=\"prefixInput\" type=\"number\" min=\"0\" max=\"32\" value=\"24\"></div><button class=\"btn primary\" id=\"calcSubnet\">Calculate subnet</button><div class=\"tool-output\" id=\"subnetOutput\">Network • Mask • Broadcast • Host range</div></div>\n<div class=\"tool-panel\"><h3>Reachability decision</h3><div class=\"field\"><label>Destination IPv4</label><input id=\"dstInput\" value=\"192.168.10.80\"></div><button class=\"btn\" id=\"checkSubnet\">Same subnet?</button><div class=\"tool-output\" id=\"reachOutput\">Enter a destination to compare network IDs.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const toNum=s=>{const a=s.split('.').map(Number);if(a.length!==4||a.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error('Enter a valid IPv4 dotted-decimal address.');return (((a[0]<<24)>>>0)+(a[1]<<16)+(a[2]<<8)+a[3])>>>0};
 const ip=s=>[s>>>24,(s>>>16)&255,(s>>>8)&255,s&255].join('.');
 const mask=p=>p===0?0:(0xffffffff<<(32-p))>>>0;
 const calc=()=>{try{const p=+document.getElementById('prefixInput').value;if(p<0||p>32||!Number.isInteger(p))throw Error('Prefix must be between 0 and 32.');const v=toNum(document.getElementById('ipInput').value),m=mask(p),net=(v&m)>>>0,bcast=(net|(~m>>>0))>>>0;const hosts=p>=31?0:(bcast-net-1);document.getElementById('subnetOutput').textContent=`NETWORK  ${ip(net)}/${p}\nMASK     ${ip(m)}\nBROADCAST ${ip(bcast)}\nHOSTS    ${hosts}\nBINARY   ${v.toString(2).padStart(32,'0').match(/.{8}/g).join('.')}`;return {net,m,p}}catch(e){document.getElementById('subnetOutput').textContent=e.message;return null}};
 document.getElementById('calcSubnet').onclick=calc;
 document.getElementById('checkSubnet').onclick=()=>{const c=calc();if(!c)return;try{const d=toNum(document.getElementById('dstInput').value),same=((d&c.m)>>>0)===c.net;document.getElementById('reachOutput').textContent=same?'SAME SUBNET\nResolve destination MAC with ARP and send directly through the LAN.':'DIFFERENT SUBNET\nResolve the default gateway MAC and send the frame to the gateway; keep the remote IP as destination.'}catch(e){document.getElementById('reachOutput').textContent=e.message}};

};
