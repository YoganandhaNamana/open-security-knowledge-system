window.LAB_CONFIG = {
  "topic": 9,
  "kicker": "PACKET ANALYSIS",
  "title": "Network Traffic Analysis — Wireshark Deep Dive",
  "description": "Generate a teaching trace, filter packets, select a frame, and inspect decoded protocol fields and event timing.",
  "objective": "Filter and interpret a packet trace without confusing symptoms with root cause.",
  "prevUrl": "../../topics/topic-08.html",
  "nextUrl": "../../topics/topic-10.html",
  "nodes": [
    {
      "id": "client",
      "label": "Client",
      "sub": "Capture source",
      "x": 75,
      "y": 245,
      "kind": "host"
    },
    {
      "id": "tap",
      "label": "TAP / SPAN",
      "sub": "Visibility point",
      "x": 275,
      "y": 245,
      "kind": "device"
    },
    {
      "id": "sensor",
      "label": "Wireshark",
      "sub": "Decoder",
      "x": 500,
      "y": 245,
      "kind": "device"
    },
    {
      "id": "server",
      "label": "Server",
      "sub": "Target service",
      "x": 800,
      "y": 245,
      "kind": "server"
    }
  ],
  "links": [
    [
      "client",
      "tap"
    ],
    [
      "tap",
      "sensor"
    ],
    [
      "tap",
      "server"
    ]
  ],
  "scenarios": [
    {
      "id": "tcp",
      "name": "TCP connection trace",
      "summary": "Inspect SYN, SYN-ACK, ACK and application traffic in a teaching capture.",
      "steps": [
        [
          "Frame 1 • SYN",
          "Client begins a TCP connection.",
          "client",
          "tap",
          "TCP SYN",
          "tcp.flags.syn == 1",
          "SYN=1 ACK=0"
        ],
        [
          "Frame 2 • SYN-ACK",
          "Server acknowledges and responds with SYN.",
          "server",
          "tap",
          "TCP SYN-ACK",
          "tcp.flags.syn == 1 && tcp.flags.ack == 1",
          "SYN=1 ACK=1"
        ],
        [
          "Frame 3 • ACK",
          "Client completes the handshake.",
          "client",
          "tap",
          "TCP ACK",
          "tcp.flags.ack == 1",
          "Connection established"
        ],
        [
          "Frame 4 • TLS",
          "Encrypted application records follow the handshake.",
          "client",
          "server",
          "TLS application data",
          "tls",
          "Payload encrypted; metadata remains visible"
        ]
      ]
    },
    {
      "id": "dns",
      "name": "DNS lookup trace",
      "summary": "Follow a query and response; inspect transaction ID, question name, record type and TTL.",
      "steps": [
        [
          "DNS query",
          "Client sends a query for portal.example.test.",
          "client",
          "tap",
          "DNS Standard query",
          "dns",
          "Query ID + QNAME + QTYPE A"
        ],
        [
          "Resolver forwards",
          "Resolver checks cache or asks upstream servers.",
          "tap",
          "sensor",
          "DNS upstream",
          "dns",
          "Capture point determines visibility"
        ],
        [
          "DNS response",
          "Resolver sends an answer to client.",
          "server",
          "tap",
          "DNS Standard query response",
          "dns",
          "Answer section + TTL"
        ],
        [
          "HTTPS follows",
          "Client uses the resolved address for a TLS connection.",
          "client",
          "server",
          "TCP/TLS flow",
          "tcp.port == 443",
          "The DNS trace and HTTPS stream are related by time/host"
        ]
      ]
    },
    {
      "id": "reset",
      "name": "Connection reset trace",
      "summary": "A TCP RST can indicate a refusal, abort, middlebox action or application behaviour; it needs context.",
      "steps": [
        [
          "Connection attempt",
          "Client sends SYN to a service.",
          "client",
          "tap",
          "TCP SYN",
          "tcp.flags.syn == 1",
          "Destination port selected"
        ],
        [
          "Reset observed",
          "A reset is returned instead of a completed handshake.",
          "server",
          "tap",
          "TCP RST",
          "tcp.flags.reset == 1",
          "RST source and timing matter"
        ],
        [
          "Inspect context",
          "Check whether host is listening, firewall policy and preceding traffic.",
          "tap",
          "sensor",
          "Packet inspection",
          "tcp.flags.reset == 1",
          "Do not label every RST as an attack"
        ],
        [
          "Correlate logs",
          "Compare packet time and tuple with firewall/service logs.",
          "sensor",
          "server",
          "Event correlation",
          "5-tuple + timestamp",
          "Determine whether it is expected or suspicious"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Capture filter laboratory</h3><div class=\"field\"><label>Display filter</label><input id=\"displayFilter\" value=\"tcp\" placeholder=\"e.g. dns, icmp, tcp.port == 443\"></div><button class=\"btn primary\" id=\"applyFilter\">Apply filter</button><div class=\"tool-output\" id=\"filterOutput\">Example trace includes TCP, DNS, ARP, ICMP and TLS events.</div></div>\n<div class=\"tool-panel\"><h3>Packet detail inspector</h3><div class=\"field\"><label>Select a packet row</label><select id=\"packetPick\"><option value=\"1\">1 • TCP SYN</option><option value=\"2\">2 • TCP SYN-ACK</option><option value=\"3\">3 • TCP ACK</option><option value=\"4\">4 • TLS Application Data</option><option value=\"5\">5 • DNS Query</option><option value=\"6\">6 • ARP Request</option><option value=\"7\">7 • ICMP Echo</option></select></div><button class=\"btn\" id=\"decodePacket\">Decode selected packet</button><div class=\"tool-output\" id=\"decodeOutput\">Select a frame to inspect its protocol stack.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const rows=[['1','TCP SYN','tcp','192.168.1.10','203.0.113.20','51514 → 443','SYN=1 ACK=0'],['2','TCP SYN-ACK','tcp','203.0.113.20','192.168.1.10','443 → 51514','SYN=1 ACK=1'],['3','TCP ACK','tcp','192.168.1.10','203.0.113.20','51514 → 443','ACK=1'],['4','TLS Application Data','tls','192.168.1.10','203.0.113.20','51514 → 443','Encrypted record'],['5','DNS Query','dns','192.168.1.10','192.168.1.53','53000 → 53','QNAME=portal.example.test'],['6','ARP Request','arp','192.168.1.10','broadcast','—','Who has 192.168.1.1?'],['7','ICMP Echo','icmp','192.168.1.10','203.0.113.20','Type 8 code 0','Echo request']];
 const match=(r,f)=>{f=f.trim().toLowerCase();if(!f)return true;if(f==='tcp'||f==='dns'||f==='arp'||f==='icmp'||f==='tls')return r[2]===f;if(f.includes('tcp.port == 443'))return r[2]==='tcp'&&r[5].includes('443');if(f.includes('ip.addr ==')){const ip=f.split('==')[1].trim();return r[3]===ip||r[4]===ip}if(f.includes('tcp.flags.syn'))return r[2]==='tcp'&&r[6].includes('SYN');if(f.includes('tcp.flags.reset'))return false;return r[1].toLowerCase().includes(f)};
 document.getElementById('applyFilter').onclick=()=>{const f=document.getElementById('displayFilter').value;const found=rows.filter(r=>match(r,f));document.getElementById('filterOutput').textContent=`FILTER  ${f||'(none)'}\nMATCHED ${found.length} / ${rows.length} frames\n\n${found.map(r=>`${r[0]}  ${r[1]}  ${r[3]} → ${r[4]}`).join('\n')||'No matching packets.'}\n\nTeaching trace only — no live capture was performed.`};
 document.getElementById('decodePacket').onclick=()=>{const r=rows[+document.getElementById('packetPick').value-1];document.getElementById('decodeOutput').textContent=`FRAME ${r[0]} • ${r[1]}\nSOURCE ${r[3]}\nDESTINATION ${r[4]}\nPROTOCOL ${r[2].toUpperCase()}\nPORTS / TYPE ${r[5]}\nFIELDS ${r[6]}\n\nInterpret packet metadata together with capture point, direction and adjacent frames.`};

};
