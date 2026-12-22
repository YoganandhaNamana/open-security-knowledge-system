# Routing & Gateway Configuration

> **Portfolio:** November 2026 Security Testing Portfolio  
> **Domain:** Network Architecture  
> **Purpose:** Technical reference, interactive routing simulator and practical lab guide  
> **Practical status:** The browser simulator is an educational model. Perform Packet Tracer, Linux and Wireshark exercises separately and attach your own evidence.

## 1. Learning objectives

By completing this module, you should be able to:

- Explain why routing is required between different IP networks.
- Explain the role of a default gateway and how a host decides whether a destination is local or remote.
- Describe routing tables, longest-prefix match, next hop, exit interface, metric and administrative distance.
- Distinguish directly connected, static, default and dynamic routes.
- Configure and verify IPv4 addresses, static routes and default routes on Cisco IOS.
- Explain dynamic routing fundamentals, including RIP, OSPF and BGP use cases.
- Understand inter-VLAN routing using router-on-a-stick and Layer 3 switch SVIs.
- Explain ARP's role in resolving the next-hop MAC address.
- Trace packet forwarding hop by hop and identify where Layer 2 headers change.
- Investigate routing misconfiguration and suspicious route changes from VAPT and SOC perspectives.

## 2. What is routing?

Routing is the Layer 3 process of selecting a path for an IP packet from a source network toward a destination network. A router examines the destination IP address and consults its routing table.

A router does not normally need a route for every individual endpoint. It uses network prefixes. For example, a route for `192.168.20.0/24` describes a destination network.

### Switching versus routing

| Layer 2 switching | Layer 3 routing |
|---|---|
| Forwards Ethernet frames within a VLAN | Forwards IP packets between networks |
| Uses destination MAC address | Uses destination IP address and routing table |
| Operates within a broadcast domain/VLAN context | Connects distinct IP networks |
| Learns MAC-to-port mappings | Learns or is configured with routes |

When a router forwards an IP packet to another network, it removes the incoming Layer 2 frame header and creates a new Layer 2 frame for the outgoing link. The IP source and destination normally remain end-to-end, except where features such as NAT modify them. The Layer 2 source and destination MAC addresses change at each routed hop.

## 3. Default gateway — the host's way out

A default gateway is the router or Layer 3 interface a host uses when the destination is not on its local IP subnet.

Example:

| Device | Address |
|---|---|
| PC-A | 192.168.10.10/24 |
| Default gateway | 192.168.10.1 |
| Remote server | 192.168.20.20/24 |

PC-A compares the destination address with its own subnet:

- If destination is `192.168.10.50`, it is local. PC-A resolves the destination host's MAC address using ARP and sends directly on the LAN.
- If destination is `192.168.20.20`, it is remote. PC-A resolves the gateway's MAC address using ARP and sends the frame to the gateway. The IP packet is still addressed to `192.168.20.20`.

The default gateway is not the destination server. It is the local next-hop router.

### Host forwarding decision

1. Host creates an IP packet for the destination.
2. Host applies its subnet mask/prefix to determine whether the destination is local.
3. For a local destination, host resolves the destination's MAC address.
4. For a remote destination, host selects a route (usually the default route) and resolves the next-hop gateway MAC.
5. Host sends the frame to that MAC address.
6. Router receives the frame, removes the Layer 2 header, decrements TTL, checks the routing table and forwards the packet toward the next hop.

## 4. Router anatomy and forwarding

A router commonly has:

- Interfaces connecting separate networks.
- A routing table (RIB) containing selected routes.
- A forwarding information base (FIB) used for packet forwarding.
- Control-plane protocols that learn routes.
- Data-plane logic that forwards packets.
- An administrative and management plane that must be secured.

### Routing table fields

| Field | Meaning |
|---|---|
| Destination prefix | Network the route matches |
| Next hop | Router to which packet should be sent |
| Exit interface | Local interface used to forward |
| Metric | Protocol-specific path cost |
| Administrative distance | Cisco IOS preference between route sources |
| Route source | Connected, static, OSPF, RIP, BGP, etc. |

### Longest-prefix match

When multiple routes match a destination, routers generally select the most specific matching prefix (the longest prefix). For example, a `/24` route is more specific than a `/16` route, which is more specific than a `/0` default route.

Example routes:

| Route | Destination |
|---|---|
| `0.0.0.0/0` | Default; matches any IPv4 destination not matched by a more specific route |
| `10.0.0.0/8` | Broad private network |
| `10.10.0.0/16` | More specific network |
| `10.10.20.0/24` | Most specific of these examples |

For destination `10.10.20.55`, the `/24` route wins if it is present and usable.

### Administrative distance and metric

- **Administrative distance (AD):** Cisco IOS concept used to prefer one route source over another for the same prefix. Lower is preferred.
- **Metric:** Used by a routing protocol to compare paths learned within that protocol. Metric meaning differs by protocol.
- **Longest-prefix match:** Determines the most specific matching destination prefix for forwarding.

These are different decisions; do not treat AD, metric and prefix length as interchangeable.

## 5. Route types

| Route type | Description | Example |
|---|---|---|
| Connected | Interface network becomes available when interface is up and addressed | `C 192.168.10.0/24` |
| Local | Route to the router's own interface address | `L 192.168.10.1/32` |
| Static | Manually configured route | `ip route 192.168.20.0 255.255.255.0 10.0.0.2` |
| Default | Used when no more specific route matches | `ip route 0.0.0.0 0.0.0.0 10.0.0.2` |
| Dynamic | Learned through a routing protocol | OSPF, RIP, BGP |

### Static routes

Static routes are useful in small networks, stub networks, predictable paths and controlled routing designs. They do not automatically adapt to topology changes unless tracking or other mechanisms are configured.

### Default route

An IPv4 default route is `0.0.0.0/0`. It is a route of last resort, not a route that overrides more-specific routes.

### Dynamic routing overview

- **RIP:** Distance-vector protocol using hop count; simple but limited.
- **OSPF:** Link-state interior gateway protocol. Routers build a topology view and calculate shortest paths using cost.
- **IS-IS:** Link-state interior gateway protocol used in enterprise and service-provider networks.
- **BGP:** Path-vector protocol used to exchange routing information between autonomous systems and in large routing domains.

Choose a protocol based on network scale, design, operational capability and policy. A routing protocol is not automatically secure merely because it is dynamic.

## 6. Packet forwarding example — two routers

```text
PC-A                 R1                     R2                 PC-B
192.168.10.10        G0/1 10.0.12.1/30      G0/1 10.0.12.2/30  192.168.20.20
   |                 G0/0 .10.1                G0/0 .20.1          |
   +---- LAN-A -------+--------- transit -------+------ LAN-B ------+
```

Address plan:

| Segment | Network | Interface/device |
|---|---|---|
| LAN-A | 192.168.10.0/24 | PC-A `.10`, R1 gateway `.1` |
| Transit | 10.0.12.0/30 | R1 `.1`, R2 `.2` |
| LAN-B | 192.168.20.0/24 | R2 gateway `.1`, PC-B `.20` |

To reach PC-B, PC-A sends its frame to R1's MAC address. R1 looks up `192.168.20.20`, forwards toward R2, and R2 forwards onto LAN-B. Each router creates a new Ethernet frame for its outgoing link.

## 7. ARP and next-hop resolution

ARP (for IPv4) maps an IPv4 address on a local link to a link-layer address. Before sending an Ethernet frame, a host or router typically needs the MAC address of the next hop on that link.

Important distinction:

- For a remote destination, a host usually ARPs for the default gateway, not the remote server.
- A router ARPs for the next-hop router or directly connected destination on its outgoing segment.
- ARP is link-local and is not routed across routers.
- IPv6 uses Neighbor Discovery rather than ARP.

## 8. Inter-VLAN routing

VLANs create separate Layer 2 broadcast domains. Devices in different VLANs require Layer 3 routing to communicate.

### Router-on-a-stick

A router uses subinterfaces over one physical interface connected to a switch trunk. Each subinterface is associated with a VLAN using 802.1Q encapsulation and has an IP gateway address for that VLAN.

### Layer 3 switch SVI

A multilayer switch can provide a Switched Virtual Interface (SVI) for each VLAN and route between them when IP routing is enabled.

Security note: VLAN separation alone does not guarantee isolation. Use ACLs or firewall policies to control allowed inter-VLAN traffic.

## 9. Cisco IOS practical lab A — configure two routers with static routes

> Interface identifiers vary by Packet Tracer device model. Check `show ip interface brief` and adapt interface names.

### R1 example

```text
enable
configure terminal
hostname R1

interface gigabitEthernet 0/0
 description LAN-A
 ip address 192.168.10.1 255.255.255.0
 no shutdown
exit

interface gigabitEthernet 0/1
 description TRANSIT-TO-R2
 ip address 10.0.12.1 255.255.255.252
 no shutdown
exit

ip route 192.168.20.0 255.255.255.0 10.0.12.2
end
write memory
```

### R2 example

```text
enable
configure terminal
hostname R2

interface gigabitEthernet 0/0
 description LAN-B
 ip address 192.168.20.1 255.255.255.0
 no shutdown
exit

interface gigabitEthernet 0/1
 description TRANSIT-TO-R1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
exit

ip route 192.168.10.0 255.255.255.0 10.0.12.1
end
write memory
```

Configure PC-A as `192.168.10.10/24`, gateway `192.168.10.1`; PC-B as `192.168.20.20/24`, gateway `192.168.20.1`.

### Verify

```text
show ip interface brief
show ip route
show running-config
show arp
ping 10.0.12.2
ping 192.168.20.20
traceroute 192.168.20.20
```

On some Cisco IOS versions, the command is `traceroute`; Packet Tracer PC command syntax may differ.

## 10. Practical lab B — default route

If R1 connects to an upstream router/ISP at `10.0.12.2`, an illustrative default route is:

```text
ip route 0.0.0.0 0.0.0.0 10.0.12.2
show ip route
```

This tells R1 where to send packets for destinations that do not match a more-specific route. It does not replace required return routes on the upstream network.

## 11. Practical lab C — inter-VLAN routing

Create VLAN 10 and VLAN 20 on a switch. Put user ports into their respective access VLANs and configure a trunk to the router or Layer 3 switch.

Router-on-a-stick illustrative configuration:

```text
interface gigabitEthernet 0/0
 no shutdown

interface gigabitEthernet 0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0

interface gigabitEthernet 0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
```

Validate with `show ip interface brief`, `show ip route`, `show interfaces trunk` on the switch and controlled ping tests. Exact syntax and support depend on device model.

## 12. Dynamic routing fundamentals — OSPF

OSPF is a link-state interior gateway protocol. Routers exchange link-state information, build a link-state database within an area and run the Shortest Path First algorithm to calculate routes.

Key concepts:

- Router ID: identifies an OSPF router.
- Neighbor adjacency: relationship formed between compatible OSPF routers.
- Hello packets: discover and maintain neighbors.
- Area: hierarchical grouping; Area 0 is the backbone area in a conventional multi-area design.
- Cost: path metric, commonly derived from interface bandwidth reference settings.
- LSAs: advertise link-state information.
- LSDB: topology database used by SPF calculation.

Illustrative Cisco IOS configuration for a lab:

```text
router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0

show ip ospf neighbor
show ip ospf interface brief
show ip route ospf
```

Configure the other router with a unique router ID and its connected networks. Validate adjacency and learned routes. OSPF network statements and interface behaviour can vary by platform and configuration.

## 13. Routing security considerations

| Risk | Impact | Defensive practice |
|---|---|---|
| Unauthorised route change | Traffic redirected, blackholed or exposed | AAA, change control, configuration backups, route monitoring |
| Weak routing protocol authentication | Rogue or unauthorised peers may influence routes | Use supported authentication and peer restrictions |
| Route leak / prefix hijack | Traffic may follow unintended paths | Prefix filters, route policies, max-prefix controls and monitoring |
| Exposed management plane | Router compromise or configuration disclosure | SSH, AAA, management ACLs, secure SNMP and out-of-band access |
| Misconfigured default route | Traffic blackhole or unintended egress | Validate next hop, route table and return path |
| Unrestricted inter-VLAN routing | Unwanted lateral movement | ACLs/firewall policies and segmentation validation |
| ICMP misuse or filtering | Diagnostics or path-MTU discovery may fail | Apply deliberate ICMP policy; avoid indiscriminate blocking |

## 14. VAPT perspective

During an authorised internal assessment:

- Map approved subnets, gateways, routers and Layer 3 boundaries.
- Compare observed paths with the documented network diagram.
- Validate that only intended routes exist between sensitive segments.
- Test inter-VLAN and inter-subnet access against the approved security policy.
- Review exposed router management interfaces and access controls.
- Review routing protocol peers, authentication and route filters where access is authorised.
- Identify unintended default routes, asymmetric paths and routes to decommissioned networks.
- Record evidence and business impact without changing production routing.

Do not inject routes, spoof routing protocol peers, disrupt links or test route hijacking on production networks without explicit written authorisation and a rollback plan.

## 15. SOC perspective

| Telemetry / event | Investigation direction |
|---|---|
| New or changed route | Validate change ticket, administrator, device and affected prefixes |
| OSPF neighbor flapping | Check link health, timers, authentication, MTU and maintenance |
| Unexpected BGP prefix | Validate peer, prefix ownership, route policy and event timeline |
| Traffic suddenly exits a different interface | Check route changes, failover, PBR, NAT and asymmetric routing |
| Sudden loss of a subnet | Check interface state, route withdrawal, ACL and upstream dependency |
| Repeated TTL exceeded | Investigate routing loop or path issue |
| Unexpected inter-VLAN connection | Correlate route, ACL/firewall, endpoint and session logs |

Correlate router syslog, configuration-change logs, routing telemetry, firewall flows, NetFlow/IPFIX, endpoint and asset inventory. A route change is not automatically malicious; correlate with approved maintenance and network events.

## 16. Troubleshooting matrix

| Symptom | Checks |
|---|---|
| Host reaches local subnet but not remote subnet | Default gateway, route table, ACL/firewall, return route |
| Host cannot reach gateway | IP/mask, VLAN, switch port, interface state, ARP |
| Router cannot reach next hop | Interface status, cable/link, subnet mask, ARP, next-hop address |
| One-way connectivity | Return route, ACL, NAT, asymmetric routing |
| Static route missing | Syntax, next-hop reachability, exit interface and administrative distance |
| OSPF route absent | Neighbor adjacency, area, network statements, passive interfaces, filters |
| Traceroute stops at a hop | ICMP filtering, routing, firewall policy or actual path failure |
| Wrong path selected | Longest-prefix match, route source, AD, metric and policy routing |

## 17. Practical evidence and results

> **Status: PLANNED — update only after performing the tests.**

| Test ID | Test | Expected result | Actual result | Status |
|---|---|---|---|---|
| ROUTE-001 | Configure two router interfaces | Interfaces up/up with correct IPs | Not performed | PLANNED |
| ROUTE-002 | Add reciprocal static routes | Each router knows remote LAN | Not performed | PLANNED |
| ROUTE-003 | Ping remote endpoint | End-to-end reachability | Not performed | PLANNED |
| ROUTE-004 | Inspect traceroute | Hop path visible where supported | Not performed | PLANNED |
| ROUTE-005 | Configure default route | Unknown destinations use next hop | Not performed | PLANNED |
| ROUTE-006 | Inter-VLAN routing | Approved VLANs can route via gateway | Not performed | PLANNED |
| ROUTE-007 | OSPF adjacency | Neighbors form and routes are learned | Not performed | PLANNED |
| ROUTE-008 | Inspect packet at each hop | Ethernet header changes at routed hop | Not performed | PLANNED |

Evidence checklist:

- [ ] Packet Tracer topology screenshot with labels.
- [ ] IP addressing table.
- [ ] `show ip interface brief` output from each router.
- [ ] `show ip route` output from each router.
- [ ] Static/default route configuration evidence.
- [ ] Successful and negative ping test results.
- [ ] Traceroute output.
- [ ] Inter-VLAN routing evidence.
- [ ] OSPF neighbor and route output if lab completed.
- [ ] Wireshark capture showing Ethernet/IP headers at an appropriate capture point.
- [ ] Test log with date, expected result, actual result and status.

## 18. Interview preparation

1. What is routing?
2. What is a default gateway?
3. What happens when a host sends traffic to a remote subnet?
4. What is a routing table?
5. Explain longest-prefix match.
6. Differentiate administrative distance and metric.
7. What are connected, static and dynamic routes?
8. What is a default route?
9. What is the difference between static routing and dynamic routing?
10. Explain OSPF and its areas.
11. What is an OSPF neighbor adjacency?
12. What is BGP used for?
13. What is router-on-a-stick?
14. What is an SVI?
15. Why does a router rewrite the Ethernet header?
16. What is the role of ARP in routing?
17. How would you troubleshoot one-way connectivity?
18. How would a SOC analyst investigate an unexpected route change?

### Worked interview answer — What happens when a PC sends traffic to a remote network?

The PC compares the destination IP with its own network prefix. Since the destination is outside its local subnet, it selects a route to the default gateway. It uses ARP to learn the gateway's MAC address and sends an Ethernet frame to that MAC, while the IP packet remains addressed to the remote destination. The router removes the incoming Layer 2 header, checks its routing table using longest-prefix match, decrements the IP TTL and forwards the packet through the selected interface. It creates a new Layer 2 frame for the next hop. This process repeats until the destination network is reached.

## 19. Project explanation for interviews

Use this only after completing the practical labs and update it to reflect what you actually performed:

> I designed and tested a routed network connecting multiple IPv4 subnets using Cisco Packet Tracer. I configured router interfaces, reciprocal static routes and a default route, then validated connectivity with routing-table inspection, ping and traceroute. I studied next-hop resolution, longest-prefix match, inter-VLAN routing and OSPF fundamentals. I documented how routing boundaries and route-policy validation support internal VAPT and SOC investigations.

## 20. References

- [RFC 1812 — Requirements for IP Version 4 Routers](https://www.rfc-editor.org/rfc/rfc1812)
- [RFC 2328 — OSPF Version 2](https://www.rfc-editor.org/rfc/rfc2328)
- [RFC 4271 — Border Gateway Protocol 4](https://www.rfc-editor.org/rfc/rfc4271)
- [RFC 826 — Address Resolution Protocol](https://www.rfc-editor.org/rfc/rfc826)
- [Cisco — IP Routing Configuration Guide](https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-15-1m-t/products-installation-and-configuration-guides-list.html)
- [Cisco — OSPF Configuration](https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/7039-1.html)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Cisco Packet Tracer](https://www.netacad.com/courses/packet-tracer)
