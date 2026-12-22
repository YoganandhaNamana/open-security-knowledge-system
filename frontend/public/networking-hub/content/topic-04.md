# Core Infrastructure Services — DNS & DHCP

> **Portfolio:** November 2026 Security Testing Portfolio  
> **Domain:** Network Fundamentals  
> **Module:** Core Infrastructure Services  
> **Purpose:** Technical reference, interactive protocol simulator and practical lab guide  
> **Practical status:** The browser simulator is an educational model. Packet Tracer, Wireshark and server-side configuration exercises must be performed separately and supported with your own evidence.

## 1. Learning objectives

After studying this chapter and completing the labs, you should be able to:

- Explain why DNS and DHCP are foundational services in enterprise networks.
- Explain DHCP address allocation, lease renewal, DORA, relay agents and scope options.
- Identify DHCP Discover, Offer, Request and Acknowledgment messages.
- Explain DNS namespace hierarchy, zones, authoritative servers, recursive resolvers and caching.
- Distinguish A, AAAA, CNAME, MX, NS, PTR, TXT and SOA records.
- Explain recursive and iterative DNS resolution and the effect of TTL.
- Read the relevant DNS and DHCP fields in packet captures.
- Identify common misconfigurations and security weaknesses.
- Explain how DNS and DHCP telemetry supports VAPT reconnaissance and SOC investigations.

## 2. Why these services matter

A device joining an IP network needs configuration such as an IP address, subnet mask/prefix, default gateway and often DNS resolver addresses. DHCP can provide this configuration automatically.

Users and applications generally prefer names such as `portal.example.test` rather than remembering IP addresses. DNS translates names into records containing addresses and other service information.

A simplified startup and access sequence:

1. A client connects to a network.
2. The client obtains network configuration through static configuration or DHCP.
3. The client needs to reach a service by name.
4. The client asks its configured DNS resolver to resolve that name.
5. The resolver returns a cached or newly obtained answer.
6. The client uses the resulting IP address to communicate with the service.

DHCP does not resolve names. DNS does not allocate client IP leases. They are separate services that commonly work together.

## 3. DHCP — Dynamic Host Configuration Protocol

DHCP for IPv4 is defined by RFC 2131. It allows a DHCP server to lease network configuration to clients.

### 3.1 DHCP allocation information

A typical IPv4 DHCP scope can provide:

| Option / setting | Purpose | Example for a lab |
|---|---|---|
| Address pool | Addresses available for leases | 192.168.10.100–192.168.10.199 |
| Subnet mask | Identifies network/host boundary | 255.255.255.0 |
| Default gateway (Option 3) | Router used for off-subnet traffic | 192.168.10.1 |
| DNS servers (Option 6) | Resolver addresses | 192.168.10.10 |
| Domain name (Option 15) | Client DNS domain suffix | corp.example.test |
| Lease time | Duration of address lease | 8 hours (example) |
| Exclusions/reservations | Addresses withheld or assigned predictably | Router, servers, printers |

Use documentation-only example ranges in a lab and choose a consistent subnet plan. Never duplicate a production network's address pool.

### 3.2 DORA — DHCP four-message exchange

The common DHCP initial allocation process is called DORA:

1. **Discover:** A client without a lease broadcasts to locate DHCP servers. A typical initial IPv4 client packet uses source `0.0.0.0`, destination `255.255.255.255`, UDP source port 68 and destination port 67.
2. **Offer:** A DHCP server offers an address and configuration options.
3. **Request:** The client broadcasts a request indicating which offer it accepts. This also informs other responding servers that their offers were not selected.
4. **Acknowledgment (ACK):** The selected server confirms the lease and configuration.

DHCP uses UDP: server port 67 and client port 68. The exact packet fields and flags depend on client state and network conditions.

### 3.3 Lease lifecycle and renewal

A DHCP address is normally leased for a finite duration.

- At **T1** (commonly 50% of the lease duration), the client attempts renewal with the original server, usually by unicast.
- At **T2** (commonly 87.5%), if renewal has not succeeded, the client enters rebinding and may broadcast to any available DHCP server.
- If the lease expires without renewal, the client must stop using the leased address and obtain valid configuration again.

T1 and T2 defaults are commonly used values, but server/client implementations and DHCP options can vary.

### 3.4 DHCP relay

DHCP broadcasts normally do not cross IP routers. A DHCP relay agent forwards client DHCP messages to a DHCP server on another subnet and can insert gateway/relay information (commonly `giaddr`) so the server can select the correct scope.

A relay is needed when clients and the DHCP server are on different IP subnets and the network is designed to centralise DHCP service.

### 3.5 DHCP reservations, exclusions and conflict handling

- **Exclusion:** prevents an address range from being dynamically leased.
- **Reservation:** associates a client identifier or MAC-based identity (implementation-dependent) with a predictable address.
- **Lease:** time-limited assignment.
- **Conflict detection:** servers and clients may use checks such as ARP probing or client conflict messages, depending on implementation.

A reservation is not the same as configuring a static address directly on the endpoint.

## 4. DNS — Domain Name System

DNS is a distributed, hierarchical naming system. DNS commonly uses UDP port 53 for ordinary queries and TCP port 53 when needed, including many zone transfers and responses that require TCP. DNS over TLS and DNS over HTTPS use different transport ports and security properties.

### 4.1 DNS hierarchy

A name such as `www.example.com.` is read from right to left in the DNS hierarchy:

- Root (`.`)
- Top-level domain (`com`)
- Second-level domain (`example`)
- Host/subdomain label (`www`)

The trailing dot represents the DNS root. It is often omitted in user interfaces.

### 4.2 Resolver roles

- **Stub resolver:** client-side component that sends queries to a configured recursive resolver.
- **Recursive resolver:** performs resolution on behalf of the client and returns a final answer or error.
- **Root server:** directs the resolver toward the appropriate TLD name servers.
- **TLD name server:** directs the resolver toward the domain's authoritative name servers.
- **Authoritative name server:** provides authoritative records for the zone.

A recursive lookup may follow this simplified sequence:

1. Client asks its recursive resolver for `www.example.com A`.
2. If not cached, resolver queries a root server.
3. Root refers the resolver to `.com` name servers.
4. TLD server refers it to the authoritative name servers for `example.com`.
5. Authoritative server returns the requested record or a relevant response.
6. Resolver caches the answer according to its TTL and responds to the client.

Real DNS resolution can involve referrals, glue records, CNAME chasing, DNSSEC validation, negative caching and other details.

### 4.3 Common DNS record types

| Record | Purpose | Example |
|---|---|---|
| A | Hostname to IPv4 address | `app.example.test → 192.0.2.20` |
| AAAA | Hostname to IPv6 address | `app.example.test → 2001:db8::20` |
| CNAME | Alias to another canonical name | `www → web01.example.test` |
| MX | Mail exchanger and preference | `example.test → mail.example.test` |
| NS | Name servers for a zone | `example.test → ns1.example.test` |
| PTR | Reverse lookup, address to name | `192.0.2.20 → app.example.test` |
| TXT | Text data, often verification or email policy | SPF / domain verification data |
| SOA | Zone authority and operational parameters | Primary server, serial, timers |

A CNAME cannot coexist with other ordinary data at the same owner name in standard DNS usage. MX records point to hostnames, not directly to IP addresses. TXT records can contain many kinds of text and should not be assumed to be SPF records.

### 4.4 TTL and caching

TTL (Time To Live) controls how long a DNS answer may be cached. A resolver can answer from cache while the record's remaining TTL is positive. After expiry, it may need to resolve again.

- Short TTL: changes can propagate through caches sooner, but can increase query volume.
- Long TTL: reduces repeated lookups, but cached changes may take longer to age out.
- Negative caching: certain negative responses can also be cached according to DNS rules and SOA parameters.

Changing an authoritative record does not instantly flush every resolver cache.

### 4.5 Forward and reverse lookup

- Forward lookup: name to address, commonly A or AAAA.
- Reverse lookup: address to name, commonly PTR under `in-addr.arpa` for IPv4 or `ip6.arpa` for IPv6.

Reverse DNS is useful for operations and logging, but a PTR result is not cryptographic proof of a host's identity.

## 5. DNS and DHCP packet details

### DHCP packet fields worth recognising

- `op`, `htype`, `hlen`, `hops`
- Transaction ID (`xid`)
- Client hardware address (`chaddr`)
- `ciaddr`, `yiaddr`, `siaddr`, `giaddr`
- DHCP magic cookie and options
- Message type option 53
- Requested IP option 50
- Lease time option 51
- Server identifier option 54
- Router option 3 and DNS server option 6

### DNS message fields worth recognising

- Transaction ID
- Flags: QR, opcode, AA, TC, RD, RA, AD, CD and response code
- Question count, answer count, authority count and additional count
- Question name, query type and query class
- Resource record name, type, class, TTL, RDLENGTH and RDATA

## 6. DHCP security considerations

| Risk | What can happen | Defensive measures |
|---|---|---|
| Rogue DHCP server | Clients receive attacker-controlled gateway or DNS settings | DHCP snooping, trusted server ports, switch controls and monitoring |
| DHCP starvation | Lease pool can be exhausted | Port security/NAC, rate limits, DHCP snooping, alerting and scope monitoring |
| Misconfigured scope | Wrong subnet, gateway or DNS options disrupt clients | Change control, scope review, monitoring and configuration backups |
| Unauthorised relay | DHCP messages are relayed from unintended networks | Restrict relay configuration and validate helper addresses |
| Lease exhaustion | Legitimate devices fail to obtain addresses | Capacity planning, lease monitoring and incident response |

DHCP snooping is commonly enforced at the switch layer. Mark only legitimate DHCP server-facing paths as trusted. Incorrect trust configuration can interrupt address allocation.

## 7. DNS security considerations

| Risk | What can happen | Defensive measures |
|---|---|---|
| DNS spoofing/cache poisoning | Clients may receive forged DNS data | DNSSEC validation, resolver hardening, source-port/randomisation protections and monitoring |
| DNS tunnelling | DNS queries/responses can be abused as a covert channel | DNS analytics, egress controls, anomaly detection and approved resolver enforcement |
| Domain generation / suspicious domains | Malware may query unusual or algorithmically generated names | Threat intelligence, query analytics and endpoint correlation |
| DNS amplification abuse | Open resolvers may be abused in reflection attacks | Restrict recursion, rate limiting and resolver access controls |
| Dangling DNS / subdomain takeover | A record points to an unclaimed external resource | Continuous DNS inventory and ownership validation |
| Zone transfer exposure | Unauthorised parties may retrieve zone contents | Restrict AXFR/IXFR to authorised secondary servers |
| Misconfigured records | Traffic or mail can be misdirected | Review record ownership, TTL, MX, SPF, DKIM and DMARC settings |

DNSSEC provides data-origin authentication and integrity for signed DNS data when validation is correctly performed. It does not encrypt DNS queries or hide the queried domain.

## 8. Practical lab A — DHCP DORA in Cisco Packet Tracer

### Topology

```text
PC-A ----\
PC-B ----- [SW1] ---- [Router / DHCP Server]
PC-C ----/
```

For a basic Packet Tracer exercise, use a router as the DHCP server. Device models and command support can vary.

### Example addressing plan

| Device / role | Address |
|---|---|
| LAN gateway | 192.168.10.1/24 |
| DHCP pool | 192.168.10.100–192.168.10.199 |
| DNS server (lab example) | 192.168.10.10 |
| Client PCs | DHCP |

### Example Cisco IOS DHCP configuration

```text
enable
configure terminal
interface gigabitEthernet 0/0
 ip address 192.168.10.1 255.255.255.0
 no shutdown
exit

ip dhcp excluded-address 192.168.10.1 192.168.10.99
ip dhcp pool USERS-LAN
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 192.168.10.10
 domain-name corp.example.test
end

show ip dhcp pool
show ip dhcp binding
show ip dhcp server statistics
```

Configure the client PCs for DHCP. In Simulation Mode, filter for DHCP and observe Discover, Offer, Request and ACK. Record the actual lease and options displayed.

## 9. Practical lab B — DHCP relay

Build two client VLANs/subnets and place the DHCP server in a different subnet. Configure the router's client-facing interface with the appropriate DHCP relay/helper address (Cisco IOS commonly uses `ip helper-address`).

Example only:

```text
interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 ip helper-address 192.168.100.10
```

The command belongs on the Layer 3 interface receiving client broadcasts. Confirm routing exists between relay and server and that the server has a matching scope. Packet Tracer support depends on device model.

## 10. Practical lab C — DNS records and resolution

1. Add a DNS server in Packet Tracer (or use a controlled local DNS service in a VM).
2. Configure its IP address and enable DNS service.
3. Create an A record such as `web.corp.example.test → 192.168.10.20`.
4. Configure clients with the DNS server address.
5. Test name resolution from a client.
6. Add an alias record if supported by the simulator and test again.
7. Capture DNS traffic and inspect the query name, type, transaction ID and response.

Useful client commands:

```text
ipconfig /all
ipconfig /release
ipconfig /renew
ipconfig /flushdns
nslookup web.corp.example.test
nslookup -type=MX example.test
```

On Linux:

```bash
ip address
ip route
resolvectl status
resolvectl query web.corp.example.test
dig A web.corp.example.test
dig AAAA web.corp.example.test
dig MX example.test
dig +trace example.com
```

Use a domain you own or a reserved lab name for your local DNS records. `example.test` is intended for testing/documentation, not public production DNS.

## 11. Practical lab D — Wireshark inspection

Capture traffic from an authorised lab interface while renewing a DHCP lease and performing DNS queries.

Useful display filters:

```text
dhcp
bootp
dns
udp.port == 67 || udp.port == 68
dns.flags.response == 0
dns.flags.response == 1
```

Inspect:

- DHCP message type sequence and transaction ID.
- Client MAC / `chaddr`.
- Offered address (`yiaddr`).
- Router and DNS server options.
- DNS query name and record type.
- DNS response code, answer records and TTL.
- UDP/TCP port and packet direction.

Wireshark versions may expose DHCP under the `dhcp` display filter or the legacy `bootp` name. If a filter is not recognised, use the protocol field shown by your installed version.

## 12. VAPT perspective

During an authorised internal assessment:

- Identify which DHCP servers and relay agents are expected.
- Review scope options for incorrect gateways, DNS resolvers and domain suffixes.
- Validate that untrusted access ports cannot provide rogue DHCP service.
- Review DNS resolver exposure and recursion policy.
- Check whether zone transfers are restricted to authorised secondaries.
- Inventory external and internal DNS records within the approved scope.
- Review stale records, dangling CNAMEs and exposed subdomains.
- Validate DNS security controls and logging.
- Check whether clients can bypass approved DNS resolvers, where policy requires central resolution.

Do not conduct DHCP starvation, rogue DHCP, cache poisoning, zone-transfer or DNS tunnelling tests against networks without explicit written authorisation, a test window and a rollback plan.

## 13. SOC perspective

| Signal | Investigation questions |
|---|---|
| Many DHCP Discover messages / lease exhaustion | Is there a faulty client, new device burst or possible starvation attempt? |
| Unexpected DHCP Offer | Which switch port and MAC address sent it? Is the server authorised? |
| Client receives unusual gateway/DNS | Did DHCP scope or lease configuration change? |
| High-volume DNS queries | Is this normal application behaviour, misconfiguration, malware or tunnelling? |
| NXDOMAIN spike | Is there a typo, broken application, DGA-like activity or reconnaissance? |
| Rare/new domain lookup | Which endpoint, user, process and destination generated it? |
| DNS query to external resolver | Does this violate the organisation's resolver policy? |
| Large or unusual TXT queries | Is there a legitimate service or possible DNS abuse? |
| Zone transfer attempt | Is the source an authorised secondary DNS server? |

Correlate DNS logs with DHCP leases, endpoint identity, switch port/NAC, firewall logs, proxy telemetry and threat intelligence. A DHCP lease helps associate an IP with a client at a particular time; it does not by itself prove a user's identity.

## 14. Troubleshooting matrix

| Symptom | Checks |
|---|---|
| Client gets `169.254.x.x` | DHCP reachability, VLAN, relay, scope exhaustion, server status |
| Client has IP but no internet | Default gateway, routing, ACL/firewall, NAT and upstream reachability |
| Client can ping IP but not hostname | DNS server option, resolver reachability, record and client cache |
| Wrong gateway or DNS assigned | DHCP scope options, reservations, rogue server, relay/scope selection |
| DNS returns old IP | TTL, resolver cache, authoritative record and negative cache |
| Some subnets cannot obtain leases | Relay/helper address, routing, server scope and DHCP snooping trust |
| DNS works intermittently | Resolver health, packet loss, upstream delegation, timeout and transport handling |

## 15. Practical evidence and results

> **Status: PLANNED — do not mark a test complete until you perform it and save evidence.**

| Test ID | Test | Expected result | Actual result | Status |
|---|---|---|---|---|
| DNS-DHCP-001 | Obtain IPv4 lease | Client receives valid address and options | Not performed | PLANNED |
| DNS-DHCP-002 | Observe DORA | Discover, Offer, Request, ACK visible | Not performed | PLANNED |
| DNS-DHCP-003 | Renew lease | Client renews valid lease | Not performed | PLANNED |
| DNS-DHCP-004 | Resolve A record | Correct IPv4 answer returned | Not performed | PLANNED |
| DNS-DHCP-005 | Inspect DNS TTL | TTL visible in response | Not performed | PLANNED |
| DNS-DHCP-006 | Test relay across subnet | Remote-scope lease obtained | Not performed | PLANNED |
| DNS-DHCP-007 | Inspect DHCP/DNS capture | Relevant protocol fields documented | Not performed | PLANNED |

Evidence checklist:

- [ ] Packet Tracer topology screenshot.
- [ ] Client `ipconfig /all` output.
- [ ] DHCP DORA packet sequence screenshot.
- [ ] Router DHCP pool and binding output.
- [ ] DNS server record configuration screenshot.
- [ ] Successful `nslookup` or `dig` output.
- [ ] Wireshark DNS query/response screenshot showing TTL.
- [ ] DHCP relay test evidence, if completed.
- [ ] Test log with date, topology, expected result, actual result and status.

## 16. Interview preparation

1. What is DHCP and why is it used?
2. Explain DORA.
3. Why does a DHCP client initially use `0.0.0.0`?
4. Which UDP ports does DHCP use?
5. What is a DHCP lease?
6. What are T1 and T2 renewal timers?
7. What is a DHCP relay agent?
8. What is the difference between a reservation and an exclusion?
9. What happens when a client cannot reach a DHCP server?
10. What is DNS and why is it hierarchical?
11. Explain recursive versus iterative DNS resolution.
12. What is the role of root, TLD and authoritative name servers?
13. Differentiate A, AAAA, CNAME, MX, NS, PTR, TXT and SOA.
14. What is DNS TTL?
15. Does DNSSEC encrypt DNS queries?
16. What is DNS cache poisoning?
17. What is DNS tunnelling?
18. How would you investigate an unexpected DHCP Offer?
19. How would you investigate a sudden increase in NXDOMAIN responses?
20. How do DHCP and DNS logs help correlate an endpoint's activity?

### Worked interview answer — Explain DORA

When a client joins an IPv4 network without a valid lease, it broadcasts a DHCP Discover to find available DHCP servers. A server responds with a DHCP Offer containing a proposed address and configuration. The client broadcasts a DHCP Request to indicate the selected offer. The chosen server sends a DHCP ACK to confirm the lease. The client can then configure its interface using the assigned address, subnet mask and supplied options such as gateway and DNS server.

## 17. Project explanation for interviews

Use this only after completing the practical labs and update it to reflect what you actually performed:

> I studied and simulated core infrastructure services, focusing on DHCP address allocation and DNS name resolution. I configured a DHCP scope, observed the DORA exchange, examined lease and option information, created DNS records and tested client name resolution. I inspected DHCP and DNS packets using Wireshark and documented how DHCP and DNS telemetry can support network troubleshooting, internal VAPT and SOC investigations.

## 18. References

- [RFC 2131 — Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131)
- [RFC 2132 — DHCP Options and BOOTP Vendor Extensions](https://www.rfc-editor.org/rfc/rfc2132)
- [RFC 1034 — Domain Names: Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034)
- [RFC 1035 — Domain Names: Implementation and Specification](https://www.rfc-editor.org/rfc/rfc1035)
- [RFC 7766 — DNS Transport over TCP](https://www.rfc-editor.org/rfc/rfc7766)
- [RFC 4033 — DNS Security Introduction and Requirements](https://www.rfc-editor.org/rfc/rfc4033)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Cisco Packet Tracer](https://www.netacad.com/courses/packet-tracer)
