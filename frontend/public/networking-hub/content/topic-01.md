# OSI & TCP/IP Model — Packet Architecture

> **Project:** November 2026 Security Testing Portfolio  
> **Domain:** Network Fundamentals  
> **Document type:** Technical reference, simulation guide and interview preparation  
> **Practical status:** Documentation and simulator supplied; real-device validation must be completed and evidenced by the learner.

---

## 1. Purpose and learning outcomes

This chapter explains how network communication is modelled using the OSI reference model and the TCP/IP protocol suite. It connects abstract layers to real protocol data units (PDUs), headers, addressing, encapsulation, decapsulation, packet captures, troubleshooting, VAPT and SOC workflows.

After studying and completing the practical exercises, you should be able to:

- Explain the purpose and responsibilities of each OSI layer.
- Map common TCP/IP protocols to the OSI model without treating the mapping as an absolute law.
- Distinguish application data, TCP segments, UDP datagrams, IP packets and link-layer frames.
- Explain encapsulation and decapsulation from sender to receiver.
- Identify Ethernet, IPv4/IPv6, TCP, UDP, ICMP, DNS, HTTP and TLS fields in packet captures.
- Use Wireshark display filters to investigate a controlled lab exchange.
- Explain how layer-specific faults affect connectivity.
- Describe relevant VAPT attack surfaces and SOC detection opportunities.

## 2. Why layered networking exists

Network communication involves many independent functions: applications need a way to identify services, transport protocols need to manage end-to-end delivery, IP needs to move packets between networks, and local-link technologies need to deliver frames across a particular network segment.

A layered architecture separates these responsibilities. Each layer provides services to the layer above it and uses services from the layer below it. This modularity supports interoperability, troubleshooting and independent protocol development.

Layer models are conceptual tools. Real protocol implementations do not always fit perfectly into one layer, and the OSI-to-TCP/IP mapping is approximate rather than a strict one-to-one equivalence.

## 3. OSI seven-layer reference model

| Layer | Name | Main responsibility | Examples |
|---:|---|---|---|
| 7 | Application | Network services used by applications | HTTP, DNS, SMTP, SSH |
| 6 | Presentation | Data representation, encoding, encryption and compression concepts | TLS record protection, character encodings, serialization |
| 5 | Session | Dialog and session coordination concepts | Session establishment/management in application systems |
| 4 | Transport | Process-to-process delivery, ports, reliability or datagram transport | TCP, UDP |
| 3 | Network | Logical addressing and routing between networks | IPv4, IPv6, ICMP |
| 2 | Data Link | Local-link framing, MAC addressing and media access | Ethernet, Wi-Fi MAC, VLAN tagging |
| 1 | Physical | Transmission of bits over a medium | Copper, fibre, radio, connectors |

### 3.1 Layer 1 — Physical

The physical layer concerns the transmission of raw bits over a physical medium. It includes electrical, optical and radio characteristics, signalling, connectors, frequency, modulation and link speed.

**Troubleshooting examples:** disconnected cable, disabled interface, damaged fibre, incorrect transceiver, radio interference or speed/duplex mismatch.

**Security relevance:** physical access to network ports, rogue devices, cable tapping, exposed network cabinets and wireless signal leakage.

### 3.2 Layer 2 — Data Link

The data-link layer moves frames across a local link. Ethernet uses MAC addresses for local delivery. Switches learn source MAC addresses and build forwarding tables. Broadcast and multicast behaviour also operate at this layer.

An Ethernet II frame commonly contains destination MAC, source MAC, EtherType, payload and frame check sequence (FCS). A VLAN-tagged Ethernet frame includes an IEEE 802.1Q tag.

**Important distinction:** MAC addresses are used for local-link delivery. A router normally removes the incoming link-layer frame and creates a new link-layer frame for the next link; the IP packet is forwarded subject to routing and header updates.

### 3.3 Layer 3 — Network

The network layer provides logical addressing and routing across interconnected networks. IPv4 and IPv6 are the principal Internet Protocol versions. Routers examine destination IP addresses and use routing tables to select a next hop or outgoing interface.

IPv4 includes fields such as source and destination address, TTL, protocol, total length, identification and fragmentation-related fields. IPv6 has a fixed base header and uses extension headers for optional functions.

**Security relevance:** address spoofing, route manipulation, unexpected paths, IP fragmentation abuse and weak network segmentation.

### 3.4 Layer 4 — Transport

The transport layer supports communication between application processes. TCP provides a reliable, ordered byte stream with connection management, acknowledgements, retransmission and flow/congestion control. UDP provides a connectionless datagram service without TCP's built-in delivery guarantees.

TCP and UDP use port numbers to identify application endpoints. A port is not a security boundary by itself; policy enforcement is performed by systems such as host firewalls and network firewalls.

**TCP connection establishment:** SYN → SYN/ACK → ACK. This is commonly called the three-way handshake.

### 3.5 Layers 5–7 — Session, Presentation and Application

The upper OSI layers describe application communication, representation and session coordination. In the TCP/IP model these functions are generally grouped into the Application layer.

Examples include HTTP request/response semantics, DNS name resolution, SSH remote access, SMTP mail transfer, data encoding and cryptographic protection. TLS is often described as operating between application and transport concerns; mapping it to one OSI layer is an approximation.

## 4. TCP/IP protocol suite

The four-layer TCP/IP model is commonly represented as:

| TCP/IP layer | Responsibilities | Approximate OSI mapping |
|---|---|---|
| Application | Application protocols, data formats and session functions | OSI 5–7 |
| Transport | Process-to-process delivery | OSI 4 |
| Internet | Logical addressing and routing | OSI 3 |
| Link / Network Access | Local-link framing and physical transmission | OSI 1–2 |

Some textbooks use a five-layer teaching model by separating the physical and data-link functions. Be aware of the model being used in a question or design.

### 4.1 Common protocol mapping

| Protocol / technology | Typical layer association | Purpose |
|---|---|---|
| HTTP / HTTPS | Application | Web communication |
| DNS | Application | Name resolution |
| DHCP | Application | Dynamic host configuration |
| SSH | Application | Secure remote administration |
| SMTP | Application | Mail transfer |
| TCP | Transport | Reliable ordered byte stream |
| UDP | Transport | Datagram transport |
| IPv4 / IPv6 | Internet / Network | Logical addressing and routing |
| ICMP / ICMPv6 | Internet / Network | Control and diagnostic messages |
| Ethernet | Link / Data Link | Local-link framing |
| 802.1Q | Link / Data Link | VLAN tagging |
| Wi-Fi (802.11 MAC/PHY) | Link and Physical | Wireless local networking |

The mapping is useful for learning and troubleshooting, but some protocols span multiple functional areas.

## 5. Encapsulation and decapsulation

When an application sends data, each lower layer adds information needed for its own function. At the receiver, corresponding headers are interpreted and removed as data is passed upward.

Typical conceptual sequence:

1. Application creates application data.
2. Transport adds a TCP or UDP header, creating a segment or datagram.
3. Internet layer adds an IP header, creating an IP packet.
4. Link layer adds a frame header/trailer, creating a frame.
5. Physical medium transmits bits.

At the receiving host, the process is reversed.

```text
SENDER                                                RECEIVER
Application data                                      Application data
      |                                                     ^
      v                                                     |
[TCP header | Application data]                      Transport processes
      |                                                     ^
      v                                                     |
[IP header | TCP header | Data]                      Network processes
      |                                                     ^
      v                                                     |
[Ethernet | IP | TCP | Data | FCS]  ---> medium ---> [Frame received]
```

### 5.1 PDU terminology

| Layer/function | Common PDU term |
|---|---|
| Application / upper layers | Data or message |
| Transport (TCP) | Segment |
| Transport (UDP) | Datagram |
| Internet | Packet |
| Data Link | Frame |
| Physical | Bits |

Terminology can vary by vendor and context. In particular, UDP's transport PDU is commonly called a UDP datagram.

### 5.2 Example: opening a website

A simplified HTTPS exchange may involve:

- DNS query to resolve the hostname.
- TCP connection establishment to the destination service, commonly port 443.
- TLS handshake and cryptographic negotiation.
- Encrypted application data exchange using HTTP semantics.

Modern HTTP/3 uses QUIC over UDP rather than TCP. Therefore, HTTPS does not always mean TCP port 443; HTTP/3 commonly uses UDP port 443.

## 6. Important packet and header fields

### 6.1 Ethernet II

| Field | Typical size | Purpose |
|---|---:|---|
| Destination MAC | 6 bytes | Local-link recipient |
| Source MAC | 6 bytes | Local-link sender |
| EtherType | 2 bytes | Identifies payload protocol |
| Payload | Variable | Usually an encapsulated network-layer packet |
| FCS | 4 bytes | Frame error detection; often not captured by host NICs |

A common EtherType is `0x0800` for IPv4 and `0x86DD` for IPv6. `0x0806` identifies ARP.

### 6.2 IPv4

| Field | Purpose |
|---|---|
| Version | Identifies IPv4 |
| IHL | Header length |
| DSCP/ECN | Traffic classification and congestion notification |
| Total Length | Entire IPv4 packet length |
| Identification / Flags / Fragment Offset | Fragmentation handling |
| TTL | Limits packet lifetime |
| Protocol | Identifies next-layer payload, e.g. TCP=6, UDP=17, ICMP=1 |
| Header Checksum | IPv4 header integrity check |
| Source / Destination | Logical IP addresses |

### 6.3 TCP

| Field | Purpose |
|---|---|
| Source / Destination Port | Identifies transport endpoints |
| Sequence Number | Byte-stream sequencing |
| Acknowledgment Number | Acknowledges received sequence space |
| Data Offset | TCP header length |
| Flags | SYN, ACK, FIN, RST, PSH, URG and other defined flags |
| Window | Receive-window advertisement |
| Checksum | TCP segment integrity check |
| Options | MSS, window scaling, timestamps and other options |

### 6.4 UDP

UDP has an 8-byte header containing source port, destination port, length and checksum. It does not provide TCP-style connection establishment, retransmission or ordered delivery.

## 7. Addressing at different layers

| Identifier | Scope / role | Example |
|---|---|---|
| MAC address | Local-link interface addressing | `00:11:22:33:44:55` |
| IP address | Logical host/interface addressing across networks | `192.0.2.10` |
| Port number | Transport service endpoint | TCP/443 |
| DNS name | Human-readable name mapped through DNS | `example.com` |

A MAC address is not routed end-to-end across the Internet. A port number identifies a transport endpoint, not a physical device. DNS names are resolved to address records; DNS itself uses transport and network protocols.

## 8. Practical lab design

### Lab objective

Observe a controlled host-to-host exchange and identify the protocol layers represented in a packet capture.

### Tools

- Cisco Packet Tracer for conceptual PDU simulation.
- Wireshark for capturing real host traffic.
- Two hosts on a network you own or are authorised to test.
- Optional: Kali Linux or another Linux host for command-line packet generation.

### Lab A — Packet Tracer PDU observation

1. Create a simple topology with two PCs connected to a switch.
2. Assign both PCs addresses in the same subnet, for example `192.0.2.10/24` and `192.0.2.20/24`.
3. Switch Packet Tracer to Simulation mode.
4. Generate an ICMP echo request using the ping tool.
5. Step through the event list and inspect the PDU details.
6. Identify the Ethernet and IP information shown by the simulator.
7. Record what the source and destination addresses represent.

These are documentation examples using the reserved TEST-NET-1 range. Packet Tracer results are simulated and must be labelled as such.

### Lab B — Wireshark packet capture

On a host and network you control:

1. Open Wireshark and select the active network interface.
2. Start a capture.
3. Generate a small amount of authorised traffic, for example:
   - `ping <your-lab-host>`
   - `nslookup example.com`
   - Visit a website you are permitted to access.
4. Stop the capture.
5. Apply the filters below.
6. Select a packet and expand Ethernet, IP, TCP/UDP and application protocol details.
7. Save the capture as `OSI-TCPIP-Lab.pcapng` only if it contains no sensitive information.

### Useful Wireshark display filters

| Filter | What it displays |
|---|---|
| `arp` | ARP packets |
| `icmp` | ICMPv4 packets |
| `icmpv6` | ICMPv6 packets |
| `ip` | IPv4 packets |
| `ipv6` | IPv6 packets |
| `tcp` | TCP packets |
| `udp` | UDP packets |
| `dns` | DNS traffic |
| `http` | Dissected HTTP traffic |
| `tls` | TLS records/handshake traffic where dissected |
| `tcp.flags.syn == 1` | TCP packets with SYN flag set |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | Initial SYN packets |
| `tcp.stream eq 0` | Packets in TCP stream index 0 |

A display filter only changes what is shown; it does not change the captured traffic. Capture filters use a different syntax.

### Lab evidence checklist

- [ ] Packet Tracer topology screenshot.
- [ ] Packet Tracer Simulation Mode PDU details screenshot.
- [ ] Wireshark packet list showing generated traffic.
- [ ] Expanded Ethernet and IP header screenshot.
- [ ] Expanded TCP or UDP header screenshot.
- [ ] Sanitised `.pcapng` capture, if safe to publish.
- [ ] Test-results table with actual observations.

## 9. VAPT perspective

The OSI and TCP/IP models help organise the attack surface and testing methodology. They do not themselves constitute a vulnerability assessment.

| Area | Example security concern | Defensive validation |
|---|---|---|
| Physical | Unauthorised access to network ports | Physical access controls and port security |
| Data Link | ARP spoofing, rogue devices, VLAN misconfiguration | Dynamic ARP Inspection where supported, port security, VLAN review |
| Network | IP spoofing, weak segmentation, unexpected routes | Ingress/egress filtering, routing review, segmentation tests |
| Transport | Unnecessary listening ports, weak service exposure | Approved port scans, host firewall review |
| Application | Insecure services, weak authentication, cleartext protocols | Configuration review, authenticated testing, TLS validation |

### Safe testing workflow

1. Define scope and obtain permission.
2. Identify the lab subnet and permitted targets.
3. Discover hosts using approved methods.
4. Identify exposed services.
5. Validate whether services are required and securely configured.
6. Record evidence, impact and remediation.
7. Retest after changes.

Example discovery command for an explicitly authorised lab host:

```bash
nmap -sV -sC -oN service-enumeration.txt 192.0.2.20
```

`192.0.2.20` is an illustrative documentation address. Replace it only with a host in your own authorised lab.

## 10. SOC perspective

SOC analysts use packet and protocol knowledge to interpret network telemetry, investigate alerts and establish whether traffic is expected.

### Useful investigation questions

- Which host initiated the connection?
- What are the source and destination IP addresses?
- Which transport protocol and ports are involved?
- Was a TCP handshake completed, reset or repeatedly retransmitted?
- Is the DNS query expected for the host and user?
- Is the destination known and approved?
- Is the traffic encrypted?
- Do firewall, endpoint and DNS logs corroborate the packet evidence?

### Example detection ideas

| Behaviour | Potential telemetry | Investigation direction |
|---|---|---|
| Repeated failed connections | Firewall / network flow logs | Identify source, target and pattern |
| Unexpected outbound DNS | DNS logs | Review queried domain, host and frequency |
| Unusual port usage | Firewall / flow telemetry | Confirm application owner and business need |
| Repeated TCP SYN attempts | Network IDS / flow data | Distinguish scanning from legitimate retries |
| Cleartext credentials or sensitive data | Packet inspection where legally and technically available | Escalate exposure and remove insecure protocol |

Do not assume a packet pattern is malicious from one indicator alone. Correlate time, host role, user, destination, threat intelligence and endpoint telemetry.

## 11. Troubleshooting using layers

| Symptom | Possible layer(s) | Checks |
|---|---|---|
| No link light | Physical | Cable, port, transceiver, interface state |
| Host cannot reach local peer | Data Link / Network | VLAN, MAC table, ARP, IP/mask |
| Local subnet works, remote subnet fails | Network | Default gateway, routing table, ACL |
| IP works but name fails | Application / DNS | Resolver configuration, DNS response |
| TCP connection fails | Transport / Network | Listening service, firewall, route, handshake |
| Web page fails but DNS succeeds | Application / TLS | HTTP response, certificate, proxy, TLS negotiation |

Troubleshooting should follow evidence, not a rigid assumption that every fault belongs to one layer.

## 12. Practical results

> **Status: PLANNED — update after performing the labs.**

| Test ID | Test | Expected result | Actual result | Status |
|---|---|---|---|---|
| OSI-001 | Packet Tracer ICMP PDU inspection | PDU details show relevant link and network information | Not performed | PLANNED |
| OSI-002 | Wireshark ICMP capture | Echo request/reply visible if permitted | Not performed | PLANNED |
| OSI-003 | TCP handshake inspection | SYN, SYN/ACK and ACK visible for a successful TCP connection | Not performed | PLANNED |
| OSI-004 | DNS query inspection | Query and response visible if captured | Not performed | PLANNED |
| OSI-005 | Header field identification | Correct Ethernet, IP and transport fields identified | Not performed | PLANNED |

Only change a test to IMPLEMENTED or VERIFIED after performing it and retaining appropriate evidence.

## 13. Lessons learned

Complete this section after the practical exercises:

- What did I configure?
- Which protocols did I observe?
- Which packet fields did I identify?
- What differed between the Packet Tracer simulation and real packet capture?
- What issue did I troubleshoot?
- What security observation did I make?
- What would I improve in the lab?

## 14. Interview preparation

### Core questions

1. Explain the OSI model and why it is useful.
2. Explain the difference between OSI and TCP/IP.
3. What is encapsulation and decapsulation?
4. What is the difference between a frame, packet, segment and datagram?
5. What is the difference between a MAC address and an IP address?
6. What is the purpose of TCP and UDP?
7. Explain the TCP three-way handshake.
8. What is the role of a default gateway?
9. How does a switch differ from a router?
10. What happens when a host accesses a website using a domain name?
11. Where does TLS fit in the layered model?
12. Does HTTPS always use TCP?
13. What is the difference between a Wireshark display filter and capture filter?
14. How would you troubleshoot a host that can ping an IP address but cannot resolve a domain name?
15. How does packet analysis support a SOC investigation?

### Scenario questions

**Scenario 1:** A workstation can communicate with another workstation in the same VLAN but cannot reach a remote subnet. What do you investigate?

Check the default gateway, subnet mask, routing table, inter-VLAN routing and ACL/firewall policy. Verify each step with ping, traceroute and packet evidence.

**Scenario 2:** DNS resolution succeeds, but the HTTPS connection fails. What do you investigate?

Check the destination address, TCP connection establishment, firewall policy, TLS negotiation, certificate validity, proxy configuration and server-side availability.

**Scenario 3:** Wireshark shows repeated SYN packets without a completed handshake. What could this indicate?

Possible causes include a filtered or unreachable destination, a down service, asymmetric routing, packet loss or scanning activity. Correlate with endpoint and firewall logs before concluding.

### Two-minute project explanation

After completing the lab, adapt this explanation to your actual results:

> I documented the OSI and TCP/IP models and developed an interactive packet architecture simulator. I used Cisco Packet Tracer to observe simulated PDU behaviour and Wireshark to inspect real network traffic in an authorised environment. I examined Ethernet, IP and transport headers, investigated TCP and DNS communication, and documented how the same traffic can be understood from network engineering, VAPT and SOC perspectives.

Do not claim practical tasks until you have completed them.

## 15. References

- [RFC 1122 — Requirements for Internet Hosts: Communication Layers](https://www.rfc-editor.org/rfc/rfc1122)
- [RFC 9293 — Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 768 — User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768)
- [RFC 791 — Internet Protocol](https://www.rfc-editor.org/rfc/rfc791)
- [RFC 8200 — Internet Protocol, Version 6](https://www.rfc-editor.org/rfc/rfc8200)
- [IEEE 802.3 Ethernet Working Group](https://www.ieee802.org/3/)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Cisco Packet Tracer resources](https://www.netacad.com/courses/packet-tracer)

## 16. Related portfolio resources

- [IP Addressing, Subnetting and CIDR](../02-Network-Architecture/IP-Allocation-Matrix.md)
- [Switching and Layer 2 Technologies](Switching-Layer-2-Technologies.md)
- [Network Topology](../02-Network-Architecture/Network-Topology.md)
- [Practical Implementation Evidence](../04-Practical-Implementation/README.md)
