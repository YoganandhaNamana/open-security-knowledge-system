# Switching & Layer 2 Technologies

> **Portfolio:** November 2026 Security Testing Portfolio  
> **Domain:** Network Fundamentals  
> **Purpose:** Technical reference, interactive Layer 2 simulator and practical lab guide  
> **Practical status:** Simulator is educational. Packet Tracer configuration, packet inspection and security tests must be performed and evidenced separately.

## 1. Learning objectives

By completing this chapter and practical labs, you should be able to:

- Explain Ethernet LAN switching and the role of a Layer 2 switch.
- Read Ethernet frame fields and distinguish MAC addressing from IP addressing.
- Explain how a switch learns, stores and ages MAC address table entries.
- Predict how a switch forwards known unicast, unknown unicast, broadcast and multicast frames.
- Explain collision domains, broadcast domains, duplex and speed.
- Describe VLANs, access ports, trunk ports, 802.1Q tagging and native VLAN considerations.
- Explain inter-VLAN routing and why a Layer 2 switch alone cannot route between IP subnets.
- Explain STP/RSTP, root bridge election, port roles and loop prevention.
- Understand link aggregation (EtherChannel/LACP), port security, BPDU Guard and DHCP snooping at a conceptual level.
- Use Layer 2 knowledge during VAPT reconnaissance, segmentation validation and SOC investigations.

## 2. What is switching?

A network switch connects devices within a local area network (LAN). A traditional Layer 2 Ethernet switch forwards Ethernet frames using destination MAC addresses and maintains a MAC address table (also called a CAM table).

A switch learns source MAC addresses from frames arriving on its ports. It records the source MAC address, ingress port and VLAN. When a frame arrives, the switch looks up the destination MAC address in the relevant VLAN:

- **Known unicast:** forward out the learned destination port, not back out the ingress port.
- **Unknown unicast:** flood within the same VLAN to eligible ports, excluding the ingress port.
- **Broadcast:** flood within the same VLAN, excluding the ingress port.
- **Multicast:** forwarding depends on multicast configuration and features such as IGMP snooping; without relevant controls, multicast may be flooded within the VLAN.

A switch does not normally forward a Layer 2 frame between VLANs. VLANs are separate Layer 2 broadcast domains.

## 3. Ethernet frame architecture

An Ethernet frame carries data across a local Ethernet link.

| Field | Purpose |
|---|---|
| Preamble and Start Frame Delimiter | Physical-layer synchronisation and frame-start indication |
| Destination MAC | Intended Layer 2 recipient |
| Source MAC | Sender's Layer 2 address |
| EtherType / Length | Identifies upper-layer protocol or payload length, depending on frame format |
| Payload | Commonly contains an IP packet, ARP message or other protocol data |
| Frame Check Sequence (FCS) | CRC-based error detection |

Common EtherTypes include IPv4 `0x0800`, ARP `0x0806` and IPv6 `0x86DD`. A typical Ethernet II header is 14 bytes before payload; the FCS is 4 bytes. VLAN tagging adds a 4-byte 802.1Q tag in the frame header. Physical encoding and inter-frame timing are not the same thing as the Ethernet frame payload.

### MAC address

A conventional Ethernet MAC address is 48 bits, commonly shown as six hexadecimal octets:

```text
00:1A:2B:3C:4D:5E
```

- Unicast MAC: identifies one Layer 2 interface address.
- Broadcast MAC: `FF:FF:FF:FF:FF:FF`.
- Multicast MAC: group destination address; the least-significant bit of the first octet is 1.
- Locally administered addresses can be assigned by software or administrators; do not assume every MAC is a permanent hardware identity.

A MAC address is meaningful on a local Layer 2 segment and is not ordinarily routed end-to-end across routers.

## 4. How a switch learns and forwards

Example: PC-A sends an Ethernet frame into Switch port Fa0/1.

1. Switch receives the frame on Fa0/1.
2. It reads the **source MAC** and learns `PC-A-MAC → Fa0/1` in the relevant VLAN.
3. It checks the destination MAC in that VLAN's MAC table.
4. If the destination is known on Fa0/3, it forwards the frame only to Fa0/3.
5. If the destination is unknown, it floods the frame to other eligible ports in the same VLAN.
6. The MAC entry ages out after its configured aging timer if it is not refreshed.

The switch learns from the source MAC, not the destination MAC. A frame's source MAC can update or move an entry to a different port. This is one reason MAC-table changes and MAC flapping can be useful SOC signals.

### MAC address table example

| VLAN | MAC address | Learned port | Type |
|---:|---|---|---|
| 10 | 00:00:00:00:00:0A | Fa0/1 | Dynamic |
| 10 | 00:00:00:00:00:0B | Fa0/2 | Dynamic |
| 20 | 00:00:00:00:00:0C | Fa0/5 | Dynamic |

The same MAC address may appear in different VLAN contexts. The VLAN is part of the forwarding context.

## 5. Frame forwarding behaviour

| Frame type | Destination | Typical switch action |
|---|---|---|
| Known unicast | Learned unicast MAC | Forward to the learned port in that VLAN |
| Unknown unicast | Unlearned unicast MAC | Flood to eligible ports in that VLAN, except ingress |
| Broadcast | `FF:FF:FF:FF:FF:FF` | Flood within the VLAN, except ingress |
| Multicast | Group MAC | Depends on multicast controls; may be flooded if not constrained |

Flooding is not the same as routing. The switch does not send a frame to ports in every VLAN.

## 6. Collision domains and broadcast domains

- A traditional switch creates a separate collision domain per switch port. In modern full-duplex switched Ethernet, collisions do not occur in normal operation.
- A VLAN defines a Layer 2 broadcast domain.
- Multiple switches can extend the same VLAN and broadcast domain across trunk links.
- Routers or Layer 3 interfaces separate broadcast domains and route between IP networks.

Hubs behave differently: they repeat signals to all ports and share a collision domain. Hubs are largely obsolete in enterprise Ethernet networks.

## 7. VLANs — Virtual LANs

A VLAN logically separates a switched network into distinct Layer 2 broadcast domains. Devices in different VLANs generally require a Layer 3 device to communicate.

Example segmentation plan:

| VLAN | Name | Subnet (example) | Purpose |
|---:|---|---|---|
| 10 | USERS | 192.0.2.0/24 | User workstations |
| 20 | SERVERS | 198.51.100.0/24 | Application and infrastructure servers |
| 30 | MANAGEMENT | 203.0.113.0/24 | Network management interfaces |
| 40 | GUEST | 10.40.0.0/24 | Guest endpoints |

These are documentation/example ranges, not public production allocations. Choose address ranges appropriate to the actual lab.

### Access ports

An access port normally carries traffic for one configured VLAN. Frames from an endpoint are generally sent and received untagged on the access link; the switch associates them with the access VLAN.

### Trunk ports and IEEE 802.1Q

A trunk carries traffic for multiple VLANs between network devices. IEEE 802.1Q inserts a VLAN tag into Ethernet frames so the receiving switch can identify the VLAN.

Important trunk concepts:

- Allowed VLAN list: limits which VLANs can cross the trunk.
- Native VLAN: VLAN whose traffic is sent untagged on an 802.1Q trunk (platform behaviour and configuration matter).
- Both ends should have consistent trunk settings and native VLAN configuration.
- Do not carry unnecessary VLANs across trunks.

### Inter-VLAN routing

A Layer 2 switch keeps VLANs separate. Communication between VLANs requires Layer 3 routing, commonly by:

- Router-on-a-stick: router subinterfaces connected to a switch trunk.
- Layer 3 switch: switched virtual interfaces (SVIs) with routing enabled.

Routing between VLANs should be controlled with ACLs or firewall policy. Creating VLANs alone does not guarantee that traffic between them is blocked.

## 8. Spanning Tree Protocol (STP)

Redundant Layer 2 links improve availability but can create switching loops. Layer 2 loops can cause broadcast storms, duplicate frames and MAC table instability.

STP prevents loops by building a loop-free logical topology:

1. Switches exchange Bridge Protocol Data Units (BPDUs).
2. A root bridge is elected based on the lowest Bridge ID (priority plus MAC address; extended system ID may be included).
3. Switches calculate best paths to the root.
4. Redundant paths are placed into a non-forwarding role/state as appropriate to the STP version.
5. If topology changes, STP can reconverge and use a redundant path.

RSTP (IEEE 802.1w, incorporated into later 802.1Q editions) improves convergence compared with classic 802.1D STP. Cisco implementations may expose terms such as PortFast and BPDU Guard; understand vendor and mode specifics.

### Common STP port roles (RSTP terminology)

- Root Port: best path from a non-root switch toward the root bridge.
- Designated Port: forwarding port for a LAN segment.
- Alternate Port: alternate path toward the root, normally discarding.
- Backup Port: redundant path to the same shared segment, uncommon in switched point-to-point designs.

Do not disable STP casually. Edge-port features should be applied only to genuine endpoint ports, with BPDU protection where supported and appropriate.

## 9. Link aggregation — EtherChannel / LACP

Link aggregation combines multiple physical Ethernet links into one logical link. Benefits include increased aggregate bandwidth across multiple flows and link resilience. It does not necessarily make one individual flow faster than a single member link.

LACP (IEEE 802.1AX; historically 802.3ad) negotiates link aggregation. Both ends must have compatible settings, including speed/duplex, trunk/access mode, allowed VLANs and other platform requirements.

## 10. Layer 2 security controls

| Control | Purpose | Security value / caveat |
|---|---|---|
| Port security | Restricts MAC addresses learned on an access port | Can limit unauthorised endpoint connections; not a complete identity solution |
| DHCP snooping | Builds trusted DHCP binding information and filters untrusted DHCP server messages | Helps mitigate rogue DHCP servers; requires correct trusted-port design |
| Dynamic ARP Inspection (DAI) | Validates ARP messages using trusted bindings or configured policy | Helps reduce ARP spoofing; deployment needs careful exceptions and validation |
| IP Source Guard | Restricts IP source use on ports using binding information | Helps mitigate address spoofing |
| BPDU Guard | Disables/protects an edge port if unexpected BPDUs arrive, depending on implementation | Helps prevent an endpoint port from participating in an STP topology |
| Storm control | Limits selected broadcast, multicast or unknown-unicast traffic | Can reduce storm impact; thresholds must be tuned |
| VLAN pruning / allowed lists | Limits VLANs on trunks | Reduces unnecessary VLAN exposure |
| Management-plane protection | Restricts switch administration to trusted paths and protocols | Use secure management, AAA, SSH, SNMPv3 where supported, and logging |

A VLAN is a segmentation mechanism, not an independent security boundary unless routing and access policies enforce the intended separation.

## 11. Practical lab A — MAC learning and frame forwarding (Packet Tracer)

### Topology

```text
PC-A -------- Fa0/1
                 \
                  [SW1] -------- Fa0/3 -------- PC-C
                 /
PC-B -------- Fa0/2
```

All devices initially belong to VLAN 1 in this basic learning exercise.

### Tasks

1. Add one 2960 switch and three PCs in Packet Tracer.
2. Connect each PC to a separate switch access port.
3. Assign unique IP addresses in one test subnet.
4. From PC-A, ping PC-C.
5. Inspect the switch MAC address table before and after traffic.
6. Observe that the switch learns source MAC addresses.
7. Clear or age out dynamic entries only if the simulator/platform supports it, then repeat the test.
8. Use Simulation Mode to inspect ARP and ICMP frames.

Example Cisco IOS commands (interface names may differ by device):

```text
enable
show mac address-table
show mac address-table dynamic
show interfaces status
show vlan brief
show interfaces fa0/1 switchport
```

## 12. Practical lab B — VLAN access ports and trunk

### Example VLAN plan

| VLAN | Name | Host |
|---:|---|---|
| 10 | USERS | PC-A |
| 20 | SERVERS | PC-B |

Illustrative Cisco IOS configuration; verify syntax against the Packet Tracer switch model:

```text
enable
configure terminal
vlan 10
 name USERS
vlan 20
 name SERVERS
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface fa0/2
 switchport mode access
 switchport access vlan 20
end
show vlan brief
```

Expected learning result: the PCs are in different VLANs. Without inter-VLAN routing, they should not communicate at Layer 3 even if their IP addressing is otherwise configured appropriately.

For a two-switch trunk lab, configure a link between the switches as an 802.1Q trunk and restrict the allowed VLAN list. Confirm trunk status and VLAN propagation:

```text
show interfaces trunk
show vlan brief
show interfaces fa0/24 switchport
```

Do not paste platform-specific commands into production equipment without reviewing the configuration and having change approval.

## 13. Practical lab C — STP and loop prevention

1. Add three switches in a triangle with redundant links.
2. Inspect the STP root bridge and port roles.
3. Observe that STP prevents all redundant links from forwarding simultaneously.
4. Identify the root bridge and the alternate/non-forwarding path.
5. In a controlled simulation only, disconnect an active link and observe reconvergence.
6. Record the new forwarding topology and convergence observations.

Useful commands:

```text
show spanning-tree
show spanning-tree vlan 10
show spanning-tree root
```

Never create an unmanaged Layer 2 loop on a live network.

## 14. Practical lab D — Wireshark and frame inspection

Capture traffic from an authorised lab interface and inspect:

- Ethernet source and destination MAC addresses.
- EtherType.
- ARP request and reply.
- Broadcast destination MAC.
- IPv4 packet carried inside an Ethernet frame.
- VLAN tag when using a tagged trunk and a capture point that exposes the tag.

Useful Wireshark display filters:

```text
arp
eth.dst == ff:ff:ff:ff:ff:ff
vlan
eth.type == 0x0800
```

Capture visibility depends on the interface, switch configuration, mirror/SPAN setup, virtualisation and offload features. A normal endpoint capture does not automatically show every frame on a switched network.

## 15. VAPT perspective

Layer 2 knowledge supports authorised internal network assessments:

- Identify VLANs and reachable Layer 2 segments from the approved testing position.
- Confirm the authorised assessment scope before discovery or testing.
- Check whether user, server, guest and management segments are separated as designed.
- Review trunk allowed VLANs and identify unnecessary VLAN exposure.
- Validate switch management-plane exposure and access controls.
- Assess whether DHCP snooping, DAI, port security and BPDU protections are appropriately deployed.
- Investigate unexpected MAC address changes, duplicate addressing and exposed switch ports.

Do not perform VLAN hopping, MAC flooding, ARP spoofing or denial-of-service tests on production networks without explicit written authorisation, an agreed test window and a safe rollback plan.

## 16. SOC perspective

| Telemetry / alert | Investigation direction |
|---|---|
| MAC address flapping | Check physical loops, endpoint movement, virtualisation, teaming or spoofing |
| Unexpected DHCP server | Identify source switch port and validate DHCP snooping / authorised server list |
| STP topology change | Correlate switch, port, link state, maintenance and possible loop |
| Broadcast or unknown-unicast spike | Check for loops, faulty NICs, scanning, misconfiguration or attack |
| New device on sensitive VLAN | Correlate MAC, switch port, DHCP lease, NAC and asset inventory |
| ARP table changes | Validate gateway/host MAC mapping and investigate possible ARP spoofing |
| Trunk configuration change | Review change record, allowed VLANs, native VLAN and management logs |

Correlate switch syslog, SNMP telemetry, NetFlow/IPFIX where available, DHCP logs, NAC records, endpoint telemetry and asset inventory. A MAC address by itself is not proof of a device owner's identity.

## 17. Troubleshooting

| Symptom | Checks |
|---|---|
| Host cannot reach same-VLAN peer | Link state, access VLAN, IP/mask, host firewall, MAC table |
| VLAN 10 host cannot reach VLAN 20 host | Inter-VLAN routing, gateway, ACL/firewall policy |
| VLAN missing across switches | Trunk status, allowed VLAN list, VLAN existence, native VLAN consistency |
| MAC appears on unexpected port | Endpoint movement, loop, port-channel, virtual switch, spoofing |
| Broadcast storm | STP status, physical loops, faulty device, storm-control counters |
| EtherChannel not forming | LACP mode, member settings, speed/duplex, VLAN/trunk consistency |
| STP blocks a port | Root bridge, path cost, topology design; blocking may be correct protection |

## 18. Practical results and evidence

> **Status: PLANNED — update only after performing the tests.**

| Test ID | Test | Expected result | Actual result | Status |
|---|---|---|---|---|
| L2-001 | Generate PC-A to PC-C traffic | Switch learns source MAC-to-port entries | Not performed | PLANNED |
| L2-002 | Inspect known unicast | Frame forwarded to learned destination port | Not performed | PLANNED |
| L2-003 | Separate two hosts into VLAN 10 and 20 | No Layer 3 communication without routing | Not performed | PLANNED |
| L2-004 | Verify trunk allowed VLANs | Only configured VLANs cross trunk | Not performed | PLANNED |
| L2-005 | Inspect STP triangle | Loop-free logical topology | Not performed | PLANNED |
| L2-006 | Capture ARP/Ethernet traffic | MAC and EtherType fields visible where capture point permits | Not performed | PLANNED |

Evidence checklist:

- [ ] Packet Tracer topology screenshot.
- [ ] `show mac address-table` output before and after traffic.
- [ ] `show vlan brief` output.
- [ ] `show interfaces trunk` output.
- [ ] `show spanning-tree` output.
- [ ] Wireshark ARP/Ethernet capture screenshot.
- [ ] Test log with date, topology, expected result, actual result and status.

## 19. Interview preparation

1. What is a Layer 2 switch?
2. How does a switch learn MAC addresses?
3. What is the difference between a MAC address and an IP address?
4. What happens when a switch receives an unknown unicast frame?
5. What is the difference between unicast, broadcast and multicast?
6. What is a VLAN and what problem does it solve?
7. What is the difference between an access port and a trunk port?
8. What is an 802.1Q tag?
9. What is a native VLAN?
10. Why is inter-VLAN routing required?
11. What is a broadcast domain?
12. Why is STP needed?
13. How is the STP root bridge selected?
14. What is EtherChannel and what does LACP do?
15. What are DHCP snooping and Dynamic ARP Inspection?
16. How would a SOC analyst investigate MAC flapping?
17. How would you validate VLAN segmentation during an authorised VAPT?

### Worked interview answer

**Question: How does a switch forward an Ethernet frame?**

A Layer 2 switch receives an Ethernet frame and learns the source MAC address against the ingress port and VLAN. It then looks up the destination MAC in the MAC address table for that VLAN. If the destination is known, it forwards the frame to the associated port. If it is an unknown unicast or broadcast destination, it floods the frame to eligible ports in the same VLAN, excluding the ingress port. The switch does not normally route frames between VLANs; inter-VLAN communication requires Layer 3 routing.

## 20. Project explanation for interviews

Use this after completing the practical labs and adapt it to your actual work:

> I documented Ethernet frame architecture, MAC learning and forwarding, VLAN segmentation, trunking, STP and Layer 2 security controls. I built Packet Tracer topologies to observe MAC address learning, validate access and trunk port behaviour, and inspect STP loop prevention. I used packet inspection to study Ethernet and ARP fields and documented how Layer 2 segmentation and switch telemetry support internal VAPT and SOC investigations.

## 21. References

- [IEEE 802.1Q — Bridges and Bridged Networks](https://standards.ieee.org/ieee/802.1Q/6844/)
- [IEEE 802.1AX — Link Aggregation](https://standards.ieee.org/ieee/802.1AX/7466/)
- [RFC 826 — Address Resolution Protocol](https://www.rfc-editor.org/rfc/rfc826)
- [Cisco — VLAN Configuration Guide](https://www.cisco.com/c/en/us/support/lan-switching/vlan/products-installation-and-configuration-guides-list.html)
- [Cisco — Spanning Tree Protocol](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/5234-5.html)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Cisco Packet Tracer](https://www.netacad.com/courses/packet-tracer)
