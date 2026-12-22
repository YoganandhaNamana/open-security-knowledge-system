window.LAB_CONFIG = {
  "topic": 8,
  "kicker": "PROTOCOLS",
  "title": "Network Protocols & Services",
  "description": "Compare TCP, UDP, ARP, DNS, HTTP and HTTPS through protocol-specific packet journeys.",
  "objective": "Match protocol behaviour, ports and packet exchanges to the correct service.",
  "prevUrl": "../../topics/topic-07.html",
  "nextUrl": "../../topics/topic-09.html",
  "nodes": [
    {
      "id": "host",
      "label": "Client",
      "sub": "192.168.1.10",
      "x": 70,
      "y": 255,
      "kind": "host"
    },
    {
      "id": "sw",
      "label": "Switch",
      "sub": "LAN segment",
      "x": 260,
      "y": 255,
      "kind": "device"
    },
    {
      "id": "router",
      "label": "Gateway",
      "sub": "192.168.1.1",
      "x": 460,
      "y": 255,
      "kind": "device"
    },
    {
      "id": "dns",
      "label": "DNS service",
      "sub": "UDP/TCP 53",
      "x": 660,
      "y": 130,
      "kind": "server"
    },
    {
      "id": "web",
      "label": "Web service",
      "sub": "TCP 443",
      "x": 850,
      "y": 360,
      "kind": "server"
    }
  ],
  "links": [
    [
      "host",
      "sw"
    ],
    [
      "sw",
      "router"
    ],
    [
      "router",
      "dns"
    ],
    [
      "router",
      "web"
    ]
  ],
  "scenarios": [
    {
      "id": "tcp",
      "name": "TCP three-way handshake",
      "summary": "SYN, SYN-ACK and ACK establish a TCP connection before application data flows.",
      "steps": [
        [
          "SYN",
          "Client requests a connection and proposes initial sequence number.",
          "host",
          "router",
          "TCP SYN",
          "Flags: SYN=1",
          "Client ephemeral port → server port 443"
        ],
        [
          "SYN-ACK",
          "Server acknowledges client sequence and sends its own SYN.",
          "web",
          "router",
          "TCP SYN-ACK",
          "Flags: SYN=1 ACK=1",
          "Server initial sequence number"
        ],
        [
          "ACK",
          "Client acknowledges the server SYN.",
          "host",
          "router",
          "TCP ACK",
          "Flags: ACK=1",
          "Connection established"
        ],
        [
          "Application data",
          "Application payload is exchanged over the session.",
          "host",
          "router",
          "TLS records",
          "Application over TCP",
          "TCP provides ordered reliable byte stream"
        ]
      ]
    },
    {
      "id": "udp",
      "name": "UDP DNS exchange",
      "summary": "A DNS query can use UDP without a transport handshake; large or special cases can use TCP.",
      "steps": [
        [
          "DNS query",
          "Client sends a DNS question to resolver port 53.",
          "host",
          "router",
          "UDP datagram",
          "UDP 53000 → 53",
          "No SYN handshake"
        ],
        [
          "Resolver processes",
          "DNS server parses the question and searches cache/recursion.",
          "router",
          "dns",
          "DNS query",
          "DNS",
          "Transaction ID matches response"
        ],
        [
          "DNS answer",
          "Resolver returns records with TTL.",
          "dns",
          "router",
          "DNS response",
          "UDP 53 → ephemeral",
          "Response may be truncated or require TCP"
        ],
        [
          "Client uses result",
          "Client connects to the returned service address.",
          "router",
          "web",
          "Next connection",
          "Application",
          "DNS resolution is distinct from HTTPS session"
        ]
      ]
    },
    {
      "id": "arp",
      "name": "ARP broadcast and reply",
      "summary": "IPv4 ARP maps a local next-hop IPv4 address to a MAC address on an Ethernet segment.",
      "steps": [
        [
          "Cache lookup",
          "Host checks whether it already has a neighbor mapping.",
          "host",
          "host",
          "ARP cache",
          "Host",
          "Cache hit avoids a new request"
        ],
        [
          "Broadcast request",
          "Host asks which MAC owns the local target IP.",
          "host",
          "sw",
          "ARP request",
          "Ethernet broadcast",
          "Who has 192.168.1.1?"
        ],
        [
          "Target replies",
          "Gateway responds with its MAC address.",
          "router",
          "sw",
          "ARP reply",
          "Unicast",
          "IP-to-MAC mapping"
        ],
        [
          "Frame transmitted",
          "Host sends its Ethernet frame to the gateway MAC.",
          "host",
          "router",
          "Ethernet frame",
          "Next hop",
          "IP destination may be remote"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Protocol behaviour explorer</h3><div class=\"field\"><label>Choose protocol</label><select id=\"protoChoice\"><option value=\"TCP\">TCP</option><option value=\"UDP\">UDP</option><option value=\"ARP\">ARP</option><option value=\"DNS\">DNS</option><option value=\"HTTP\">HTTP</option><option value=\"HTTPS\">HTTPS</option><option value=\"ICMP\">ICMP</option></select></div><button class=\"btn primary\" id=\"protocolInspect\">Inspect protocol</button><div class=\"tool-output\" id=\"protocolOutput\">Select a protocol to see purpose, transport and common port information.</div></div>\n<div class=\"tool-panel\"><h3>Port reference</h3><div class=\"tool-output\">22/tcp SSH • 53/udp,tcp DNS<br>67/udp DHCP server • 68/udp DHCP client<br>80/tcp HTTP • 443/tcp HTTPS<br>123/udp NTP • 161/udp SNMP</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const info={TCP:'Connection-oriented transport. Reliable ordered byte stream. Common service destination 443/tcp for HTTPS.',UDP:'Connectionless datagram transport. No built-in handshake or retransmission. DNS commonly uses 53/udp.',ARP:'Maps a local IPv4 next-hop address to a MAC address on the local Ethernet segment. No TCP/UDP port.',DNS:'Name resolution protocol. Commonly UDP/53 for queries; TCP/53 is also used in defined cases.',HTTP:'Application protocol for web requests and responses. Commonly TCP/80 without TLS.',HTTPS:'HTTP protected with TLS. Commonly TCP/443; HTTP/3 uses QUIC over UDP/443.',ICMP:'Network-layer control/diagnostic messages such as Echo Request/Reply and Time Exceeded. No TCP/UDP port.'};
 document.getElementById('protocolInspect').onclick=()=>{const k=document.getElementById('protoChoice').value;document.getElementById('protocolOutput').textContent=info[k]};

};
