window.LAB_CONFIG = {
  "topic": 10,
  "kicker": "PERIMETER DEFENCE",
  "title": "Network Security Controls & Perimeter Defence",
  "description": "Evaluate ACLs, stateful sessions, NAT, DMZ paths and detection decisions in a compact enterprise defence lab.",
  "objective": "Explain why a packet is permitted, translated, inspected or denied.",
  "prevUrl": "../../topics/topic-09.html",
  "nextUrl": "../../index.html",
  "nodes": [
    {
      "id": "internet",
      "label": "Internet",
      "sub": "Untrusted",
      "x": 70,
      "y": 250,
      "kind": "host"
    },
    {
      "id": "fw",
      "label": "Edge firewall",
      "sub": "ACL • sessions • NAT",
      "x": 280,
      "y": 250,
      "kind": "device"
    },
    {
      "id": "proxy",
      "label": "DMZ proxy / WAF",
      "sub": "TCP 443",
      "x": 500,
      "y": 130,
      "kind": "device"
    },
    {
      "id": "app",
      "label": "App tier",
      "sub": "TCP 8443",
      "x": 700,
      "y": 250,
      "kind": "server"
    },
    {
      "id": "db",
      "label": "Database",
      "sub": "TCP 5432",
      "x": 875,
      "y": 375,
      "kind": "server"
    },
    {
      "id": "siem",
      "label": "SOC / SIEM",
      "sub": "Logs + alerts",
      "x": 500,
      "y": 400,
      "kind": "device"
    }
  ],
  "links": [
    [
      "internet",
      "fw"
    ],
    [
      "fw",
      "proxy"
    ],
    [
      "proxy",
      "app"
    ],
    [
      "app",
      "db"
    ],
    [
      "fw",
      "siem"
    ]
  ],
  "scenarios": [
    {
      "id": "permit",
      "name": "Permitted HTTPS to DMZ",
      "summary": "A published HTTPS request is permitted to the reverse proxy, not directly to the internal database.",
      "steps": [
        [
          "Internet request arrives",
          "Client connects to the public service on TCP/443.",
          "internet",
          "fw",
          "TCP SYN",
          "Ingress",
          "Source/destination zones and tuple inspected"
        ],
        [
          "ACL rule match",
          "Firewall evaluates the ordered policy and finds the HTTPS publish rule.",
          "fw",
          "fw",
          "Policy decision",
          "ACL / zones",
          "First matching rule; explicit source and service"
        ],
        [
          "Session and NAT",
          "Firewall creates a state entry and applies the configured destination translation.",
          "fw",
          "proxy",
          "Translated flow",
          "State + DNAT",
          "NAT is not the security policy"
        ],
        [
          "WAF inspection",
          "Reverse proxy/WAF inspects the HTTP request and forwards allowed traffic.",
          "proxy",
          "app",
          "HTTP request",
          "Application edge",
          "Origin should not be directly exposed"
        ],
        [
          "Application to DB",
          "App tier uses a narrowly permitted database flow.",
          "app",
          "db",
          "DB session",
          "Segmentation",
          "Internet cannot connect directly to DB"
        ],
        [
          "Log event to SOC",
          "Firewall, proxy and application events are correlated.",
          "fw",
          "siem",
          "Telemetry",
          "SOC visibility",
          "Preserve original and translated tuple"
        ]
      ]
    },
    {
      "id": "deny",
      "name": "Direct Internet-to-DB denied",
      "summary": "A direct connection to the database has no explicit allow rule and is denied.",
      "steps": [
        [
          "Untrusted connection",
          "Internet source targets the internal DB address/service.",
          "internet",
          "fw",
          "TCP SYN",
          "Ingress",
          "Untrusted zone → Database zone"
        ],
        [
          "Policy lookup",
          "Firewall checks the ordered policy.",
          "fw",
          "fw",
          "ACL evaluation",
          "First match",
          "No specific permit"
        ],
        [
          "Default deny",
          "Traffic is dropped or rejected by policy.",
          "fw",
          "fw",
          "Drop / deny",
          "Firewall action",
          "Exact vendor behaviour varies"
        ],
        [
          "SOC alert review",
          "Deny log is enriched with source reputation and related events.",
          "fw",
          "siem",
          "Firewall log",
          "SOC triage",
          "A single deny is not proof of compromise"
        ]
      ]
    }
  ],
  "toolsHtml": "\n<div class=\"tool-panel\"><h3>Firewall policy evaluator</h3><div class=\"field\"><label>Source</label><input id=\"fwSrc\" value=\"198.51.100.77\"></div><div class=\"field\"><label>Destination zone</label><select id=\"fwZone\"><option value=\"dmz\">DMZ reverse proxy</option><option value=\"app\">Application tier</option><option value=\"db\">Database tier</option></select></div><div class=\"field\"><label>Protocol / port</label><select id=\"fwService\"><option value=\"tcp443\">TCP / 443</option><option value=\"tcp8443\">TCP / 8443</option><option value=\"tcp5432\">TCP / 5432</option><option value=\"tcp22\">TCP / 22</option></select></div><button class=\"btn primary\" id=\"evalFirewall\">Evaluate policy</button><div class=\"tool-output\" id=\"fwOutput\">Rule order • Zones • Action • Log decision</div></div>\n<div class=\"tool-panel\"><h3>Stateful session tracker</h3><p class=\"muted\">Create an allowed session, then test whether the matching return flow is accepted by state tracking.</p><button class=\"btn primary\" id=\"openSession\">Open allowed session</button> <button class=\"btn\" id=\"testReturn\">Test return packet</button><div class=\"tool-output\" id=\"sessionOutput\">SESSION TABLE EMPTY</div></div>\n<div class=\"tool-panel\"><h3>Source NAT / PAT</h3><div class=\"field\"><label>Inside local endpoint</label><input id=\"insideHost\" value=\"10.20.10.25:51514\"></div><button class=\"btn primary\" id=\"createPat\">Create PAT mapping</button><div class=\"tool-output\" id=\"patOutput\">Inside local → Inside global → Remote tuple</div></div>\n<div class=\"tool-panel\"><h3>Threat inspection mode</h3><div class=\"field\"><label>Control</label><select id=\"threatControl\"><option value=\"ids\">IDS • Detect and alert</option><option value=\"ips\">IPS • Inline prevention</option><option value=\"waf\">WAF • HTTP inspection</option></select></div><div class=\"field\"><label>Observed event</label><select id=\"threatEvent\"><option value=\"scan\">Port scan pattern</option><option value=\"xss\">Suspicious HTTP / XSS pattern</option><option value=\"exploit\">Known HTTP exploit signature</option><option value=\"normal\">Normal HTTPS request</option></select></div><button class=\"btn primary\" id=\"inspectThreat\">Inspect event</button><div class=\"tool-output\" id=\"threatOutput\">Select a sensor and event.</div></div>\n"
};
window.LAB_CONFIG.initTools = function(api) {

 const firewallEval=()=>{const src=document.getElementById('fwSrc').value.trim(),z=document.getElementById('fwZone').value,svc=document.getElementById('fwService').value;let allow=false,rule='implicit deny';if(z==='dmz'&&svc==='tcp443'){allow=true;rule='R-010 publish HTTPS to DMZ proxy'}if(z==='app'&&svc==='tcp8443'&&src.startsWith('10.20.40.')){allow=true;rule='R-120 DMZ proxy to application'}if(z==='db'&&svc==='tcp5432'&&src.startsWith('10.20.40.')){allow=true;rule='R-240 application tier to database'}const msg=`${allow?'ALLOW':'DENY'}\\nRULE ${rule}\\nSOURCE ${src}\\nZONE ${z.toUpperCase()}\\nSERVICE ${svc.toUpperCase()}\\n\\n${allow?'Least-privilege example permit. A state entry can be created.':'No matching least-privilege allow rule. Log and correlate the deny.'}\\nNAT translation remains a separate function from security policy.`;document.getElementById('fwOutput').textContent=msg;api.log(allow?'ALLOW':'DENY',`${src} → ${z} ${svc} | ${rule}`);return allow};
 document.getElementById('evalFirewall').onclick=firewallEval;
 let sessionOpen=false;document.getElementById('openSession').onclick=()=>{sessionOpen=firewallEval();document.getElementById('sessionOutput').textContent=sessionOpen?'ESTABLISHED SESSION\\nForward flow matched an allow rule.\\nSession tuple: 10.20.10.25:51514 → 203.0.113.20:443\\nReturn traffic can be matched to this state.':'NO SESSION CREATED\\nThe initial packet did not match an allow rule.'};
 document.getElementById('testReturn').onclick=()=>{document.getElementById('sessionOutput').textContent=sessionOpen?'RETURN PERMITTED\\nReverse tuple matched the established session state.':'RETURN DENIED / NO STATE\\nThere is no established session. A stateless policy would require an explicit reverse-direction rule.'};
 let patPort=40000;document.getElementById('createPat').onclick=()=>{const inside=document.getElementById('insideHost').value.trim();if(!/^\\d{1,3}(\\.\\d{1,3}){3}:\\d{1,5}$/.test(inside)){document.getElementById('patOutput').textContent='Enter IPv4:port, for example 10.20.10.25:51514';return}document.getElementById('patOutput').textContent=`INSIDE LOCAL   ${inside}\\nINSIDE GLOBAL  203.0.113.5:${patPort++}\\nREMOTE         198.51.100.40:443\\n\\nIllustrative PAT tuple. Translation does not grant permission by itself.`};
 document.getElementById('inspectThreat').onclick=()=>{const c=document.getElementById('threatControl').value,e=document.getElementById('threatEvent').value;let out='';if(c==='waf'){out=(e==='scan')?'WAF is not the primary control for generic port scanning. Use network IDS/IPS and firewall telemetry.':(e==='normal')?'WAF inspects HTTP-layer policy; this normal HTTPS request may pass if it matches application policy.':'WAF can alert or block the suspicious HTTP pattern when its tuned rules match. Confirm with application logs.'}else if(c==='ids'){out='IDS observes and alerts on the event. It normally does not block traffic inline; investigate source, destination, signature and surrounding sessions.'}else{out=e==='normal'?'No threat pattern matched in this simplified example; IPS permits the flow.':'Inline IPS may drop or reset this flow if a tuned signature/policy matches. Validate false-positive risk before enabling prevention.'}document.getElementById('threatOutput').textContent=out;api.log(c.toUpperCase(),out)};

};
