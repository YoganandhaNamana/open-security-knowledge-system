# IP Addressing & Subnet Masking

> **Portfolio:** November 2026 Security Testing Portfolio  
> **Domain:** Network Fundamentals  
> **Deliverables:** Technical reference, interactive IPv4 subnet calculator and practical lab guide  
> **Practical status:** The browser simulator is an educational calculator. Packet Tracer / real-host validation remains to be performed and evidenced.

---

## 1. Learning objectives

After completing this chapter and labs, you should be able to:

- Explain IPv4 addresses, binary notation and dotted-decimal notation.
- Distinguish network bits from host bits.
- Explain subnet masks and CIDR prefix notation.
- Calculate network address, broadcast address, usable host range and host capacity.
- Identify private, public, loopback, link-local and documentation address ranges.
- Explain why subnetting is used for segmentation, routing, address management and security.
- Interpret subnet information during VAPT reconnaissance and SOC investigations.
- Validate addressing and subnet configuration using operating-system commands and Packet Tracer.

## 2. What is an IP address?

An Internet Protocol (IP) address is a logical address assigned to a network interface. It is used by the Internet Protocol to identify the source and destination of packets so that traffic can be delivered across interconnected networks.

IPv4 addresses are 32 bits long. They are commonly written as four decimal octets separated by dots.

Example:

```text
192.168.10.25
```

Each octet represents eight bits and therefore has a decimal range of 0–255.

| Octet | Decimal | Binary |
|---|---:|---|
| 1 | 192 | 11000000 |
| 2 | 168 | 10101000 |
| 3 | 10 | 00001010 |
| 4 | 25 | 00011001 |

An IPv4 address is not a permanent identity for a person or physical device. It can be dynamically assigned, changed, translated by NAT, shared, or reassigned.

## 3. Binary fundamentals

IPv4 calculations use 32 binary bits. Each octet has bit weights:

| Bit position | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

For example, decimal 25 is:

```text
16 + 8 + 1 = 25
00011001
```

The four octets together form the complete 32-bit IPv4 address.

## 4. Network portion and host portion

A subnet mask identifies which bits of an IPv4 address represent the network prefix and which bits represent host identifiers within that subnet.

Example:

```text
IP address:  192.168.10.25
Subnet mask: 255.255.255.0
CIDR:        /24
```

Binary view:

```text
IP:       11000000.10101000.00001010.00011001
Mask:     11111111.11111111.11111111.00000000
          <------ network -------> <--- host --->
```

With `/24`, the first 24 bits are the network prefix and the remaining 8 bits are host bits.

The network address is calculated using a bitwise AND operation:

```text
IP address  AND  subnet mask  =  network address
```

For this example:

```text
192.168.10.25 AND 255.255.255.0 = 192.168.10.0
```

The directed broadcast address sets all host bits to 1:

```text
192.168.10.255
```

For a conventional IPv4 subnet with `/0` through `/30`, the first address is the network address and the last is the broadcast address. The addresses between them are conventionally usable host addresses. `/31` is commonly used for point-to-point links under RFC 3021, and `/32` identifies a single host route; do not apply the ordinary network/broadcast/usable-host formula blindly to those prefixes.

## 5. Subnet masks

A subnet mask is a 32-bit value with contiguous 1 bits followed by 0 bits. The 1 bits identify the network prefix.

| CIDR | Subnet mask | Host bits | Conventional usable hosts |
|---:|---|---:|---:|
| /8 | 255.0.0.0 | 24 | 16,777,214 |
| /16 | 255.255.0.0 | 16 | 65,534 |
| /24 | 255.255.255.0 | 8 | 254 |
| /25 | 255.255.255.128 | 7 | 126 |
| /26 | 255.255.255.192 | 6 | 62 |
| /27 | 255.255.255.224 | 5 | 30 |
| /28 | 255.255.255.240 | 4 | 14 |
| /29 | 255.255.255.248 | 3 | 6 |
| /30 | 255.255.255.252 | 2 | 2 |
| /31 | 255.255.255.254 | 1 | 2 addresses on point-to-point links |
| /32 | 255.255.255.255 | 0 | One address / host route |

For ordinary subnets through `/30`, usable hosts are calculated as:

\[
2^{h}-2
\]

where \(h\) is the number of host bits. The subtraction accounts for the network and directed broadcast addresses. `/31` and `/32` are special cases.

## 6. CIDR notation

Classless Inter-Domain Routing (CIDR) expresses the network prefix length after a slash.

Example:

```text
10.20.30.40/24
```

`/24` means 24 network bits and 8 host bits. CIDR supports flexible prefix lengths rather than relying on historical fixed class boundaries.

### Prefix quick reference

| Prefix | Mask | Address count |
|---:|---|---:|
| /20 | 255.255.240.0 | 4,096 |
| /21 | 255.255.248.0 | 2,048 |
| /22 | 255.255.252.0 | 1,024 |
| /23 | 255.255.254.0 | 512 |
| /24 | 255.255.255.0 | 256 |
| /25 | 255.255.255.128 | 128 |
| /26 | 255.255.255.192 | 64 |
| /27 | 255.255.255.224 | 32 |
| /28 | 255.255.255.240 | 16 |
| /29 | 255.255.255.248 | 8 |
| /30 | 255.255.255.252 | 4 |

Address count includes network and broadcast addresses where those concepts apply.

## 7. Worked example

Given:

```text
Host IP: 192.168.10.77
Prefix:  /26
```

A `/26` mask is `255.255.255.192`.

There are 6 host bits, so each subnet contains \(2^6=64\) addresses. The fourth-octet block size is 64.

The ranges in `192.168.10.0/24` are:

- `192.168.10.0–63`
- `192.168.10.64–127`
- `192.168.10.128–191`
- `192.168.10.192–255`

The host `.77` belongs to the second range.

| Property | Result |
|---|---|
| Network address | 192.168.10.64 |
| First usable host | 192.168.10.65 |
| Last usable host | 192.168.10.126 |
| Broadcast address | 192.168.10.127 |
| Subnet mask | 255.255.255.192 |
| Total addresses | 64 |
| Conventional usable hosts | 62 |

## 8. Important IPv4 address ranges

| Range | Purpose |
|---|---|
| `10.0.0.0/8` | Private-use IPv4 |
| `172.16.0.0/12` | Private-use IPv4 |
| `192.168.0.0/16` | Private-use IPv4 |
| `127.0.0.0/8` | Loopback |
| `169.254.0.0/16` | IPv4 link-local |
| `100.64.0.0/10` | Shared address space, often used in carrier-grade NAT |
| `192.0.2.0/24` | Documentation / TEST-NET-1 |
| `198.51.100.0/24` | Documentation / TEST-NET-2 |
| `203.0.113.0/24` | Documentation / TEST-NET-3 |
| `224.0.0.0/4` | Multicast |
| `240.0.0.0/4` | Reserved for future use (special-purpose status applies) |

Private addresses are not globally routable on the public Internet by default. NAT is commonly used to provide connectivity from private networks to public destinations, but NAT is not a substitute for a firewall or a complete security control.

## 9. Historical address classes

Historically, IPv4 addresses were described as Class A, B, C, D and E. Classful addressing used fixed default boundaries, but modern networks use CIDR.

| Historical class | First octet | Historical default prefix | Traditional use |
|---|---|---|---|
| A | 1–126 (with special reservations) | /8 | Large unicast networks |
| B | 128–191 | /16 | Medium unicast networks |
| C | 192–223 | /24 | Smaller unicast networks |
| D | 224–239 | N/A | Multicast |
| E | 240–255 | N/A | Reserved / experimental |

Classful categories are historical context, not the correct way to calculate modern subnet boundaries. `127.0.0.0/8` is loopback; `0.0.0.0/8` has special meanings and should not be treated as ordinary Class A host space.

## 10. Why subnetting matters

Subnetting divides a larger address block into smaller logical networks. It supports:

- Efficient address allocation.
- Broadcast-domain sizing and management.
- Department, function and environment separation.
- Routing summarisation and route control.
- Security zoning and least-privilege network access.
- Limiting the scope of some network incidents.

Subnetting alone does not enforce security. Use VLANs, routing controls, access control lists, firewalls, host controls and monitoring to enforce and validate segmentation.

## 11. Practical lab — Packet Tracer

### Objective

Create two IPv4 subnets and verify local communication and routed communication.

### Example lab plan

Use documentation addresses only in a closed simulator or isolated lab:

| Segment | Network | Gateway | Example host |
|---|---|---|---|
| LAN-A | `192.0.2.0/26` | `192.0.2.1` | `192.0.2.10/26` |
| LAN-B | `198.51.100.0/26` | `198.51.100.1` | `198.51.100.10/26` |

The two LANs require a router or Layer 3 device configured to route between them. Do not assign the same subnet to separate routed interfaces.

### Steps

1. Add two PCs, one switch per LAN, and a router with two LAN interfaces (or an equivalent supported topology).
2. Assign the PC addresses and masks from the table.
3. Configure each router interface with the corresponding gateway address and bring the interfaces up.
4. Configure each PC's default gateway.
5. Verify local interface configuration.
6. Ping the local gateway.
7. Ping the host in the other subnet.
8. Use Simulation Mode to inspect ARP and ICMP events.
9. Record the actual result and capture screenshots.

### Host command examples

Windows:

```powershell
ipconfig /all
ping 192.0.2.1
route print
tracert 198.51.100.10
```

Linux:

```bash
ip -br address
ip route
ping -c 4 192.0.2.1
traceroute 198.51.100.10
```

Use addresses matching your own lab configuration. These commands inspect or test connectivity; they do not configure the router for you.

## 12. Practical lab — subnet calculation and verification

1. Open the interactive simulator supplied with this chapter.
2. Enter `192.168.10.77` and prefix `/26`.
3. Verify the network, mask, broadcast and usable host range against the worked example.
4. Change the prefix to `/24`, `/27`, `/28` and `/30`.
5. Observe how the network block size and host capacity change.
6. Enter invalid input and verify that the tool rejects it.
7. Record at least three calculations in your lab notes.

## 13. VAPT perspective

Subnet information helps define scope, identify network boundaries and interpret scan results.

- Confirm the authorised CIDR scope before scanning.
- Identify which subnets are reachable from the testing vantage point.
- Compare discovered hosts with the approved asset inventory.
- Look for unexpected exposure between user, server, management and DMZ networks.
- Validate whether network segmentation controls actually restrict traffic.
- Document the exact source, destination, protocol, port, test time and observed result.

Example command for a specifically authorised lab subnet:

```bash
nmap -sn 192.0.2.0/26
```

This is an illustrative documentation range. Replace it only with the exact range authorised for your lab. Host discovery results can be affected by filtering and should not be treated as a complete inventory.

## 14. SOC perspective

Subnet knowledge helps analysts understand asset location and network relationships.

| Alert / observation | Why subnet knowledge helps |
|---|---|
| Connection from workstation VLAN to server VLAN | Check whether the path is expected and permitted |
| Unexpected traffic between segments | Investigate segmentation policy and source asset |
| DHCP address differs from asset inventory | Validate lease, MAC, hostname and endpoint identity |
| Internal scanning activity | Establish source subnet, destination range and approved testing |
| Suspicious outbound connection | Identify whether the source is a user, server, management or guest segment |

Correlate IP addresses with DHCP leases, DNS records, endpoint inventory, firewall logs and time synchronisation. An IP address alone does not reliably identify a person or device over time.

## 15. Troubleshooting checklist

| Symptom | Likely issue to investigate |
|---|---|
| Host cannot reach same-subnet peer | Wrong IP/mask, VLAN mismatch, link issue, host firewall |
| Host reaches local peer but not remote network | Default gateway, routing, ACL/firewall |
| Duplicate IP warning | Address allocation conflict or stale static configuration |
| Host receives `169.254.x.x` | DHCP unavailable or lease acquisition failure; verify context |
| Wrong network/broadcast calculation | Incorrect prefix or binary boundary calculation |
| One-way connectivity | Asymmetric routing, filtering, host firewall or return path |
| Unexpected reachable subnet | Routing or segmentation policy may be broader than intended |

## 16. Practical results and evidence

> **Status: PLANNED — update only after performing the tests.**

| Test ID | Test | Expected result | Actual result | Status |
|---|---|---|---|---|
| IP-001 | Calculate `192.168.10.77/26` | Network `.64`, broadcast `.127`, usable `.65–.126` | Not performed | PLANNED |
| IP-002 | Verify `/24` mask | `255.255.255.0` | Not performed | PLANNED |
| IP-003 | Packet Tracer local gateway ping | Successful when configured correctly | Not performed | PLANNED |
| IP-004 | Inter-subnet ping | Successful when routing and policies permit | Not performed | PLANNED |
| IP-005 | Inspect route table | Connected and default routes match design | Not performed | PLANNED |

Evidence to save:

- [ ] Screenshot of simulator calculation for `/26`.
- [ ] Screenshot of Packet Tracer topology.
- [ ] Screenshot of PC IP configuration.
- [ ] Screenshot of successful gateway ping.
- [ ] Screenshot of inter-subnet test and Simulation Mode events.
- [ ] Sanitised command output / test log.

## 17. Interview preparation

1. What is an IPv4 address and how many bits does it contain?
2. What is a subnet mask?
3. What does `/24` mean?
4. What is the difference between a network address and a broadcast address?
5. How do you calculate usable hosts in a conventional subnet?
6. What is CIDR and why did it replace classful allocation?
7. What are the RFC 1918 private IPv4 ranges?
8. What is APIPA / IPv4 link-local addressing?
9. What is the purpose of a default gateway?
10. Why do two hosts in different subnets normally need a router to communicate?
11. What happens if the subnet mask is configured incorrectly?
12. How does subnetting support network segmentation?
13. Does NAT provide the same protection as a firewall?
14. How would you verify the subnet of a host during a VAPT engagement?
15. How can subnet context help a SOC analyst investigate lateral movement?

### Worked interview answer

**Question: Calculate the subnet details for `192.168.10.77/26`.**

A `/26` prefix means 26 network bits and 6 host bits. The mask is `255.255.255.192`. There are 64 total addresses per subnet. The fourth-octet ranges increment by 64, so `.77` falls in the `.64–.127` block. The network address is `192.168.10.64`, the broadcast address is `192.168.10.127`, and the conventional usable host range is `192.168.10.65–192.168.10.126`, giving 62 usable host addresses.

## 18. References

- [RFC 791 — Internet Protocol](https://www.rfc-editor.org/rfc/rfc791)
- [RFC 4632 — Classless Inter-domain Routing (CIDR)](https://www.rfc-editor.org/rfc/rfc4632)
- [RFC 1918 — Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918)
- [RFC 3021 — Using 31-Bit Prefixes on IPv4 Point-to-Point Links](https://www.rfc-editor.org/rfc/rfc3021)
- [IANA IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Cisco Packet Tracer](https://www.netacad.com/courses/packet-tracer)

## 19. Project explanation for interviews

Use this only after completing the practical work and adjust it to your real results:

> I studied and documented IPv4 addressing, binary representation, subnet masks and CIDR. I developed an interactive subnet calculator to derive network boundaries, broadcast addresses and host ranges. I then validated selected calculations in a Packet Tracer lab by configuring hosts in separate subnets, setting default gateways and testing connectivity. I documented how subnet design supports routing, segmentation, VAPT scope definition and SOC network investigations.


---

## 20. How an IP address is assigned to a device

An IP address can be configured manually (static addressing) or assigned automatically using DHCP.

### Static IPv4 configuration

An administrator configures the following on the host interface:

- IPv4 address — the host's logical address.
- Subnet mask or prefix — identifies the local network prefix.
- Default gateway — next-hop router used for destinations outside the local subnet.
- DNS server — resolver used to look up domain names.

The chosen address must belong to the intended subnet, must not conflict with another device, and must comply with the network's address plan.

### Dynamic IPv4 configuration using DHCP

DHCP (Dynamic Host Configuration Protocol, UDP ports 67 and 68) allows a client to obtain configuration from a DHCP server. The common initial exchange is called DORA:

1. **Discover:** a client without a lease broadcasts a DHCPDISCOVER to find DHCP servers.
2. **Offer:** a server offers an address and configuration options.
3. **Request:** the client broadcasts a DHCPREQUEST indicating the offer it is requesting.
4. **Acknowledge:** the server sends DHCPACK to confirm the lease and options.

A DHCP scope/pool defines the addresses available for leases. Options commonly provide the subnet mask, default gateway (router option), DNS servers and lease duration. A DHCP reservation commonly maps a client identifier or MAC address to a planned address, depending on server implementation.

DHCP broadcasts normally stay within a broadcast domain. A DHCP relay agent can forward DHCP messages between client subnets and a central DHCP server. If DHCP fails, some operating systems may self-assign a link-local address in `169.254.0.0/16`; that is not a normal replacement for a correctly configured enterprise address.

### How to verify address assignment

Windows:

```powershell
ipconfig /all
ipconfig /release
ipconfig /renew
```

Linux:

```bash
ip -br address
ip route
```

Use release/renew only on your own test host and expect a temporary loss of connectivity while the lease is renewed.

## 21. How packets use IP addresses when travelling

An IP address helps a host decide whether a destination is on the local subnet or must be reached through a router. The host uses its configured prefix/mask to compare the source interface's network with the destination address.

### Case A — Destination is in the same subnet

Example (using `/24`):

- Host A: `192.168.10.77/24`
- Host B: `192.168.10.90/24`

Both are in `192.168.10.0/24`.

1. Host A determines that Host B is on the local subnet.
2. If Host A does not already know Host B's MAC address, it uses ARP to resolve `192.168.10.90` to a MAC address.
3. Host A creates an Ethernet frame addressed to Host B's MAC.
4. The IP packet inside the frame has source IP `192.168.10.77` and destination IP `192.168.10.90`.
5. The switch forwards the frame within the VLAN; Host B receives and processes it.

### Case B — Destination is in a different subnet

Example:

- Host A: `192.168.10.77/24`
- Default gateway: `192.168.10.1`
- Remote Host B: `192.168.20.50/24`

1. Host A determines that `192.168.20.50` is outside its local subnet.
2. Host A selects its default gateway as the next hop.
3. Host A uses ARP to resolve the gateway's local interface MAC address — not the remote host's MAC address.
4. Host A sends an Ethernet frame to the gateway MAC. The encapsulated IP packet still has destination IP `192.168.20.50`.
5. The router removes the incoming link-layer frame, examines the destination IP, consults its routing table, decrements TTL and forwards the IP packet.
6. The router creates a new link-layer frame for the next link. The source/destination MAC addresses are appropriate to that link and can change at each routed hop.
7. On the destination LAN, the final router resolves the destination host's MAC address and delivers the frame.

**Important distinction:** in ordinary routing without NAT, the source and destination IP addresses generally remain the same end-to-end, while Ethernet MAC addresses are hop-by-hop. NAT, tunnels, proxies and other middleboxes can modify or encapsulate addressing.

### Packet path summary

```text
SOURCE HOST
  |
  |  Is destination in my subnet?
  |
  +-- YES --> ARP for destination host MAC
  |             |
  |             +--> Ethernet frame --> Switch --> Destination host
  |
  +-- NO ---> ARP for default gateway MAC
                |
                +--> Ethernet frame --> Router
                                       |
                                       +--> Routing table lookup
                                       +--> New link-layer frame
                                       +--> Next hop ... destination LAN
```

## 22. Key IP addressing concepts often confused in interviews

| Concept | What it does | What it does not do |
|---|---|---|
| IP address | Logical source/destination addressing | Identify a person permanently |
| Subnet mask / CIDR | Defines the network prefix | Encrypt traffic |
| Default gateway | Provides a next hop off the local subnet | Resolve domain names |
| DHCP | Assigns host configuration dynamically | Route application traffic |
| DNS | Resolves names to records such as IP addresses | Assign the host's own interface address |
| ARP | Resolves local IPv4 next-hop address to MAC | Discover remote MAC addresses across routers |
| Switch | Forwards frames within Layer 2 domains/VLANs | Normally route between IP subnets |
| Router | Forwards packets between IP networks | Guarantee that firewall policy is secure |
| NAT | Translates address/port information | Replace a properly designed firewall |

## 23. Practical lab additions — prove address assignment and packet delivery

### Lab A — DHCP assignment

In Packet Tracer, build one LAN with a DHCP server (or router DHCP service), a switch and two PCs. Configure a pool with a known network, mask, gateway and DNS option. Set PCs to DHCP. Verify that they receive addresses from the expected pool and record the lease/configuration details.

Evidence:
- DHCP pool configuration.
- PC DHCP configuration.
- Successful lease details.
- DHCP DORA events in Simulation Mode.

### Lab B — Static assignment

Configure one PC manually with an address, mask, gateway and DNS server. Verify the interface configuration and connectivity to its local gateway. Change the mask intentionally in the isolated lab, observe the failure or changed route decision, then restore the correct configuration.

### Lab C — Same-subnet and remote-subnet packet journey

Build two LANs connected through a router. Capture or inspect ARP and ICMP traffic. Compare:
- Same-subnet host-to-host traffic: ARP for the destination host.
- Cross-subnet traffic: ARP for the default gateway.
- IP source/destination fields versus Ethernet source/destination MAC fields.
- MAC addresses on each routed link.

Do not claim a lab is complete until it has been performed and evidence has been saved.
