# Functional requirements

[Project overview](../README.md) · [Product plan](PRD.md) · [Architecture](architecture.svg)

The identifiers follow the original product plan. The checks below describe expected behavior. The final column records what the reviewed implementation supports and what still needs confirmation.

## Link lifecycle

| ID    | Scenario and acceptance check                                                                                                                             | Implementation notes                                                                                                                                                     |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-01 | A guest or signed-in user submits a valid destination and receives HTTP 201 with a unique short code. Missing or non-string destinations return 400.      | The URL model enforces unique short codes. Verify invalid destination schemes separately.                                                                                |
| FR-02 | A user registers, accesses their session, logs out and sees an anonymous session. A valid login restores access.                                          | Registration signs the user in. Google sign-in also sets the session cookie. Production cookies use Secure and HttpOnly.                                                 |
| FR-03 | Only signed-in users can request aliases. Duplicate and reserved aliases must be rejected.                                                                | The controller accepts customAlias. Check reserved names and guest restrictions against the URL service.                                                                 |
| FR-04 | Guest links should expire after seven days. Registered users should be able to choose an expiry or leave it unset.                                        | Redirects check expiresAt. The reviewed create controller does not pass a custom expiry and the shown routes have no expiry editor. Verify the guest default separately. |
| FR-05 | An owner can list, inspect, disable, reactivate and delete links. Another account must be denied access. Guests can delete a link with its private token. | Guest deletion requires X-Management-Token. A missing token returns 401 and malformed input returns 400. Cross-account behavior needs an ownership test.                 |
| FR-06 | A valid link returns 302 with the original destination. Unknown, expired and inactive codes must never redirect.                                          | The current redirect controller returns 404 for all three cases. The PRD proposes 410 for expired and inactive links.                                                    |
| FR-07 | The owner or a guest with the correct private token can view click history. Other callers must not see it.                                                | The analytics service returns a total, daily counts over the last seven days and up to 20 recent events with timestamps, referrers and user agents.                      |

## Reliability checks

| Scenario                  | Expected outcome                                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Duplicate delivery        | Replaying the same event ID, including concurrently, adds at most one click. A new event ID counts separately.         |
| Slow publishing           | The active lease renews. An earlier owner cannot overwrite a newer claim.                                              |
| Publishing failure        | Retries follow the configured backoff. After five unsuccessful attempts the event requires manual recovery.            |
| Concurrent manual retries | Only one request can reset a failed event to pending.                                                                  |
| Cache lock expires        | A previous token cannot delete the next owner's lock.                                                                  |
| Redis disconnects         | Redirect lookup falls back to MongoDB. Login and registration limiters return 503 while the dependency is unavailable. |
| Outbox write fails        | A valid redirect can still succeed. The click can be missing from analytics.                                           |

## Authentication rate limiting and request verification

| Requirement             | Expected behavior                                  |
| ----------------------- | -------------------------------------------------- |
| Login rate limit        | 10 requests per minute per verified IP             |
| Registration rate limit | 5 requests per 15 minutes per verified IP          |
| Google authentication   | Shares the login rate limit                        |
| Client identification   | Verified through signed Vercel proxy metadata      |
| Signature algorithm     | HMAC-SHA256                                        |
| Timestamp tolerance     | 30 seconds                                         |
| Invalid signature       | HTTP 403                                           |
| Rate limit exceeded     | HTTP 429                                           |
| Redis unavailable       | HTTP 503 for authentication requests               |
| Independent networks    | Separate rate limit keys for distinct verified IPs |

Production checks confirmed signed authentication requests,
unsigned login request rejection and distinct verified IP
identifiers across two independent networks.

## Open verification

- Compare independent networks through both ingress paths before claiming per-client rate limit isolation.
- Test the same inactive or expired link with a populated cache and with an empty cache.
- Confirm that the public short URL never contains the management token.
- Validate guest expiry and alias restrictions with end-to-end tests.
- Compare independent networks through both ingress paths before claiming per-client rate limit isolation.

The product plan also describes unique visitors, geography, device and browser breakdowns, operating systems and hourly counts. These metrics are outside the reviewed analytics response. QR codes, bulk creation, custom domains, team accounts, administration and email notifications remain future scope in the PRD.
