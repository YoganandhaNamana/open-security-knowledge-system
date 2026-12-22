# Network Devices and Infrastructure

> Portfolio chapter | Network VAPT foundation | Topic 07  
> Scope: enterprise network device roles, forwarding behaviour, deployment patterns, security controls, monitoring, and practical validation.

## 1. Learning outcomes

By completing this chapter, you should be able to:
- Explain the roles of routers, Layer 2/Layer 3 switches, firewalls, wireless access points, load balancers, and proxies.
- Identify the OSI layers commonly associated with each device while understanding that real products often operate across multiple layers.
- Trace traffic through a small enterprise design and identify where routing, switching, filtering, translation, proxying, and load distribution occur.
- Distinguish a network device's data plane, control plane, and management plane.
- Identify common device misconfigurations and security weaknesses.
- Validate device behaviour in Packet Tracer, Linux, and Wireshark, and collect portfolio evidence.

## 2. Device planes: data, control, and management

- **Data plane:** forwards, filters, transforms, or drops packets/frames at runtime.
- **Control plane:** builds the information used by the data plane, such as routing adjacencies, MAC learning, spanning-tree state, and load-balancer health state.
- **Management plane:** provides administrative access, configuration, telemetry, and software maintenance.

Protect all three. A management interface exposed to an untrusted user VLAN can undermine otherwise strong data-plane controls. Use dedicated management networks, least-privilege accounts, MFA where supported, secure protocols, centralized logging, and controlled configuration backups.

## 3. Routers

A router connects different IP networks and forwards packets using a routing table and longest-prefix match. It commonly separates broadcast domains and acts as a default gateway.

### Key functions
- Route between connected, static, and dynamically learned networks.
- Select a next hop and outgoing interface.
- Support routing protocols such as OSPF and BGP.
- Apply ACLs, QoS, NAT, VPN, and policy-based routing where supported.
- Connect LANs to WAN, internet, branch, or cloud networks.

### Security considerations
- Restrict management access (SSH/HTTPS/SNMPv3 as appropriate).
- Disable unused services and interfaces.
- Filter spoofed or invalid traffic where appropriate.
- Protect routing adjacencies and authenticate routing protocols where supported.
- Review ACLs, NAT rules, route advertisements, and default routes.
- Log configuration changes and administrative access.

Useful checks (platform-dependent):
```text
show ip interface brief
show ip route
show running-config
show access-lists
show ip protocols
```

## 4. Switches

A Layer 2 switch forwards Ethernet frames based on its MAC address table. It learns source MAC addresses and associates them with ingress ports and VLANs. Unknown unicast, broadcast, and multicast handling depends on the switching design and controls.

A Layer 3 switch can also route between VLANs/subnets using switched virtual interfaces (SVIs) or routed ports.

### Key functions
- Access connectivity for endpoints, servers, phones, and APs.
- VLAN segmentation and 802.1Q trunking.
- Loop prevention using STP-family mechanisms.
- Link aggregation using LACP.
- PoE for phones, cameras, and wireless APs.
- Inter-VLAN routing on multilayer switches.

### Security considerations
- Disable unused ports and place them in a non-production VLAN.
- Restrict trunk negotiation and allowed VLANs.
- Use port security or NAC where appropriate.
- Consider DHCP snooping, Dynamic ARP Inspection, and IP Source Guard where supported and correctly deployed.
- Protect STP root placement and edge ports.
- Restrict switch management protocols to an authorized admin segment.

Useful checks:
```text
show mac address-table
show vlan brief
show interfaces trunk
show spanning-tree
show interfaces status
```

## 5. Firewalls

A firewall enforces traffic policy between interfaces, zones, or workloads. Traditional stateful firewalls track connection state; next-generation products may add application identification, intrusion prevention, URL filtering, TLS inspection, and user identity integration.

### Common deployment patterns
- Internet perimeter firewall between enterprise and ISP.
- Internal segmentation firewall between user, server, management, and sensitive zones.
- Data-centre or cloud workload firewall.
- Host-based firewall on endpoints and servers.

### Policy design
Use explicit source, destination, application/service, direction, and action. Prefer least privilege, narrow objects, documented business owners, logging for meaningful events, and periodic rule recertification. Avoid broad `any-any` rules unless explicitly justified and time-bounded.

### Security considerations
- Management plane isolation and MFA.
- Secure configuration backup and change control.
- Rulebase cleanup and shadow-rule analysis.
- High-availability failover testing.
- Logging to a SIEM with synchronized time.
- Careful TLS inspection governance and certificate handling.

## 6. Wireless access points (APs) and controllers

An AP bridges wireless clients to a wired distribution network. Enterprise APs are often centrally managed by a wireless LAN controller or cloud management platform, though standalone deployments also exist.

### Core concepts
- SSID: network name advertised to clients.
- BSSID: identifier for a specific radio interface/basic service set.
- 2.4 GHz, 5 GHz, and 6 GHz bands have different range, capacity, and compatibility characteristics.
- WPA2/WPA3 and 802.1X enterprise authentication protect access; use current supported security settings.
- Guest SSIDs should map to isolated guest policy and internet-only access where intended.
- RF planning includes channel selection, channel width, transmit power, roaming, and interference.

### Security considerations
- Avoid open or weakly protected corporate WLANs.
- Use WPA3 or WPA2-Enterprise with 802.1X where feasible.
- Disable WPS where not required and supported.
- Separate guest, IoT, and corporate wireless segments.
- Keep AP/controller firmware current.
- Restrict AP/controller management access and detect rogue APs.

## 7. Load balancers

A load balancer distributes client connections or requests across multiple backend servers. It improves availability and can improve performance, but it does not automatically make an application secure.

### Common modes
- Layer 4: makes decisions using transport-level attributes such as IP addresses and TCP/UDP ports.
- Layer 7: understands application protocols such as HTTP and can route based on host, path, headers, cookies, or other request properties.
- Reverse-proxy load balancer: accepts client connections and creates or manages connections to backend servers.
- Global server load balancing: directs clients across sites or regions using DNS or other steering methods.

### Important functions
- Health checks and backend pool membership.
- TLS termination or pass-through.
- Persistence/session affinity.
- Connection draining and graceful maintenance.
- Rate limiting and sometimes WAF integration.

### Security considerations
- Protect the management interface and API.
- Keep health checks narrow and non-sensitive.
- Prevent direct bypass to backend servers when policy requires traffic through the load balancer.
- Secure TLS certificates, ciphers, and private keys.
- Log client and backend context correctly; understand source NAT and forwarded headers.
- Test failover and backend isolation.

## 8. Proxies

A proxy intermediates traffic between clients and destinations. The term covers several architectures:

- **Forward proxy:** acts on behalf of clients accessing external resources; often supports egress policy, authentication, URL filtering, and caching.
- **Reverse proxy:** sits in front of servers; can provide TLS termination, routing, caching, authentication integration, and concealment of backend topology.
- **Transparent/intercepting proxy:** redirects traffic without explicit per-client proxy configuration; deployment and privacy implications must be considered.
- **SOCKS proxy:** relays sessions at a lower application-awareness level than an HTTP-aware proxy.

A proxy is not automatically a firewall, and a firewall is not automatically a full application proxy. Their capabilities and trust assumptions differ.

### Security considerations
- Authenticate users and protect proxy administration.
- Restrict destination categories and risky protocols according to policy.
- Prevent open-proxy exposure.
- Validate forwarded headers and trusted proxy chains.
- Protect logs because they may contain sensitive URLs or identifiers.
- Define TLS inspection scope, privacy controls, and certificate trust carefully.

## 9. How devices work together: example enterprise flow

Illustrative user browsing flow:

1. Endpoint sends an Ethernet frame to its default gateway MAC address.
2. Access switch forwards the frame within the user's VLAN.
3. Layer 3 gateway routes the packet toward the perimeter.
4. Internal or perimeter firewall evaluates zone and application policy.
5. Forward proxy may enforce user-aware egress policy, depending on architecture.
6. Edge router forwards traffic toward the ISP.
7. On inbound application traffic, a reverse proxy/load balancer may terminate TLS and select a healthy backend.
8. Backend server responds through the designed return path.

Actual ordering varies by architecture. A firewall, proxy, router, and load balancer may be combined in one platform or deployed as separate devices. Always confirm the real path from diagrams, routing tables, policy, and packet captures.

## 10. Practical lab plan

Use Cisco Packet Tracer for routers, switches, VLANs, routing, ACLs, and supported wireless concepts. Use a safe local Linux lab for proxy demonstrations. Some advanced load-balancer and next-generation firewall features are better studied using vendor virtual appliances or a documented conceptual lab.

### Lab A — Router and switch
- Create two VLANs and assign endpoint access ports.
- Configure a trunk and router-on-a-stick or Layer 3 switch gateways.
- Verify same-VLAN and inter-VLAN connectivity.
- Inspect MAC address table, ARP, and routing table.

### Lab B — Firewall policy
- Place a router/firewall-capable device between internal and external segments.
- Permit only required services and deny a test flow.
- Record ACL/firewall counters and endpoint results.
- Do not assume a simulated ACL equals a commercial NGFW.

### Lab C — Wireless segmentation
- Configure a supported wireless AP/SSID in Packet Tracer.
- Map guest and corporate clients to the intended segments where supported.
- Test isolation and document simulator limitations.

### Lab D — Proxy and reverse proxy concepts
On a Linux VM you own, inspect proxy configuration and test only against local services. For example, a local HTTP proxy or reverse proxy can demonstrate request forwarding, headers, and access logs. Never expose an unauthenticated proxy to the internet.

### Lab E — Load balancing
Model two backend servers and a health-checking frontend using a local lab or diagram. Stop one backend and observe how requests are handled. Record whether the test is a real implementation or a conceptual simulation.

## 11. Wireshark and host-side checks

Useful display filters:
```text
arp
icmp
dns
dhcp || bootp
http
tls
tcp.flags.syn == 1
```

Linux checks:
```bash
ip addr
ip route
ip neigh
ss -tulpn
traceroute <lab-destination>
curl -I http://<lab-service>
```

Windows checks:
```powershell
ipconfig /all
route print
arp -a
tracert <lab-destination>
Test-NetConnection <lab-host> -Port <port>
```

Do not publish real credentials, public IPs, private customer addresses, session tokens, or unredacted production configuration in the portfolio.

## 12. VAPT assessment checklist

- Router: exposed management, weak routing policy, unsafe services, permissive ACL/NAT, route leaks.
- Switch: unused active ports, insecure trunks, VLAN hopping exposure, weak STP protections, management exposure.
- Firewall: broad rules, shadowed rules, weak segmentation, bypass paths, missing logs, untested HA.
- AP/WLAN: weak authentication, guest-to-corporate access, rogue APs, outdated firmware, exposed management.
- Load balancer: backend bypass, weak TLS, unsafe admin API, missing health-check restrictions, trust of spoofable headers.
- Proxy: open proxy, weak authentication, bypassable egress controls, unsafe header trust, sensitive logs.

Only assess systems within explicit authorization and scope.

## 13. SOC monitoring opportunities

Collect and correlate:
- Router interface, routing, VPN, ACL, and administrative events.
- Switch port state, MAC changes, STP events, NAC, and configuration changes.
- Firewall allow/deny, threat, NAT, VPN, and rule-change logs.
- Wireless authentication, rogue AP, client association, and controller events.
- Load-balancer pool health, backend selection, TLS, WAF, and request logs.
- Proxy user, destination, category, response code, and policy events.

Normalize timestamps, device identity, user identity, source/destination, action, and rule/policy identifiers. Alert on unusual management access, unexpected east-west flows, repeated denies, rogue devices, configuration changes, and suspicious egress. Validate against maintenance and change records.

## 14. Interview questions

1. What is the difference between a router and a Layer 2 switch?
2. What does a Layer 3 switch do?
3. Explain stateful firewall inspection.
4. What is the difference between a forward proxy and reverse proxy?
5. How does a load balancer decide which backend receives a request?
6. What is the difference between Layer 4 and Layer 7 load balancing?
7. What is an SSID and what is a BSSID?
8. Why should guest Wi-Fi be segmented?
9. Explain data plane, control plane, and management plane.
10. How would you investigate a user who can reach the internet but cannot reach an internal server?
11. How can a backend server bypass a reverse proxy?
12. What device logs would you onboard first into a SIEM and why?

## 15. Completion criteria

Do not mark this topic complete until you can:
- Explain the role and limitations of each device.
- Draw a realistic enterprise traffic path.
- Configure and validate router/switch/VLAN functions in Packet Tracer.
- Demonstrate a policy allow and deny outcome.
- Inspect at least one relevant packet capture.
- Explain how device logs support SOC detection.
- Upload sanitized practical evidence and a concise test report.

## References

- IEEE 802.1Q — VLAN bridging.
- IEEE 802.1X — Port-based network access control.
- IEEE 802.11 — Wireless LAN standards.
- RFC 1918 — Private IPv4 address allocation.
- RFC 7230 — HTTP/1.1 message syntax and routing (obsoleted by RFC 9110 family; consult current HTTP semantics documentation).
- RFC 9110 — HTTP Semantics.
- NIST SP 800-41 Rev. 1 — Guidelines on Firewalls and Firewall Policy.
- NIST SP 800-153 — Guidelines for Securing Wireless Local Area Networks.

> Lab safety: use only systems you own or are explicitly authorized to assess.
