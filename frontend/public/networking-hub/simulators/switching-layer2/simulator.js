window.LAB_CONFIG = {
  "topic": 3,
  "kicker": "LAYER 2 SWITCHING",
  "title": "Switching & Layer 2 Technologies",
  "description": "Learn MAC learning, unknown-unicast flooding, VLAN boundaries and trunk tagging through a live switch model.",
  "objective": "Observe how a switch learns MAC addresses and forwards frames.",
  "prevUrl": "../../topics/topic-02.html",
  "nextUrl": "../../topics/topic-04.html",
  "nodes": [
    {
      "id": "pc1",
      "label": "PC-1",
      "sub": "Port Fa0/1 • VLAN 10",
      "x": 95,
      "y": 150,
      "kind": "host"
    },
    {
      "id": "pc2",
      "label": "PC-2",
      "sub": "Port Fa0/2 • VLAN 10",
      "x": 95,
      "y": 355,
      "kind": "host"
    },
    {
      "id": "sw",
      "label": "Access switch",
      "sub": "MAC table • VLANs",
      "x": 430,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "pc3",
      "label": "PC-3",
      "sub": "Port Fa0/3 • VLAN 20",
      "x": 780,
      "y": 150,
      "kind": "host"
    },
    {
      "id": "uplink",
      "label": "Trunk uplink",
      "sub": "802.1Q",
      "x": 780,
      "y": 355,
      "kind": "device"
    }
  ],
  "links": [
    [
      "pc1",
      "sw"
    ],
    [
      "pc2",
      "sw"
    ],
    [
      "sw",
      "pc3"
    ],
    [
      "sw",
      "uplink"
    ]
  ],
  "scenarios": [
    {
      "id": "unknown",
      "name": "Unknown unicast flooding",
      "summary": "Destination MAC is not in the switch table, so the switch floods within the same VLAN (excluding ingress).",
      "steps": [
        [
          "Frame arrives",
          "PC-1 sends a frame to an unknown destination MAC on VLAN 10.",
          "pc1",
          "sw",
          "Ethernet frame",
          "Ingress • Fa0/1",
          "Src MAC AA:AA:AA:AA:AA:01"
        ],
        [
          "Learn source MAC",
          "Switch records source MAC → Fa0/1 in VLAN 10.",
          "sw",
          "sw",
          "CAM table update",
          "MAC learning",
          "VLAN 10 + source MAC + port"
        ],
        [
          "Lookup destination MAC",
          "Destination is absent from the VLAN 10 MAC table.",
          "sw",
          "sw",
          "CAM lookup miss",
          "Forwarding decision",
          "Unknown unicast"
        ],
        [
          "Flood within VLAN",
          "Frame is replicated to eligible VLAN 10 ports except ingress.",
          "sw",
          "pc2",
          "Flooded copies",
          "Flooding",
          "VLAN 20 port is not included"
        ],
        [
          "Destination responds",
          "A response allows the switch to learn the destination MAC/port.",
          "pc2",
          "sw",
          "Reply frame",
          "Learning",
          "Subsequent traffic can be unicast"
        ]
      ]
    },
    {
      "id": "known",
      "name": "Known unicast forwarding",
      "summary": "Once source and destination MAC addresses are learned, a frame is sent only to the mapped egress port.",
      "steps": [
        [
          "Frame enters switch",
          "PC-1 sends to a MAC already learned on Fa0/2.",
          "pc1",
          "sw",
          "Ethernet frame",
          "Ingress",
          "VLAN 10 • Destination known"
        ],
        [
          "CAM lookup hit",
          "Switch matches destination MAC in VLAN 10.",
          "sw",
          "sw",
          "CAM hit",
          "Lookup",
          "Destination → Fa0/2"
        ],
        [
          "Forward one copy",
          "Only the destination port receives the frame.",
          "sw",
          "pc2",
          "Unicast frame",
          "Egress • Fa0/2",
          "No flood to other VLAN ports"
        ],
        [
          "MAC table refreshed",
          "Source MAC learning refreshes the entry timer.",
          "sw",
          "sw",
          "CAM update",
          "Aging",
          "Entries age out when not refreshed"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Switch MAC learning table</h3><p class=\"muted\">Simulate source learning and destination lookup in a VLAN-specific CAM table.</p><div class=\"field\"><label>Frame source</label><select id=\"macSrc\"><option value=\"AA:AA:AA:AA:AA:01|Fa0/1\">PC-1 • Fa0/1</option><option value=\"BB:BB:BB:BB:BB:02|Fa0/2\">PC-2 • Fa0/2</option></select></div><div class=\"field\"><label>Destination MAC</label><select id=\"macDst\"><option value=\"BB:BB:BB:BB:BB:02\">PC-2 (learned after reply)</option><option value=\"CC:CC:CC:CC:CC:03\">Unknown destination</option></select></div><button class=\"btn primary\" id=\"sendFrame\">Forward frame</button><div class=\"tool-output\" id=\"macTable\">VLAN 10 • CAM table empty</div></div>\n<div class=\"tool-panel\"><h3>VLAN / trunk concepts</h3><p class=\"muted\">Access ports assign untagged endpoint traffic to one VLAN. Trunks carry multiple VLANs, commonly using 802.1Q tags.</p><div class=\"tool-output\" id=\"vlanOut\">VLAN 10 and VLAN 20 are separate Layer 2 broadcast domains.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const table={};document.getElementById('sendFrame').onclick=()=>{const [src,port]=document.getElementById('macSrc').value.split('|'),dst=document.getElementById('macDst').value;table[src]=`VLAN 10 → ${port}`;const hit=table[dst];let verdict=hit?`UNICAST → ${hit.split('→ ')[1]}`:'UNKNOWN UNICAST → FLOOD eligible VLAN 10 ports except ingress';document.getElementById('macTable').textContent=`${Object.entries(table).map(([m,v])=>m+'  '+v).join('\n')}\n\nDESTINATION LOOKUP\n${dst}\n${verdict}\n\nVLAN 20 egress is excluded.`;
 };

};
