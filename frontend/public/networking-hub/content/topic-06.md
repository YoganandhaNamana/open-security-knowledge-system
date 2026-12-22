# Network Topology and Architecture

> Portfolio chapter | Network VAPT foundation | Topic 06  
> Scope: enterprise topology design, physical/logical layouts, segmentation, resilience, traffic flows, and security assessment.

## 1. Learning outcomes

After this chapter, you should be able to:
- Distinguish physical topology from logical topology and architecture.
- Explain common topologies and their operational trade-offs.
- Read a small enterprise network diagram and trace north-south and east-west traffic.
- Design a segmented office network with users, servers, management, guest, and DMZ zones.
- Identify single points of failure, trust boundaries, and likely attack paths.
- Build and validate a topology in Cisco Packet Tracer, then capture evidence with Wireshark.

## 2. Core concepts

**Topology** describes how network nodes and links are arranged. **Physical topology** is the real cabling, ports, racks, radio links, and device placement. **Logical topology** describes how traffic is forwarded and separated, regardless of the physical cable layout. **Network architecture** is the broader design: layers, roles, addressing, routing, security zones, availability, management, and operational standards.

A physical star can carry many logical VLANs. A redundant physical mesh can still have a simple logical routed design. Never infer the logical design from the cable drawing alone.

### 2.1 Physical vs logical view

| View | Questions answered | Evidence |
|---|---|---|
| Physical | Which device connects to which port? Where are links and hardware? | Rack/cabling diagram, interface inventory |
| Logical | Which subnets/VLANs exist? Which routes and policies apply? | IP plan, VLAN table, routing table, ACL/firewall rules |
| Security | Where are trust boundaries and inspection points? | Zone diagram, firewall policy, data-flow map |
| Operational | How is it monitored, changed, and recovered? | Config backups, monitoring, runbooks, change records |

## 3. Common physical topologies

### 3.1 Point-to-point
A dedicated link between two endpoints. Simple and predictable; common for WAN circuits and routed interconnects. Link failure disconnects the endpoints unless another path exists.

### 3.2 Bus
Multiple devices share one backbone medium. A break or collision-domain issue can affect many devices. It is mainly historical in modern switched Ethernet LANs.

### 3.3 Star
Endpoints connect to a central switch or access point. Easy to expand and troubleshoot. The central device or uplink can become a single point of failure unless designed redundantly.

### 3.4 Ring
Each node connects to two neighbours. A ring can provide alternate direction/path depending on the protocol. Incorrect loop handling in Ethernet can create broadcast storms; modern Ethernet uses loop prevention such as STP.

### 3.5 Mesh
Nodes have multiple interconnections. Full mesh maximizes path diversity but increases cost and complexity; partial mesh is common in WAN and data-centre designs.

### 3.6 Tree / hierarchical
Access switches connect to distribution, which connects to core. It scales and supports policy boundaries, but oversubscription and failure domains must be designed carefully.

### 3.7 Hybrid
Real enterprise networks combine star access, hierarchical campus design, partial mesh WAN, wireless cells, and data-centre fabrics.

## 4. Enterprise hierarchical architecture

A traditional campus model has three functional layers:

- **Access:** endpoint connectivity, edge VLAN assignment, PoE, port security, 802.1X/NAC, edge QoS.
- **Distribution:** aggregation, inter-VLAN routing, policy enforcement, route summarization, redundancy.
- **Core:** fast, resilient transport between distribution blocks and major network domains.

In a smaller campus, a collapsed core combines distribution and core functions. In modern data centres, leaf-spine fabrics provide predictable east-west paths and scale-out connectivity. These are design models, not mandatory device counts.

## 5. Traffic direction and flows

- **North-south:** traffic entering or leaving a defined environment, such as user-to-internet or branch-to-cloud.
- **East-west:** traffic moving laterally within a data centre, campus, or internal environment, such as app-to-database.
- **Intra-VLAN:** same VLAN/subnet communication, normally switched at Layer 2.
- **Inter-VLAN:** communication between VLANs/subnets, requiring a Layer 3 gateway and potentially firewall policy.

For every flow, record source, destination, protocol/port, path, inspection point, and expected outcome. A flow matrix makes hidden trust assumptions visible.

## 6. Segmentation and security zones

Example small-enterprise zones (illustrative RFC1918 addressing):

| Zone | VLAN | Example subnet | Purpose |
|---|---:|---|---|
| User | 10 | 10.10.10.0/24 | Employee endpoints |
| Server | 20 | 10.10.20.0/24 | Internal application servers |
| Voice | 30 | 10.10.30.0/24 | IP phones |
| Guest | 40 | 10.10.40.0/24 | Internet-only visitor access |
| Management | 99 | 10.10.99.0/24 | Device administration |
| DMZ |  DMZ zone | 10.10.50.0/24 | Public-facing services |

Segmentation reduces broadcast scope and limits lateral movement, but a VLAN is not automatically a security boundary. Inter-zone controls must be enforced by a router, firewall, or distributed policy system. Apply least privilege: allow only required source/destination/service combinations, log meaningful denies, and protect management planes.

## 7. Resilience and failure domains

Design for failure rather than assuming every component stays available:
- Dual uplinks and redundant distribution/core devices where justified.
- Link aggregation for bandwidth and link resilience (not a substitute for device redundancy).
- First-hop redundancy for default gateways where supported.
- Diverse WAN paths and providers for critical sites.
- Power, cooling, and physical-path diversity.
- Tested configuration backups and documented recovery steps.

Identify single points of failure (SPOFs): one access switch serving a critical area, one firewall, one ISP circuit, one power feed, or one shared management dependency. Redundancy only helps when failure domains are genuinely independent and failover is tested.

## 8. Design workflow

1. Gather requirements: users, applications, sites, throughput, latency, availability, compliance, growth.
2. Inventory assets and dependencies.
3. Define zones, trust boundaries, and data flows.
4. Create IP addressing and VLAN plans.
5. Select physical and logical topology.
6. Choose routing, gateway, switching, wireless, and WAN designs.
7. Define security controls: firewall rules, NAC, management access, monitoring.
8. Review capacity, redundancy, and failure scenarios.
9. Document diagrams, interface maps, configuration standards, and ownership.
10. Validate with lab tests and change-controlled rollout.

## 9. Practical lab: segmented office network

### Objectives
Build a small logical office with:
- One router or Layer-3 switch acting as gateway.
- One access switch.
- Two user PCs in VLAN 10.
- One server in VLAN 20.
- One guest PC in VLAN 40.
- Inter-VLAN routing and explicit policy to restrict guest access to internal networks.

### Suggested addressing

| VLAN | Network | Gateway | Example endpoint |
|---:|---|---|---|
| 10 | 10.10.10.0/24 | 10.10.10.1 | PC-A 10.10.10.10 |
| 20 | 10.10.20.0/24 | 10.10.20.1 | Server 10.10.20.10 |
| 40 | 10.10.40.0/24 | 10.10.40.1 | Guest 10.10.40.10 |
| 99 | 10.10.99.0/24 | 10.10.99.1 | Switch management |

### Validation checklist
- Endpoints receive the intended address, mask, and gateway.
- Same-VLAN endpoints communicate.
- User-to-server traffic works only on required services.
- Guest cannot reach user, server, or management subnets.
- Management interfaces are reachable only from an authorized admin host.
- Trunk carries only required VLANs.
- Capture ARP, DHCP, ICMP, and permitted application traffic in Wireshark.
- Record the exact configuration and test result; do not claim a control works until tested.

## 10. Cisco IOS concept examples

These are illustrative configuration fragments. Adapt interface names and platform syntax to your Packet Tracer device.

```text
vlan 10
 name USERS
vlan 20
 name SERVERS
vlan 40
 name GUEST
vlan 99
 name MANAGEMENT

interface gigabitEthernet0/1
 description Uplink-to-router-or-distribution
 switchport mode trunk
 switchport trunk allowed vlan 10,20,40,99

interface fastEthernet0/2
 description User-PC
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
```

Router-on-a-stick subinterfaces (example):
```text
interface gigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.1 255.255.255.0
interface gigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 10.10.20.1 255.255.255.0
interface gigabitEthernet0/0.40
 encapsulation dot1Q 40
 ip address 10.10.40.1 255.255.255.0
```

A real guest isolation policy must be implemented and tested using suitable ACL/firewall rules. Do not assume VLAN separation alone blocks routed traffic.

## 11. Wireshark and verification

Useful display filters:
```text
arp
dhcp || bootp
icmp
vlan
lldp
stp
tcp.flags.syn == 1
```

Capture evidence should include:
- Topology screenshot with device names and links.
- VLAN and trunk configuration output.
- Routing table and interface status.
- Successful and blocked connectivity tests.
- Wireshark capture showing the relevant protocol exchange.
- A short test report with expected result, actual result, and explanation.

## 12. VAPT and SOC relevance

### VAPT review questions
- Can an untrusted guest segment reach internal services?
- Are switch management services exposed to user VLANs?
- Are unused switch ports disabled or placed in a restricted VLAN?
- Are trunks negotiated or allowed unnecessarily?
- Is there an unintended path around the firewall?
- Can an attacker exploit a flat network for lateral movement?
- Are public services isolated in a DMZ and restricted from initiating connections inward?

### SOC detection opportunities
- Unexpected inter-VLAN connections or new east-west flows.
- ARP anomalies, duplicate IPs, or possible spoofing.
- New/unauthorized devices and MAC address changes.
- STP topology changes or repeated link flaps.
- Management-plane logins from non-admin segments.
- Denied guest-to-internal attempts and unusual DNS/egress patterns.

Correlate network telemetry with endpoint, identity, DHCP, DNS, firewall, and switch logs. A single alert is not proof of compromise; validate asset, owner, baseline, and change context.

## 13. Common troubleshooting sequence

1. Check physical link, speed/duplex, and interface state.
2. Confirm endpoint IP, subnet mask, and default gateway.
3. Verify VLAN membership and trunk allowed-VLAN list.
4. Check MAC address table and ARP resolution.
5. Check gateway interface/subinterface status.
6. Inspect routing table and longest-prefix match.
7. Review ACL/firewall policy and counters.
8. Trace the path hop by hop; compare expected and observed packets.
9. Save command output and packet captures before changing configuration.

## 14. Interview questions

1. What is the difference between physical and logical topology?
2. Why is a star topology common in switched LANs?
3. What are the advantages and disadvantages of a full mesh?
4. Explain access, distribution, and core layers.
5. What is a collapsed core?
6. Explain north-south vs east-west traffic.
7. Does placing devices in separate VLANs guarantee security?
8. What is a single point of failure? Give three examples.
9. How does a trunk differ from an access port?
10. What evidence would you collect to prove guest isolation works?

## 15. Completion criteria

Mark this topic complete only when you can:
- Draw and explain physical and logical diagrams.
- Explain at least four topology types and their trade-offs.
- Build the segmented lab in Packet Tracer.
- Demonstrate allowed and blocked flows.
- Capture and interpret at least one relevant packet exchange.
- Upload genuine screenshots, configurations, captures, and test notes.

## References

- IEEE 802.1Q — Bridges and Bridged Networks (VLANs).
- IEEE 802.1D — MAC Bridges (historical base for spanning-tree concepts; current standards have evolved).
- IEEE 802.1AX — Link Aggregation.
- RFC 1918 — Address Allocation for Private Internets.
- NIST SP 800-41 Rev. 1 — Guidelines on Firewalls and Firewall Policy.
- Cisco enterprise campus design and configuration documentation.

> Lab safety: perform scanning, testing, and configuration only on networks and devices you own or are explicitly authorized to assess.
