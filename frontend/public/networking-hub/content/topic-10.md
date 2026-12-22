# Network Security Controls and Perimeter Defence
## Enterprise Network Security — Topic 10

> **Portfolio status:** Learning guide and lab plan. Mark a practical exercise as completed only after performing it and saving your own evidence.
> **Scope:** Network-layer and application-edge controls that enforce trust boundaries, constrain traffic, expose malicious activity, and support SOC investigation.

## 1. Learning outcomes

By the end of this chapter, you should be able to:

- Explain how ordered ACL and firewall rules evaluate a packet.
- Distinguish stateless filtering from stateful inspection.
- Explain source/destination NAT, PAT, and their security implications.
- Design a basic DMZ and describe allowed traffic paths.
- Explain remote-access and site-to-site VPN tunnels.
- Compare IDS, IPS, WAF, reverse proxies, and firewalls.
- Apply segmentation and least-privilege access between security zones.
- Interpret firewall events and correlate them with packet captures.
- Build and validate safe, isolated Packet Tracer and Linux labs.

## 2. Defence-in-depth and trust boundaries

A perimeter is not simply a single firewall at the internet edge. Modern enterprise networks have multiple trust boundaries: internet-to-DMZ, DMZ-to-internal, user-to-server, user-to-management, workload-to-workload, branch-to-headquarters, and on-premises-to-cloud.

A practical design uses layered controls:

1. **Addressing and segmentation:** VLANs, subnets, VRFs, security groups and routing boundaries.
2. **Traffic enforcement:** ACLs, stateful firewalls, host firewalls and network policies.
3. **Application edge:** reverse proxies, WAFs, API gateways and TLS termination.
4. **Secure connectivity:** IPsec or TLS-based VPNs with strong authentication.
5. **Detection and response:** IDS/IPS telemetry, firewall logs, endpoint events and SIEM correlation.
6. **Administrative protection:** dedicated management plane, MFA, restricted admin sources, secure configuration backup.

A control is useful only when its policy is explicit, its placement is understood, and its decisions can be logged and tested.

## 3. ACLs and firewall rule processing

### 3.1 Access Control Lists

An ACL is an ordered set of permit/deny conditions. A rule can match source address, destination address, protocol, and—in extended ACLs—ports or other fields depending on platform.

Typical Cisco IOS examples:

```text
! Standard ACL: identify source addresses
access-list 10 permit 192.168.10.0 0.0.0.255
access-list 10 deny any

! Extended ACL: allow HTTPS from user LAN to a web server
ip access-list extended USERS-TO-WEB
 permit tcp 192.168.10.0 0.0.0.255 host 10.20.30.10 eq 443
 deny ip any any log

interface g0/0
 ip access-group USERS-TO-WEB in
```

Cisco wildcard masks invert subnet masks: `0.0.0.255` matches the final octet as variable. ACLs are evaluated top-down; the first matching ACE wins. An implicit deny exists at the end of many ACL types. A broad permit above a narrow deny can make the deny unreachable.

**Review checklist:** direction (in/out), interface, address family, wildcard/mask, protocol, ports, sequence/order, implicit deny, logging, object groups (platform dependent), and rule shadowing.

### 3.2 Firewall policy evaluation

A firewall policy commonly evaluates:

- Ingress interface or source zone
- Egress interface or destination zone
- Source and destination addresses
- Protocol and source/destination ports
- User, application, identity, schedule or threat context (platform dependent)
- Connection state
- NAT policy and security policy order (implementation dependent)

Never assume every vendor processes NAT, routing, security policy and session creation in the same order. Read the platform documentation and verify with a controlled test.

**Rule hygiene:** use least privilege, specific objects, named rules, ticket/owner/expiry metadata, logging on important denies/allows, periodic recertification, and removal of unused rules. Avoid `any-any` except a deliberately scoped temporary diagnostic rule with approval and expiry.

## 4. Stateless vs stateful filtering

| Property | Stateless filtering | Stateful inspection |
|---|---|---|
| Decision basis | Evaluates each packet against header rules | Tracks connection/session state in addition to policy |
| Return traffic | Often needs explicit reverse-direction rules | Usually permits valid return packets for an allowed session |
| Context | Limited packet-by-packet context | Session table, TCP state and protocol context |
| Resource use | Usually lower | Requires session tracking and memory |
| Risks | Rule complexity, spoofing and asymmetric-rule mistakes | State exhaustion, evasion, asymmetric routing, mis-tracking |
| Example | Router ACL | Stateful enterprise firewall |

A stateful firewall does not automatically make traffic safe. It can permit a malicious payload inside an allowed session. Combine state tracking with application controls, endpoint protection, IDS/IPS, WAF and monitoring.

## 5. NAT and PAT

**NAT** translates IP addresses. **PAT** (Port Address Translation, often called NAT overload) multiplexes many internal flows onto one or a small pool of public addresses by translating transport ports.

Common forms:

- Static NAT: one-to-one address mapping.
- Dynamic NAT: maps internal addresses from a public pool.
- PAT: many-to-one or many-to-few using address/port tuples.
- Destination NAT / port forwarding: maps an exposed address/port to an internal service.

Cisco IOS illustrative PAT configuration:

```text
access-list 1 permit 192.168.10.0 0.0.0.255
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
ip nat inside source list 1 interface g0/1 overload
```

Static port-forwarding syntax varies by IOS/platform. NAT is not a security policy by itself: translation does not replace firewall filtering. A published service should be explicitly permitted only to the required destination and port, ideally through a DMZ reverse proxy or load balancer.

**Troubleshooting:** verify inside/outside designation, route, ACL match, translation table, port conflict, return route, firewall policy, and whether the application is listening.

## 6. DMZ architecture

A DMZ is a semi-trusted zone for services that must be reachable from less-trusted networks, such as public web reverse proxies, mail gateways or authoritative DNS services.

Example policy intent:

| Source zone | Destination zone | Example policy |
|---|---|---|
| Internet | DMZ reverse proxy | Allow TCP 443 only |
| Internet | Internal LAN | Deny |
| DMZ proxy | Internal application | Allow only required app port |
| DMZ | User LAN | Deny by default |
| Admin jump host | DMZ management | Allow approved SSH/RDP with MFA |
| Monitoring/SIEM | DMZ devices | Allow required log/telemetry flow |
| DMZ | Internet | Restrict to documented updates/dependencies |

A DMZ is not “safe” simply because it is separate. Harden its hosts, restrict outbound traffic, monitor east-west flows, patch exposed services, and prevent direct DMZ-to-user-LAN access.

## 7. VPNs and secure tunnels

A VPN creates a protected logical connection over an untrusted network.

### IPsec concepts

- IKE negotiates peers, authentication and security associations.
- IPsec ESP provides confidentiality and integrity/authentication depending on the selected algorithms and mode.
- Tunnel mode protects an entire original IP packet by encapsulating it in a new IP packet.
- Site-to-site VPNs connect networks; remote-access VPNs connect users/devices.
- Route-based and policy-based VPNs differ in how traffic is selected and routed.

Use modern, vendor-supported cryptographic suites and certificate or strong identity-based authentication. Avoid obsolete algorithms and weak pre-shared secrets. Require MFA for remote access where supported. Restrict split tunnelling deliberately, manage client posture, and log authentication and tunnel events.

### Validation ideas

Check peer status, IKE/IPsec security associations, routes, traffic selectors, NAT exemption (if needed), MTU/MSS, DNS resolution and firewall policy. A tunnel being “up” does not prove the correct application traffic can pass.

## 8. IDS vs IPS

| Capability | IDS | IPS |
|---|---|---|
| Primary role | Detect and alert | Detect and take inline action |
| Placement | Often out-of-band/TAP/SPAN | Inline in traffic path |
| Response | Alert, enrich, trigger SOAR | Drop, reset, block, rate-limit (platform dependent) |
| Main risk | Missed visibility or alert fatigue | False positive can disrupt business |
| Tuning | Signatures, thresholds, baselines | Same, plus safe prevention policy |

Detection approaches include signatures, protocol analysis, anomaly/behaviour analytics and threat-intelligence indicators. Validate rules in a test environment before enabling blocking. Consider encrypted traffic visibility, sensor placement, asymmetric routing, packet loss and capacity.

## 9. WAF and reverse-proxy security

A **reverse proxy** receives client requests and forwards them to backend services. It can centralize TLS termination, routing, caching, authentication integration and request controls.

A **WAF** inspects HTTP(S) application-layer requests for patterns such as injection attempts, cross-site scripting payloads, protocol violations, malicious file uploads and abusive request rates. WAFs can operate in detection or blocking mode.

A WAF is not a substitute for secure coding. Tune rules to the application, use positive security models where feasible, protect origin servers from direct access, preserve trustworthy client-IP handling, and monitor false positives and bypass attempts.

## 10. Network segmentation and access control

Segmentation reduces blast radius and constrains lateral movement. Segment by function and sensitivity, not merely by department names.

Example zones:

- User endpoints
- Server/application tier
- Database tier
- DMZ
- Management
- Security monitoring
- Guest/BYOD
- Backup
- OT/IoT (where applicable)

Use default-deny between zones and document necessary flows. VLANs alone are not a complete security boundary: enforce inter-VLAN policy with firewalls or routed ACLs, secure trunking, control unused ports, and monitor routing changes. Apply identity-aware access and least privilege where available.

## 11. Firewall log analysis for SOC

### 11.1 Useful fields

Timestamp/time zone, device, action (allow/deny/drop/reset), rule/policy ID, source/destination IP, source/destination port, protocol, ingress/egress zone or interface, bytes/packets, session ID, NAT original/translated tuple, username, application, threat/signature, reason and event severity.

Normalize timestamps to a common time standard (typically UTC in the SIEM), preserve original timezone, parse IPs/ports consistently, and retain device/rule context.

### 11.2 Investigation workflow

1. Validate event time, device identity and log integrity.
2. Identify source, destination, protocol, ports, action and policy.
3. Determine whether addresses are pre-NAT or post-NAT.
4. Pivot on session ID, 5-tuple and time window.
5. Correlate with DNS, proxy/WAF, IDS/IPS, endpoint and authentication logs.
6. Compare with packet capture when available.
7. Decide whether the activity is expected, misconfigured, suspicious or confirmed malicious.
8. Record scope, evidence, confidence, containment and follow-up.

### 11.3 Detection hypotheses

- Repeated denies from one source across many destination ports: possible scanning or misconfiguration.
- One host connecting to many internal systems on administrative ports: possible lateral movement.
- Unexpected outbound traffic from a DMZ server: possible compromise or unauthorized dependency.
- Repeated VPN authentication failures followed by success: possible credential attack; verify identity and MFA telemetry.
- Large outbound data transfer: investigate context, destination reputation, user, process and baseline.
- Firewall rule changed shortly before suspicious access: review change ticket, administrator identity and audit trail.

A deny event alone does not prove an attack. A permitted event does not prove benign activity. Validate with context and multiple telemetry sources.

## 12. Practical lab plan

> Perform only in your own isolated Packet Tracer topology or local virtual lab. Do not scan, intercept or modify networks without explicit authorization.

### Lab A — ACL ordering and least privilege (Packet Tracer)

1. Build two LANs and a router; place a test web server in a server subnet.
2. Configure addressing and verify baseline connectivity.
3. Add an extended ACL allowing only the required source subnet to TCP/443 on the server.
4. Add an explicit deny with logging if supported.
5. Test allowed and denied flows from separate test hosts.
6. Deliberately place a broad rule above a narrow rule in a disposable copy; observe first-match behaviour.
7. Save running configuration and screenshots of successful and blocked tests.

**Evidence:** topology, interface/IP plan, ACL, test matrix, ping/TCP test results, and explanation of rule order.

### Lab B — NAT/PAT (Packet Tracer)

1. Create an inside LAN, edge router and simulated ISP network.
2. Configure inside/outside interfaces and PAT.
3. Generate traffic from two inside clients to a reachable external test service.
4. Inspect NAT translations and counters.
5. Remove or alter a required rule in a copy and troubleshoot the failure.

**Evidence:** configuration, translation table, before/after test matrix, sanitized screenshots.

### Lab C — Linux host firewall

On a disposable Linux VM, first inspect existing firewall tooling and rules. Do not flush rules on a remote or production host.

```bash
ip -br address
ip route
sudo nft list ruleset
sudo ufw status verbose
```

If using UFW on an isolated test VM, an illustrative policy is:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 192.168.56.0/24 to any port 22 proto tcp
sudo ufw status numbered
```

Adjust the management subnet to your actual host-only lab network before enabling. Keep console access available so a mistaken rule does not lock you out. UFW and nftables are alternative management approaches in many setups; avoid mixing rules blindly.

### Lab D — Packet capture and firewall correlation

1. Generate an allowed connection and a denied connection in your lab.
2. Capture traffic on the relevant interface with Wireshark or tcpdump.
3. Compare packet timestamps and 5-tuples with firewall logs.
4. Identify whether a packet reached the firewall, whether a session was established, and whether a reset or timeout occurred.
5. Explain limitations: SPAN/TAP visibility, asymmetric paths, NAT, offload, capture drops and encrypted payloads.

Useful Wireshark display filters:

```text
tcp.flags.syn == 1
tcp.flags.reset == 1
icmp
dns
ip.addr == 192.168.56.10
tcp.port == 443
```

Useful Linux commands:

```bash
sudo tcpdump -ni any 'host 192.168.56.10'
ss -tulpn
ip route
ip neigh
```

### Lab E — DMZ and segmentation design

Draw Internet, DMZ, user, application, database, management and monitoring zones. Create a flow matrix with source, destination, protocol, port, business reason, owner and logging requirement. Default-deny all unlisted paths. Identify at least three paths that should be blocked.

## 13. Troubleshooting framework

Use a repeatable packet-path method:

1. Confirm source/destination addressing and subnet mask.
2. Confirm local route and default gateway.
3. Verify ARP/neighbor resolution where applicable.
4. Trace routing and next hop.
5. Inspect ACL direction and first-match rule.
6. Inspect state/session table and NAT translation.
7. Check VPN selectors/routes/MTU if tunnelled.
8. Check destination host firewall and listening service.
9. Compare logs and packet capture timestamps.
10. Test the return path; asymmetric routing can break stateful inspection.

Do not change multiple controls at once. Record the baseline, make one controlled change, retest, and revert if it does not solve the issue.

## 14. Portfolio evidence standard

For every practical exercise, include:

- Lab objective and authorization/scope
- Diagram and IP addressing table
- Device/VM versions and relevant configuration
- Exact test cases and expected vs observed results
- Sanitized screenshots and command output
- PCAPNG or logs where useful (remove credentials, tokens and sensitive IPs)
- Findings, limitations, remediation and lessons learned
- Date and status: planned / in progress / completed

Never upload VPN secrets, passwords, private keys, public IPs of systems you do not own, personal data, or raw logs containing sensitive identifiers.

## 15. Interview questions

1. What is an ACL and how does first-match processing work?
2. What is the implicit deny?
3. Why does ACL direction matter?
4. Compare stateless and stateful firewalls.
5. Does NAT provide security? Explain.
6. Explain PAT with a flow example.
7. Why place public-facing systems in a DMZ?
8. What is the difference between site-to-site and remote-access VPN?
9. Explain IKE and IPsec ESP at a high level.
10. Compare IDS and IPS placement and response.
11. What does a WAF inspect that a traditional network firewall may not?
12. Why is a reverse proxy useful?
13. Why are VLANs alone not sufficient segmentation?
14. What does a firewall deny log tell a SOC analyst?
15. How would you investigate repeated outbound connection attempts from a DMZ host?
16. How can NAT complicate incident investigation?
17. What causes a stateful firewall to drop return traffic?
18. How do you safely test a firewall rule change?
19. What evidence would you preserve for a firewall incident?
20. How would you reduce an overly permissive rule set?

## 16. Completion checklist

- [ ] Explain ACL ordering, wildcard masks and implicit deny.
- [ ] Build and test an extended ACL in Packet Tracer.
- [ ] Explain stateful vs stateless filtering.
- [ ] Configure and inspect PAT in a lab.
- [ ] Draw and justify a DMZ flow matrix.
- [ ] Explain VPN tunnel concepts and validation.
- [ ] Compare IDS, IPS, WAF and reverse proxy.
- [ ] Design least-privilege network zones.
- [ ] Correlate firewall logs with a packet capture.
- [ ] Publish sanitized evidence and honest completion status.

## 17. References

Use current vendor documentation for exact syntax and feature behaviour:

- Cisco IOS / IOS XE Security Configuration Guides and ACL/NAT documentation.
- Cisco Packet Tracer documentation and Networking Academy labs.
- nftables documentation: https://www.netfilter.org/projects/nftables/
- UFW manual: https://manpages.ubuntu.com/manpages/
- Wireshark User's Guide: https://www.wireshark.org/docs/
- NIST SP 800-41 Rev. 1, *Guidelines on Firewalls and Firewall Policy*: https://csrc.nist.gov/pubs/sp/800/41/r1/final
- NIST SP 800-77 Rev. 1, *Guide to IPsec VPNs*: https://csrc.nist.gov/pubs/sp/800/77/r1/final
- OWASP Web Application Firewall guidance and OWASP Core Rule Set: https://owasp.org/

---
**Simulator note:** The accompanying browser simulator is an educational decision model. It does not implement a real firewall, establish a VPN, send packets, inspect live traffic, or replace Packet Tracer, Linux, Wireshark or vendor appliances.
