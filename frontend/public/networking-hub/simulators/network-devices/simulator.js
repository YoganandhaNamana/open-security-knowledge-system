window.LAB_CONFIG = {
  "topic": 7,
  "kicker": "NETWORK DEVICES",
  "title": "Network Devices & Infrastructure",
  "description": "Follow traffic through routers, switches, firewalls, proxies and load balancers while inspecting their roles.",
  "objective": "Identify which device makes each forwarding or security decision.",
  "prevUrl": "../../topics/topic-06.html",
  "nextUrl": "../../topics/topic-08.html",
  "nodes": [
    {
      "id": "client",
      "label": "User endpoint",
      "sub": "Client VLAN",
      "x": 75,
      "y": 250,
      "kind": "host"
    },
    {
      "id": "sw",
      "label": "Access switch",
      "sub": "VLAN / L2",
      "x": 255,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "fw",
      "label": "Firewall",
      "sub": "Policy / state",
      "x": 450,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "lb",
      "label": "Load balancer",
      "sub": "VIP / pool",
      "x": 645,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "app",
      "label": "Application",
      "sub": "TLS / service",
      "x": 825,
      "y": 145,
      "kind": "server"
    },
    {
      "id": "db",
      "label": "Database",
      "sub": "Private tier",
      "x": 825,
      "y": 360,
      "kind": "server"
    }
  ],
  "links": [
    [
      "client",
      "sw"
    ],
    [
      "sw",
      "fw"
    ],
    [
      "fw",
      "lb"
    ],
    [
      "lb",
      "app"
    ],
    [
      "app",
      "db"
    ]
  ],
  "scenarios": [
    {
      "id": "web",
      "name": "User-to-web service path",
      "summary": "A user connection crosses access, policy enforcement and service delivery components.",
      "steps": [
        [
          "Endpoint creates request",
          "Client resolves the service and opens a TCP connection.",
          "client",
          "sw",
          "Ethernet frame",
          "Access layer",
          "Client VLAN and default gateway"
        ],
        [
          "Switch forwards",
          "Access switch applies VLAN and MAC forwarding logic.",
          "sw",
          "fw",
          "L2 frame",
          "Switching",
          "Trunk/access port policy"
        ],
        [
          "Firewall inspects",
          "Firewall checks zones, rules and session state.",
          "fw",
          "fw",
          "Stateful policy",
          "Security boundary",
          "Allowed flow creates a session"
        ],
        [
          "Load balancer selects pool",
          "VIP maps the request to a healthy backend member.",
          "fw",
          "lb",
          "Proxy/NAT flow",
          "Service delivery",
          "Health checks and balancing algorithm"
        ],
        [
          "Application processes",
          "Application accepts the request and may query its data tier.",
          "lb",
          "app",
          "HTTPS request",
          "Application tier",
          "TLS termination location varies"
        ],
        [
          "Database access",
          "App tier connects only to the required database service.",
          "app",
          "db",
          "DB connection",
          "East-west control",
          "Least-privilege app-to-DB flow"
        ]
      ]
    },
    {
      "id": "blocked",
      "name": "Direct database access blocked",
      "summary": "User VLAN should not directly reach the database tier; only the application tier should have the required database path.",
      "steps": [
        [
          "User attempts DB access",
          "Endpoint initiates a connection to the database address.",
          "client",
          "sw",
          "TCP connection attempt",
          "User VLAN",
          "Destination DB port"
        ],
        [
          "Policy boundary reached",
          "Firewall evaluates user-to-database zone policy.",
          "sw",
          "fw",
          "Policy check",
          "Firewall",
          "No user-to-DB permit rule"
        ],
        [
          "Connection denied",
          "Firewall denies and logs the attempt.",
          "fw",
          "fw",
          "Deny event",
          "Rule match",
          "Default deny / explicit deny"
        ],
        [
          "SOC receives event",
          "Log pipeline forwards a normalized security event.",
          "fw",
          "app",
          "Log event",
          "Telemetry",
          "Correlate user, host, destination and rule"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Device role inspector</h3><div class=\"field\"><label>Select a device</label><select id=\"deviceRole\"><option value=\"switch\">Layer 2 switch</option><option value=\"router\">Router</option><option value=\"firewall\">Firewall</option><option value=\"proxy\">Reverse proxy</option><option value=\"lb\">Load balancer</option><option value=\"endpoint\">Endpoint</option></select></div><button class=\"btn primary\" id=\"inspectDevice\">Inspect device</button><div class=\"tool-output\" id=\"deviceOutput\">Choose a device role to inspect its control-plane and data-plane responsibilities.</div></div>\n<div class=\"tool-panel\"><h3>Plane separation</h3><p class=\"muted\">Data plane forwards traffic; control plane builds decisions; management plane is used to administer and monitor devices.</p><div class=\"tool-output\">Protect management access separately. Use restricted admin sources, MFA, secure protocols and centralized audit logs.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const desc={switch:'DATA: forwards Ethernet frames using MAC/VLAN tables. CONTROL: learns MACs and runs STP/LACP. MANAGEMENT: SSH/API/SNMP/syslog depending on design.',router:'DATA: forwards IP packets using the FIB. CONTROL: learns routes using static/dynamic protocols. MANAGEMENT: secure CLI/API and telemetry.',firewall:'DATA: applies security policy, NAT and session tracking. CONTROL: maintains rule and threat intelligence state. MANAGEMENT: policy administration and logs.',proxy:'DATA: terminates client connections and forwards requests to origins. CONTROL: routing, TLS policy and access rules. MANAGEMENT: certificates, config and audit.',lb:'DATA: distributes requests to backend pool members. CONTROL: health checks and algorithm selection. MANAGEMENT: VIPs, pools and observability.',endpoint:'DATA: originates and receives application traffic. CONTROL: host routes and local firewall policy. MANAGEMENT: secure endpoint configuration and telemetry.'};
 document.getElementById('inspectDevice').onclick=()=>{const k=document.getElementById('deviceRole').value;document.getElementById('deviceOutput').textContent=desc[k]};

};
