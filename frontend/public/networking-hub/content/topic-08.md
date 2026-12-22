# Network Protocols and Services

> Portfolio chapter | Network VAPT foundation | Topic 08  
> Scope: core network and application protocols, ports, packet behaviour, secure alternatives, troubleshooting, and security monitoring.

## 1. Learning outcomes

By completing this chapter, you should be able to:
- Explain the purpose and operation of ARP, ICMP, TCP, UDP, HTTP/HTTPS, SSH, FTP/SFTP, SMTP, SNMP, and NTP.
- Distinguish Layer 2, Layer 3, transport-layer, and application-layer behaviour.
- Recognize common well-known ports while understanding that services can use non-default ports.
- Explain TCP connection establishment/teardown, UDP characteristics, HTTP request/response flow, and basic DNS-independent service troubleshooting.
- Capture and filter protocol traffic in Wireshark.
- Identify insecure protocol configurations and useful SOC telemetry.

## 2. Protocol stack and encapsulation

A typical application exchange is carried through multiple layers:

1. Application protocol creates application data (for example, HTTP request).
2. TCP or UDP adds transport information such as ports.
3. IP adds source and destination IP addresses.
4. Ethernet or Wi-Fi framing delivers the packet across the local link.
5. The receiving host reverses the process (decapsulation).

The exact protocol combination varies. ARP resolves an IPv4 address to a link-layer address on a local network; ICMP is carried directly inside IP rather than TCP/UDP. IPv6 uses Neighbor Discovery rather than ARP.

## 3. Quick reference: protocols and common ports

| Protocol/service | Typical transport / port | Main purpose | Security notes |
|---|---|---|---|
| ARP | Ethernet EtherType 0x0806; no TCP/UDP port | IPv4-to-MAC resolution on local link | Spoofing/poisoning risk; use switch protections and segmentation |
| ICMP | IP protocol 1 (IPv4); ICMPv6 is 58 | Errors and diagnostics, including echo | Filter thoughtfully; not all ICMP should be blocked |
| TCP | IP protocol 6; no single port | Reliable, ordered byte stream | State tracking, handshake, retransmission; protect exposed services |
| UDP | IP protocol 17; no single port | Datagram transport with low overhead | Application must handle reliability where needed |
| HTTP | TCP 80 by convention | Web request/response | Plaintext unless protected by TLS |
| HTTPS | TCP 443 commonly; HTTP/3 uses QUIC over UDP 443 | HTTP protected by TLS | Validate certificates and TLS configuration |
| SSH | TCP 22 by convention | Secure remote shell, tunnelling, file transfer | Keys, MFA where possible, restrict management sources |
| FTP | TCP 21 control; active/passive data channels | Legacy file transfer | Credentials/data are unencrypted unless protected; avoid plain FTP |
| SFTP | SSH subsystem, commonly TCP 22 | Secure file transfer over SSH | Not the same protocol as FTPS |
| SMTP | TCP 25 server relay; 587 message submission; 465 implicit TLS submission | Email transport/submission | Require TLS/authentication where appropriate; prevent open relay |
| SNMP | UDP 161 queries; UDP 162 traps/informs | Monitoring and management | Prefer SNMPv3 authPriv; restrict manager/agent access |
| NTP | UDP 123 | Clock synchronization | Use trusted sources; monitor unexpected peers and time drift |

Ports are conventions, not proof of the service running. Confirm with configuration and traffic evidence. Firewalls may allow or translate services on non-standard ports.

## 4. ARP — Address Resolution Protocol

ARP maps an IPv4 address to a MAC address on the local broadcast domain.

### Typical exchange
1. Host checks its ARP cache for the destination IPv4 address.
2. If unknown and on-link, it broadcasts an ARP Request: “Who has this IPv4 address?”
3. The owner replies with an ARP Reply containing its MAC address.
4. The sender caches the mapping for a limited time and sends the Ethernet frame.

For an off-subnet destination, a host resolves the MAC address of its default gateway, not the remote server.

### Security
ARP has no built-in authentication. Attackers on the same Layer 2 segment may attempt ARP spoofing/poisoning. Defences include Dynamic ARP Inspection (with trusted DHCP snooping bindings), static entries only for carefully selected cases, segmentation, endpoint controls, and monitoring for unexpected IP-to-MAC changes.

Wireshark filter:
```text
arp
```

## 5. ICMP — Internet Control Message Protocol

ICMP carries network-layer control and error messages. Common IPv4 types include Echo Request (8), Echo Reply (0), Destination Unreachable (3), and Time Exceeded (11). Ping uses echo messages; traceroute commonly relies on TTL expiry and ICMP Time Exceeded, though implementations differ.

ICMP is not TCP or UDP and does not use TCP/UDP ports. ICMPv6 is important to IPv6 operation, including Neighbor Discovery and Path MTU Discovery; indiscriminate blocking can break connectivity.

Wireshark filters:
```text
icmp
icmp.type == 8
icmp.type == 3
```

## 6. TCP — Transmission Control Protocol

TCP provides a reliable, ordered byte stream between endpoints. It includes sequence and acknowledgment numbers, retransmission, flow control, and congestion control.

### Three-way handshake
1. Client sends SYN.
2. Server responds SYN-ACK.
3. Client sends ACK.

Data transfer follows. Connection termination commonly uses FIN/ACK exchanges; RST can abort a connection. TCP segments can be retransmitted, acknowledged cumulatively or selectively, and reassembled by receivers.

Important concepts:
- Source and destination ports identify application endpoints.
- A TCP connection is commonly identified by the 5-tuple: source IP, source port, destination IP, destination port, and protocol.
- MSS, window scaling, SACK, retransmissions, and RTT affect performance.
- A successful handshake proves transport reachability at that moment, not that the application is healthy or authorized.

Wireshark filters:
```text
tcp
tcp.flags.syn == 1
tcp.flags.reset == 1
tcp.analysis.retransmission
tcp.port == 443
```

## 7. UDP — User Datagram Protocol

UDP provides connectionless datagrams with low protocol overhead. It does not provide built-in delivery guarantees, ordering, retransmission, or congestion control comparable to TCP. Applications may implement their own reliability and congestion mechanisms.

Common uses include DNS, DHCP, NTP, SNMP, voice/video, and QUIC. UDP is not inherently faster in every scenario; suitability depends on the application and network conditions.

Wireshark filters:
```text
udp
udp.port == 123
udp.port == 161
```

## 8. HTTP and HTTPS

HTTP is an application protocol using request/response semantics. HTTP/1.1 and HTTP/2 commonly use TCP; HTTP/3 uses QUIC over UDP. HTTPS means HTTP protected by TLS.

### HTTP request components
- Method: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS.
- Target/path and query.
- Headers: Host, User-Agent, Accept, Content-Type, Authorization, Cookie, etc.
- Optional body.

### Response components
- Status code: 2xx success, 3xx redirection, 4xx client error, 5xx server error.
- Headers such as Content-Type, Cache-Control, Set-Cookie, and security headers.
- Optional response body.

### TLS overview
TLS provides encryption, integrity, and server authentication through certificates. Modern deployments should use supported TLS versions and strong configurations. Certificate validation includes hostname, trust chain, validity period, and key usage.

Security review:
- Redirect HTTP to HTTPS where appropriate.
- Protect cookies with Secure, HttpOnly, and appropriate SameSite settings.
- Avoid secrets in URLs.
- Review TLS certificates, protocol versions, and cipher configuration.
- Do not assume HTTPS makes an application secure against authorization, injection, or logic flaws.

Wireshark filters:
```text
http
tls
tcp.port == 443
```

## 9. SSH — Secure Shell

SSH provides encrypted remote administration and supports tunnelling and file transfer (SCP/SFTP). It commonly listens on TCP 22.

Security practices:
- Prefer key-based authentication and protect private keys with passphrases.
- Disable password authentication only after confirming key-based recovery access.
- Restrict source networks and use MFA or bastion access where available.
- Disable root login where appropriate and remove obsolete algorithms.
- Monitor successful/failed logins and configuration changes.
- Keep host keys verified to reduce man-in-the-middle risk.

## 10. FTP, SFTP, and FTPS

These are different protocols:

- **FTP:** legacy file transfer with separate control and data connections. Plain FTP does not encrypt credentials or data.
- **SFTP:** SSH File Transfer Protocol, carried inside SSH (commonly TCP 22).
- **FTPS:** FTP protected by TLS; explicit and implicit modes exist, with data-channel considerations.

Prefer SFTP or correctly configured FTPS over plain FTP. Restrict accounts to required directories, use least privilege, log transfers, and protect stored credentials.

## 11. SMTP — Simple Mail Transfer Protocol

SMTP transfers email between mail systems and supports message submission. Common roles/ports:
- TCP 25: server-to-server mail transfer/relay.
- TCP 587: authenticated message submission, typically with STARTTLS.
- TCP 465: message submission with implicit TLS.

SMTP is a transport protocol for mail, not the usual protocol for retrieving mail. POP3 and IMAP are used for mailbox access.

Security:
- Prevent open relay.
- Require authentication for submission.
- Configure TLS appropriately.
- Use SPF, DKIM, and DMARC as complementary email-domain protections.
- Monitor unusual outbound volume, authentication failures, and suspicious relay patterns.

## 12. SNMP — Simple Network Management Protocol

SNMP supports monitoring and management of network devices using managers and agents. Common UDP ports are 161 for queries and 162 for traps/informs.

- SNMPv1/v2c use community strings and do not provide modern cryptographic protection.
- SNMPv3 supports authentication and privacy (encryption); prefer authPriv where supported.
- Restrict permitted managers, use strong credentials, limit write access, and avoid exposing SNMP to untrusted networks.
- Treat device inventory and interface details as sensitive operational information.

## 13. NTP — Network Time Protocol

NTP synchronizes clocks across systems, commonly using UDP 123. Accurate time is essential for log correlation, certificates, Kerberos, incident timelines, and distributed systems.

Security and operations:
- Use approved, trusted time sources.
- Configure internal hierarchy where appropriate.
- Monitor time offset, stratum, reachability, and unexpected peers.
- Restrict unnecessary NTP control/management exposure.
- Avoid large manual clock changes without understanding service impact.

## 14. Practical lab plan

Perform only in your own lab or an explicitly authorized environment.

### Lab A — ARP and ICMP
1. Put two hosts in the same IPv4 subnet in Packet Tracer.
2. Clear or inspect the ARP cache.
3. Ping the peer and observe ARP request/reply followed by ICMP echo.
4. Repeat with a remote subnet and observe resolution of the default gateway MAC.

### Lab B — TCP and UDP
1. Start a local test service or use Packet Tracer supported services.
2. Capture a TCP connection and identify SYN, SYN-ACK, ACK.
3. Generate UDP traffic from a known local service.
4. Compare the transport headers and behaviour.

### Lab C — HTTP and HTTPS
1. Host a simple test page on a local VM.
2. Visit it over HTTP and, if configured, HTTPS.
3. Inspect request methods, headers, response status, TLS handshake metadata.
4. Note that encrypted application payload is not readable without authorized decryption material.

### Lab D — SSH and SFTP
1. Enable SSH on a Linux VM you control.
2. Connect from another lab host.
3. Transfer a harmless test file using SFTP.
4. Review authentication logs and file permissions.

### Lab E — SMTP, SNMP, and NTP
Use a local mail server/simulator, a lab SNMP agent, and a controlled NTP configuration. Do not probe public mail relays or SNMP agents without authorization. Record the configured ports, access restrictions, and log evidence.

## 15. Wireshark filters — quick reference

```text
arp
icmp
tcp
udp
http
tls
ssh
ftp
smtp
snmp
ntp
dns
```

Useful combined filters:
```text
tcp.port == 22
tcp.port == 25 || tcp.port == 587 || tcp.port == 465
udp.port == 123
udp.port == 161 || udp.port == 162
tcp.flags.syn == 1 && tcp.flags.ack == 0
```

Protocol visibility depends on capture location, encryption, offloading, encapsulation, and Wireshark dissector support. A filter returning no packets does not prove a service is absent.

## 16. VAPT and SOC relevance

### VAPT review
- ARP: unexpected IP/MAC mappings, spoofing exposure, weak Layer 2 boundaries.
- ICMP: unnecessary exposure, diagnostic behaviour, PMTU/IPv6 dependencies.
- TCP/UDP: exposed listeners, unexpected ports, weak service configuration.
- HTTP/HTTPS: insecure transport, weak TLS, unsafe headers, application-layer flaws.
- SSH: password-only access, exposed management, weak keys/algorithms, stale accounts.
- FTP/SFTP: plaintext FTP, excessive file permissions, weak transfer account controls.
- SMTP: open relay, weak submission security, suspicious relay configuration.
- SNMP: v1/v2c exposure, guessable community strings, write access.
- NTP: untrusted peers, exposed control functions, time drift or manipulation.

### SOC monitoring
Correlate firewall, endpoint, server, identity, DNS, DHCP, wireless, and network-device logs. Useful detections include:
- ARP mapping changes or duplicate IP alerts.
- Port scans and unusual TCP SYN patterns.
- Repeated connection resets or retransmission spikes.
- Unexpected cleartext HTTP/FTP or insecure management protocols.
- SSH brute-force patterns and unusual admin source addresses.
- SMTP relay anomalies and outbound mail spikes.
- SNMP queries from unauthorized hosts.
- NTP peer changes or abnormal time offset.

Do not interpret a single packet or alert in isolation. Validate asset ownership, baseline, maintenance windows, NAT, routing, and application context.

## 17. Troubleshooting workflow

1. Confirm physical/link state and local VLAN.
2. Verify IP address, mask, gateway, and DNS separately.
3. Inspect ARP/neighbor resolution.
4. Test IP reachability with appropriate ICMP expectations.
5. Check route selection and return path.
6. Test the actual TCP/UDP port and service.
7. Inspect firewall/ACL/NAT and proxy policy.
8. Capture packets at a useful point and compare both directions.
9. Check server process, listener, and application logs.
10. Document the evidence and exact change made.

## 18. Interview questions

1. Why does ARP use broadcast on an IPv4 LAN?
2. What MAC address does a host resolve for an off-subnet destination?
3. Is ICMP a TCP or UDP protocol?
4. Explain the TCP three-way handshake.
5. What does UDP not guarantee?
6. What is a TCP 5-tuple?
7. What is the difference between HTTP and HTTPS?
8. What is the difference between SSH, SFTP, FTP, and FTPS?
9. Which SMTP ports are commonly used and for what?
10. Why is SNMPv3 preferred over SNMPv2c?
11. Why is NTP important to incident response?
12. Why does a successful ping not prove that a web application is reachable?

## 19. Completion criteria

Mark this topic complete only when you can:
- Explain each protocol and its layer/transport characteristics.
- Recognize common ports and avoid treating them as definitive proof.
- Capture and identify ARP, ICMP, TCP, UDP, HTTP/TLS, and at least one management protocol.
- Demonstrate a TCP handshake and explain UDP differences.
- Explain secure alternatives and configuration risks.
- Produce sanitized screenshots, packet captures, commands, and test notes.

## References

- RFC 826 — An Ethernet Address Resolution Protocol.
- RFC 792 — Internet Control Message Protocol.
- RFC 9293 — Transmission Control Protocol.
- RFC 768 — User Datagram Protocol.
- RFC 9110 — HTTP Semantics.
- RFC 8446 — TLS 1.3.
- RFC 4251 — SSH Protocol Architecture.
- RFC 959 — File Transfer Protocol.
- RFC 4253 — SSH Transport Layer Protocol.
- RFC 5321 — Simple Mail Transfer Protocol.
- RFC 3411 — SNMP Management Framework.
- RFC 5905 — Network Time Protocol Version 4.

> Lab safety: use only systems you own or are explicitly authorized to assess.
