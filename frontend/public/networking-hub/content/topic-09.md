# Network Traffic Analysis and Packet Inspection — Wireshark Deep Dive

> Portfolio chapter | Network VAPT foundation | Topic 09  
> Scope: packet capture, interface selection, protocol dissection, stream analysis, DNS/HTTP/TLS inspection, TCP anomalies, troubleshooting, VAPT reconnaissance, and SOC evidence.

## 1. Learning outcomes

After completing this chapter, you should be able to:
- Select the correct capture interface and understand capture limitations.
- Capture traffic safely and apply capture filters and display filters.
- Read Ethernet, IPv4/IPv6, TCP, and UDP headers.
- Explain encapsulation and decapsulation from packet evidence.
- Follow TCP streams and inspect DNS, HTTP, and TLS metadata.
- Recognize retransmissions, duplicate ACKs, resets, malformed traffic, and suspicious patterns without overclaiming.
- Use packet evidence to troubleshoot connectivity and support authorized VAPT/SOC workflows.
- Export and sanitize evidence for a professional portfolio.

## 2. What Wireshark does

Wireshark captures packets visible to the selected network interface (or reads previously saved capture files) and dissects protocol fields for analysis. It does not automatically see every packet on a switched network. Capture visibility depends on interface, host, network path, VLAN, wireless mode, switch mirroring, permissions, offloading, encryption, and capture location.

### Capture vs display filters

- **Capture filter:** applied before/during capture; limits what is recorded. Uses libpcap/BPF syntax.
- **Display filter:** applied after packets are captured; changes which captured packets are shown. Uses Wireshark display-filter syntax.

Examples:

Capture filters:
```text
host 192.0.2.10
net 192.0.2.0/24
tcp port 443
udp port 53
```

Display filters:
```text
ip.addr == 192.0.2.10
tcp.port == 443
dns
http
tls
arp
icmp
```

Do not mix the two syntaxes. A capture filter can permanently exclude packets from the saved capture; a display filter does not delete packets.

## 3. Choosing the correct capture interface

On Windows, inspect the interface list in Wireshark and choose the active Ethernet/Wi-Fi adapter that carries the traffic. On Kali/Linux, common interfaces include `eth0`, `ens33`, `wlan0`, and `lo` (loopback); names vary.

Useful commands:
```bash
ip -br addr
ip route
ip link
```

Windows:
```powershell
ipconfig /all
route print
Get-NetAdapter
```

Selection checklist:
1. Generate a small, known test flow (for example, ping your own lab gateway).
2. Observe which interface's packet counter increases.
3. Confirm source and destination IP addresses match the expected host.
4. If traffic is between two local processes, it may use loopback and not appear on Ethernet/Wi-Fi.
5. If traffic is between two VMs, capture on the VM interface, host virtual adapter, or hypervisor bridge as appropriate.
6. For traffic between other switched-network devices, you may need an authorized SPAN/mirror port or network TAP.
7. Start with a short capture and a narrow display filter.

Capture only traffic you are authorized to inspect. Packet captures may contain credentials, cookies, personal data, internal hostnames, and business-sensitive metadata.

## 4. Packet anatomy: Ethernet, IP, TCP, UDP

### 4.1 Ethernet II header

Typical fields:
- Destination MAC address (6 bytes)
- Source MAC address (6 bytes)
- EtherType (2 bytes), such as IPv4 `0x0800`, ARP `0x0806`, IPv6 `0x86DD`
- Payload, followed by frame check sequence on the wire (often not captured by host NICs)

A VLAN tag may add an 802.1Q header. Wireshark may show VLAN ID and priority fields when the tag is present and visible.

### 4.2 IPv4 header

Important fields:
- Version and IHL (header length)
- DSCP/ECN
- Total length
- Identification, flags, fragment offset
- TTL
- Protocol (TCP 6, UDP 17, ICMP 1)
- Header checksum
- Source and destination IPv4 addresses

TTL is decremented by routers. A packet expiring in transit can produce ICMP Time Exceeded. IPv6 uses a different base header and Hop Limit rather than TTL.

### 4.3 TCP header

Important fields:
- Source and destination ports
- Sequence and acknowledgment numbers
- Header length
- Flags: SYN, ACK, FIN, RST, PSH, URG, ECE, CWR (and NS in extended contexts)
- Window size
- Checksum
- Urgent pointer and optional fields such as MSS, SACK permitted, timestamps, and window scaling

TCP sequence numbers count bytes in the stream. Wireshark commonly displays relative sequence numbers for readability.

### 4.4 UDP header

UDP has:
- Source port
- Destination port
- Length
- Checksum

UDP has a smaller header than TCP and no TCP-style handshake or built-in retransmission. The application may add its own reliability.

## 5. Encapsulation and decapsulation

When an application sends data, each layer adds its own header (and sometimes trailer). For example:

```text
Application data
  ↓ TCP header added
TCP segment
  ↓ IP header added
IP packet
  ↓ Ethernet header/trailer added
Ethernet frame
  ↓ transmitted on local medium
```

At the receiving host, each layer processes and removes its relevant header before passing the payload upward. Wireshark's packet details pane exposes this nested structure. A packet is not “a TCP packet” at every layer: it is an Ethernet frame carrying an IP packet carrying a TCP segment carrying application data.

## 6. Wireshark interface tour

- **Packet list:** one row per captured frame/packet; columns include number, time, source, destination, protocol, length, and summary.
- **Packet details:** expandable protocol tree showing decoded fields.
- **Packet bytes:** raw bytes in hexadecimal and ASCII.
- **Display filter bar:** filter captured packets.
- **Follow Stream:** reconstructs a conversation/stream where supported.
- **Statistics:** endpoints, conversations, protocol hierarchy, I/O graphs, and other summaries.

Recommended workflow:
1. Capture a known activity.
2. Apply a narrow display filter.
3. Select a packet and expand Ethernet/IP/TCP/UDP/application sections.
4. Check direction, addresses, ports, flags, lengths, and timestamps.
5. Follow the stream if the protocol supports useful reassembly.
6. Save a filtered copy or export selected packets only if needed.
7. Record capture point, time, interface, filter, and test action.

## 7. TCP stream following and conversation analysis

Use **Analyze → Follow → TCP Stream** (menu names may vary by version) or right-click a TCP packet and choose Follow TCP Stream.

A stream view can help reconstruct application data when it is not encrypted and the capture contains the necessary packets. For HTTPS/TLS, the application payload is normally encrypted; you may still see handshake metadata, certificates (depending on TLS version and capture), record sizes, timing, and endpoints. Do not promise readable HTTPS content from an ordinary capture.

Useful display filters:
```text
tcp.stream eq 0
tcp.flags.syn == 1
tcp.flags.fin == 1
tcp.flags.reset == 1
tcp.analysis.retransmission
tcp.analysis.duplicate_ack
tcp.analysis.out_of_order
```

A retransmission is not automatically an attack. It may result from packet loss, congestion, wireless interference, asymmetric capture, offloading, or capture drops. Interpret it with sequence/ACK numbers, timing, both directions, and capture location.

## 8. DNS inspection

DNS commonly uses UDP 53, but TCP 53 is also used (for example, large responses and zone transfers). Encrypted DNS protocols such as DoT/DoH change visibility and transport details.

Inspect:
- Query name and type (A, AAAA, MX, TXT, PTR, etc.)
- Transaction ID and query/response pairing
- Response code (NOERROR, NXDOMAIN, SERVFAIL, REFUSED)
- Answer records and TTL
- Query timing and repeated failures

Filters:
```text
dns
dns.flags.response == 0
dns.flags.response == 1
dns.qry.name contains "example"
dns.flags.rcode != 0
```

A DNS failure can be caused by client configuration, resolver reachability, firewall policy, authoritative DNS, cache, or application behaviour. Check the exact query and response before drawing a conclusion.

## 9. HTTP and TLS inspection

### HTTP
For unencrypted HTTP, inspect:
- Request method, URI, Host header, headers, body (if captured)
- Response status code, headers, content type, and body
- Cookies and authorization headers (sensitive; redact them)
- Redirects, timing, and request/response ordering

Filters:
```text
http
http.request
http.response
http.request.method == "POST"
http.response.code >= 400
```

### TLS / HTTPS
TLS protects application data. A normal passive capture can often reveal:
- Client/server IP and port
- TLS record and handshake timing
- ClientHello metadata, supported versions and cipher suites (visibility depends on TLS version and extensions)
- ServerHello and some certificate information where not encrypted
- Alerts, resets, packet sizes, and timing

Filters:
```text
tls
tls.handshake
tls.handshake.type == 1
tls.alert_message
tcp.port == 443
```

Do not attempt to decrypt traffic unless you own the endpoints or have explicit authorization and approved key material. TLS 1.3 encrypts more of the handshake than older versions.

## 10. TCP symptoms and abnormal traffic

### Retransmissions
A sender repeats data it believes was not acknowledged. Investigate loss, congestion, route asymmetry, wireless quality, receiver performance, and capture drops.

### Duplicate ACKs / fast retransmit
Repeated acknowledgments can indicate a missing segment or out-of-order delivery. They are clues, not a verdict.

### RST
A reset abruptly terminates a TCP connection. Possible causes include an application rejecting a connection, a host firewall, a middlebox, a closed port, or an endpoint abort. Identify who sent the RST and inspect preceding packets.

### SYN patterns
Many SYNs without completed handshakes can be caused by scanning, service failure, filtering, or resource exhaustion. Validate source distribution, destination ports, rate, and server logs.

### Out-of-order packets
May be normal due to multipath, reordering, capture location, or NIC offload. Do not assume malicious activity from one indicator.

### Malformed packets / bad checksums
Host capture offloading can make checksums appear incorrect because the NIC calculates them after the capture point. Confirm using an external capture point before concluding packets are corrupt.

## 11. Practical lab exercises

Use your own machines, local VMs, or a network for which you have explicit permission.

### Lab A — Capture interface verification
1. Open Wireshark and inspect available interfaces.
2. Start a capture on the active lab interface.
3. Generate a ping to your lab gateway.
4. Apply `icmp` and identify request/reply.
5. Record interface name and host IP.

### Lab B — Ethernet, ARP, and IP headers
1. Clear the ARP cache on a lab host if appropriate.
2. Ping a peer in the same subnet.
3. Filter `arp`.
4. Expand Ethernet II and ARP details.
5. Identify sender/target IP and MAC addresses.
6. Repeat for an off-subnet destination and note the gateway MAC resolution.

### Lab C — TCP handshake and stream
1. Capture a connection to a local test web service.
2. Filter by the service port.
3. Identify SYN, SYN-ACK, ACK.
4. Follow the TCP stream.
5. Record source/destination ports and the connection outcome.

### Lab D — DNS
1. Query a domain you are permitted to resolve.
2. Filter `dns`.
3. Identify query type, response code, answers, and TTL.
4. Compare successful and intentionally misspelled test names.

### Lab E — HTTP vs HTTPS
1. Use a local test web server or an approved training application.
2. Capture HTTP and HTTPS visits.
3. Inspect HTTP request/response data for the unencrypted flow.
4. Inspect TLS metadata for HTTPS.
5. Redact cookies, tokens, credentials, and personal information from evidence.

### Lab F — TCP troubleshooting
1. Capture a known healthy local service connection.
2. Compare it with a controlled failed connection to a closed local port.
3. Identify SYN retries or RST behaviour.
4. Explain what the capture proves and what it does not prove.

## 12. VAPT use cases

Within authorized scope, packet analysis can support:
- Service discovery validation and confirmation of exposed ports.
- Understanding protocol versions and cleartext services.
- Identifying unexpected outbound destinations or unusual ports.
- Observing DNS behaviour and possible suspicious lookups.
- Confirming whether traffic crosses an expected proxy/firewall path.
- Investigating insecure management protocols.
- Understanding application request flows before testing authorization or input handling.

Packet capture is not a substitute for an authorized scanner, configuration review, or application test. Avoid passive capture of networks or users outside the agreed scope.

## 13. SOC use cases and detection engineering

Packet evidence can enrich detections for:
- Port scanning and SYN-only patterns.
- Repeated connection failures and unusual RST rates.
- DNS tunnelling indicators (high-entropy/long labels, unusual query volume, rare domains) — investigate context; not every long query is malicious.
- Cleartext credential exposure or legacy protocol use.
- Beacon-like periodic connections.
- Unusual east-west traffic and unexpected service-to-service communication.
- TLS anomalies, certificate changes, unusual destinations, and suspicious timing.
- Exfiltration hypotheses based on outbound volume and destination context.

Correlate with endpoint telemetry, DNS logs, firewall events, proxy logs, identity events, DHCP records, and asset inventory. A packet trace is a point-in-time observation and may not represent the full network.

## 14. Troubleshooting method: from symptom to evidence

1. Define the symptom precisely (name resolution, ping, TCP connect, TLS, or application error).
2. Confirm source/destination, interface, VLAN, route, and timestamp.
3. Capture at the client first; if possible, capture at the server or network TAP/SPAN for comparison.
4. Check ARP/neighbor resolution and gateway reachability.
5. Check DNS request/response.
6. Check TCP handshake and return traffic.
7. Check TLS negotiation and certificate validation.
8. Check application response and server logs.
9. Review firewall, NAT, proxy, and load-balancer path.
10. State what is proven, what remains uncertain, and the next test.

## 15. Evidence and portfolio standards

For each lab, save:
- Lab objective and authorization/scope statement.
- Topology and capture point.
- Date/time, interface, Wireshark version, and capture filter (if any).
- Display filter and key packet numbers.
- Sanitized `.pcapng` file only when safe to share.
- Screenshot of relevant packet details.
- A short explanation of expected vs observed behaviour.
- Limitations and conclusion.

Before publishing, remove or anonymize internal IPs/hostnames if sensitive, usernames, email addresses, cookies, session IDs, tokens, credentials, payloads, and unrelated third-party traffic. Prefer a small sanitized capture over a large raw capture.

## 16. Interview questions

1. What is the difference between a capture filter and a display filter?
2. Why might Wireshark show no packets even when an application is communicating?
3. Explain Ethernet frame, IP packet, TCP segment, and application data.
4. What is the purpose of TTL/Hop Limit?
5. How do you identify a TCP three-way handshake?
6. What does Follow TCP Stream do?
7. Why is HTTPS payload usually unreadable in a normal capture?
8. What can cause TCP retransmissions?
9. What does a TCP RST indicate?
10. How would you troubleshoot DNS failure using Wireshark?
11. Why can bad TCP checksum indications be misleading on a host capture?
12. What packet evidence would support a port-scan hypothesis?
13. What is the difference between observing a suspicious indicator and proving compromise?
14. How would you safely publish a packet capture in a portfolio?

## 17. Completion criteria

Mark Topic 09 complete only when you can:
- Select the correct interface and explain capture visibility limitations.
- Distinguish capture and display filters.
- Identify Ethernet, IP, TCP, and UDP header fields.
- Demonstrate ARP, ICMP, TCP handshake, DNS, HTTP, and TLS metadata.
- Follow a TCP stream and explain encryption limits.
- Interpret retransmission, RST, and out-of-order indicators cautiously.
- Complete at least three practical labs and preserve sanitized evidence.
- Write a short troubleshooting report with findings and limitations.

## References

- Wireshark User's Guide — Capture and display filters, packet analysis, and statistics.
- Wireshark Display Filter Reference.
- RFC 826 — ARP.
- RFC 791 — Internet Protocol (IPv4).
- RFC 9293 — TCP.
- RFC 768 — UDP.
- RFC 1035 — DNS.
- RFC 9110 — HTTP Semantics.
- RFC 8446 — TLS 1.3.
- NIST SP 800-86 — Guide to Integrating Forensic Techniques into Incident Response.

> Lab safety: capture only traffic you own or are explicitly authorized to inspect.
