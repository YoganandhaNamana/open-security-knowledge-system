window.LAB_CONFIG = {
  "topic": 1,
  "kicker": "PACKET ARCHITECTURE",
  "title": "OSI & TCP/IP Packet Architecture",
  "description": "Watch application data become segments, packets, frames and bits—then decapsulate at the destination.",
  "objective": "Trace encapsulation and decapsulation across the seven OSI layers.",
  "prevUrl": "../../index.html",
  "nextUrl": "../../topics/topic-02.html",
  "nodes": [
    {
      "id": "client",
      "label": "Client PC",
      "sub": "192.168.10.25",
      "x": 95,
      "y": 245,
      "kind": "host"
    },
    {
      "id": "switch",
      "label": "Access switch",
      "sub": "L2 • MAC",
      "x": 300,
      "y": 245,
      "kind": "device"
    },
    {
      "id": "router",
      "label": "Gateway router",
      "sub": "L3 • 192.168.10.1",
      "x": 520,
      "y": 245,
      "kind": "device"
    },
    {
      "id": "server",
      "label": "Web server",
      "sub": "203.0.113.20",
      "x": 755,
      "y": 245,
      "kind": "server"
    }
  ],
  "links": [
    [
      "client",
      "switch"
    ],
    [
      "switch",
      "router"
    ],
    [
      "router",
      "server"
    ]
  ],
  "scenarios": [
    {
      "id": "tcp",
      "name": "TCP + HTTPS encapsulation",
      "summary": "An HTTPS request is wrapped in TCP, IPv4 and Ethernet headers before transmission.",
      "steps": [
        [
          "Application data created",
          "Browser creates an HTTP request for the application.",
          "client",
          "client",
          "HTTP request",
          "Application • HTTP",
          "GET /portal • Host: example.test"
        ],
        [
          "Transport encapsulation",
          "TCP adds source/destination ports, sequence information and flags.",
          "client",
          "client",
          "TCP segment",
          "Transport • TCP",
          "Src port 51514 • Dst 443 • SYN"
        ],
        [
          "Network encapsulation",
          "IPv4 adds logical source and destination addresses.",
          "client",
          "client",
          "IP packet",
          "Network • IPv4",
          "192.168.10.25 → 203.0.113.20 • TTL 64"
        ],
        [
          "Data-link encapsulation",
          "Ethernet addresses the next hop: the local default gateway MAC.",
          "client",
          "switch",
          "Ethernet frame",
          "Data Link • Ethernet",
          "Src MAC • Gateway destination MAC • EtherType IPv4"
        ],
        [
          "Physical transmission",
          "The frame becomes a sequence of signals across the link.",
          "switch",
          "router",
          "Bit stream",
          "Physical",
          "Electrical/optical/radio symbols on the medium"
        ],
        [
          "Routing and re-framing",
          "The router removes the incoming L2 header and builds a new frame for the next link.",
          "router",
          "server",
          "New Ethernet frame",
          "L2 rewritten per hop",
          "IP source/destination remain end-to-end; TTL decreases"
        ],
        [
          "Decapsulation at destination",
          "The server unwraps each layer and delivers data to the HTTPS service.",
          "router",
          "server",
          "Application payload",
          "Layers 1 → 7",
          "Ethernet → IP → TCP → TLS/HTTP application"
        ]
      ]
    },
    {
      "id": "udp",
      "name": "UDP + DNS query",
      "summary": "DNS commonly uses UDP for a compact query/response exchange.",
      "steps": [
        [
          "Application creates DNS query",
          "Resolver prepares a question for A/AAAA data.",
          "client",
          "client",
          "DNS message",
          "Application • DNS",
          "Question: A example.test"
        ],
        [
          "UDP header added",
          "UDP carries the DNS message without a TCP handshake.",
          "client",
          "client",
          "UDP datagram",
          "Transport • UDP",
          "Src port 53000 • Dst 53"
        ],
        [
          "IP packet formed",
          "IPv4 identifies the resolver and DNS destination.",
          "client",
          "client",
          "IPv4 packet",
          "Network • IPv4",
          "Source 192.168.10.25 • Destination 192.168.10.53"
        ],
        [
          "Frame sent to gateway",
          "Ethernet addresses the local DNS server or gateway depending on subnet.",
          "client",
          "switch",
          "Ethernet frame",
          "Data Link",
          "ARP resolution may be needed first"
        ],
        [
          "Resolver receives query",
          "The resolver processes DNS and prepares a response.",
          "switch",
          "server",
          "DNS request",
          "Application",
          "Resolver returns an answer or follows recursion"
        ],
        [
          "Response delivered",
          "A response returns to the client and is decapsulated.",
          "server",
          "client",
          "DNS response",
          "Decapsulation",
          "A record answer + TTL"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Packet payload builder</h3><div class=\"field\"><label>Application data</label><input id=\"payload\" value=\"GET /portal HTTP/1.1\"></div><div class=\"field\"><label>Transport profile</label><select id=\"transport\"><option>TCP</option><option>UDP</option></select></div><button class=\"btn primary\" id=\"buildPacket\">Build packet stack</button><div class=\"tool-output\" id=\"packetStack\">Payload → Segment → Packet → Frame → Bits</div></div>\n<div class=\"tool-panel\"><h3>Encapsulation inspector</h3><p class=\"muted\">Select a stage in the timeline to inspect which header is added or removed.</p><div class=\"tool-output\" id=\"encapNote\">Each layer provides a service to the layer above it and uses the layer below it.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const b=document.getElementById('buildPacket');
 b.onclick=()=>{const p=document.getElementById('payload').value||'(empty payload)',t=document.getElementById('transport').value;
  document.getElementById('packetStack').textContent=`APPLICATION DATA\n${p}\n\n${t} ${t==='TCP'?'SEGMENT':'DATAGRAM'}\n${t==='TCP'?'Src 51514 | Dst 443 | Flags SYN':'Src 53000 | Dst 53'}\n\nIPv4 PACKET\nSrc 192.168.10.25 | Dst 203.0.113.20\n\nETHERNET FRAME\nSrc host MAC | Dst next-hop MAC\n\nPHYSICAL\nBits/signals on the medium`;
  document.getElementById('encapNote').textContent='Headers are added during encapsulation. At the destination, the corresponding headers are processed and removed. Switches forward frames; routers re-encapsulate at Layer 2.';
 };

};
