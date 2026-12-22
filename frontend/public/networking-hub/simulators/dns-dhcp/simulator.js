window.LAB_CONFIG = {
  "topic": 4,
  "kicker": "DNS & DHCP",
  "title": "Core Infrastructure Services — DNS & DHCP",
  "description": "Visualize DHCP DORA leases and recursive DNS resolution, including the servers involved at each stage.",
  "objective": "Trace a DHCP lease or DNS lookup without skipping protocol stages.",
  "prevUrl": "../../topics/topic-03.html",
  "nextUrl": "../../topics/topic-05.html",
  "nodes": [
    {
      "id": "client",
      "label": "Client",
      "sub": "DHCP/DNS client",
      "x": 85,
      "y": 250,
      "kind": "host"
    },
    {
      "id": "relay",
      "label": "DHCP relay",
      "sub": "Gateway helper",
      "x": 275,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "dhcp",
      "label": "DHCP server",
      "sub": "UDP 67/68",
      "x": 470,
      "y": 250,
      "kind": "server"
    },
    {
      "id": "resolver",
      "label": "DNS resolver",
      "sub": "Recursive cache",
      "x": 665,
      "y": 130,
      "kind": "server"
    },
    {
      "id": "auth",
      "label": "Authoritative DNS",
      "sub": "Zone data",
      "x": 850,
      "y": 355,
      "kind": "server"
    }
  ],
  "links": [
    [
      "client",
      "relay"
    ],
    [
      "relay",
      "dhcp"
    ],
    [
      "client",
      "resolver"
    ],
    [
      "resolver",
      "auth"
    ],
    [
      "auth",
      "resolver"
    ]
  ],
  "scenarios": [
    {
      "id": "dhcp",
      "name": "DHCP DORA lease",
      "summary": "Discover, Offer, Request and Acknowledge establish a client lease.",
      "steps": [
        [
          "Discover",
          "Client broadcasts DHCPDISCOVER because it has no configured IPv4 address.",
          "client",
          "relay",
          "DHCPDISCOVER",
          "UDP 68 → 67",
          "Source 0.0.0.0 • Broadcast destination"
        ],
        [
          "Offer",
          "Server selects an available address and sends DHCPOFFER.",
          "dhcp",
          "relay",
          "DHCPOFFER",
          "UDP 67 → 68",
          "Offered IP + lease time + options"
        ],
        [
          "Request",
          "Client broadcasts DHCPREQUEST to indicate the chosen offer.",
          "client",
          "relay",
          "DHCPREQUEST",
          "UDP 68 → 67",
          "Requested IP + server identifier"
        ],
        [
          "Acknowledge",
          "Server commits the lease and returns DHCPACK.",
          "dhcp",
          "relay",
          "DHCPACK",
          "Lease state",
          "Address, mask, gateway, DNS and lease duration"
        ],
        [
          "Client configures",
          "Client installs the address and network options.",
          "relay",
          "client",
          "Lease active",
          "Client state",
          "Check address, route and DNS settings"
        ]
      ]
    },
    {
      "id": "dns",
      "name": "Recursive DNS resolution",
      "summary": "A recursive resolver consults DNS hierarchy and returns the answer to the client.",
      "steps": [
        [
          "Client asks resolver",
          "Client requests A record for portal.example.test.",
          "client",
          "resolver",
          "DNS query",
          "Stub → recursive",
          "Question + transaction ID"
        ],
        [
          "Root referral",
          "Resolver asks a root server and receives a TLD referral.",
          "resolver",
          "auth",
          "Root referral",
          "DNS hierarchy",
          "Root points toward .test in this illustrative namespace"
        ],
        [
          "TLD referral",
          "Resolver asks the TLD server for authoritative name servers.",
          "resolver",
          "auth",
          "TLD referral",
          "Delegation",
          "NS + glue information as required"
        ],
        [
          "Authoritative answer",
          "Authoritative server returns the requested record.",
          "auth",
          "resolver",
          "DNS answer",
          "Authoritative zone",
          "A record + TTL"
        ],
        [
          "Cached response",
          "Resolver returns the answer and may cache it for the TTL.",
          "resolver",
          "client",
          "DNS response",
          "Client resolution",
          "Client can connect to returned IP"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>DNS record lookup model</h3><div class=\"field\"><label>Domain name</label><input id=\"dnsName\" value=\"portal.example.test\"></div><div class=\"field\"><label>Record type</label><select id=\"dnsType\"><option>A</option><option>AAAA</option><option>MX</option><option>TXT</option><option>NS</option></select></div><button class=\"btn primary\" id=\"dnsLookup\">Resolve name</button><div class=\"tool-output\" id=\"dnsOutput\">Client → Recursive resolver → DNS hierarchy → Answer</div></div>\n<div class=\"tool-panel\"><h3>DHCP lease options</h3><p class=\"muted\">Inspect the common options delivered in a DHCPACK.</p><div class=\"tool-output\">Option 1 • Subnet mask<br>Option 3 • Router/default gateway<br>Option 6 • DNS servers<br>Option 51 • Lease time<br>Option 58/59 • T1/T2</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 document.getElementById('dnsLookup').onclick=()=>{const name=document.getElementById('dnsName').value.trim(),type=document.getElementById('dnsType').value;if(!name){document.getElementById('dnsOutput').textContent='Enter a domain name.';return}document.getElementById('dnsOutput').textContent=`QUERY  ${name}  TYPE ${type}\n1. Client sends query to recursive resolver.\n2. Resolver checks cache and TTL.\n3. If uncached, resolver follows root → TLD → authoritative delegation.\n4. Authoritative server returns ${type} data.\n5. Resolver returns answer and caches it according to TTL.\n\nIllustrative teaching flow — no live DNS query was sent.`};

};
