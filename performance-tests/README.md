# url-shortner performance tests

Local benchmarks · 18 December 2026

**Analytics caught up with a burst of 30 redirects in 9 seconds after batching, down from 52 seconds.** Separately, the HTTP stress test averaged 7,294 requests/s on `GET /health`. The health route skips redirect lookup, rate limiting and analytics writes.

## Environment

Ubuntu on an Intel Core i3-1115G4 with 4 logical CPUs, 6.9 GiB RAM and 4 GiB swap. Grafana k6 v2.4.0 ran on the same laptop as Nginx 1.28.3, Node.js v24.19.0 and Docker-hosted Redis. MongoDB ran on Atlas. Nginx listened on port 8000 and proxied to Express instances on ports 8001–8003.

## HTTP benchmarks

All runs targeted `http://localhost:8000/health`. Every status check returned HTTP 200 and k6 recorded zero failed requests. The thresholds required 100% successful checks, fewer than 1% failed requests and p95 below 200 ms.

| Run                    | Virtual users |  Time | Requests | Requests/s | Mean ms | p95 ms | p99 ms |
| ---------------------- | ------------: | ----: | -------: | ---------: | ------: | -----: | -----: |
| Paced baseline         |            10 |  30 s |      300 |       9.98 |    1.53 |   3.15 |  11.74 |
| One backend            |            50 |  30 s |  224,701 |   7,485.74 |    6.61 |   9.19 |  12.88 |
| Three backends         |            50 |  30 s |  231,500 |   7,714.89 |    6.35 |  15.80 |  24.41 |
| Stress, three backends |         1–100 | 110 s |  802,288 |   7,293.51 |    6.71 |  22.09 |  32.44 |

The baseline sleeps one second per iteration. The two fixed 50-user runs have no sleep. Three backends delivered 3.06% more requests/s in this pair of runs, while p95 increased from 9.19 to 15.80 ms. Repeated trials would help distinguish a small throughput difference from run-to-run variation.

The stress test ramped through 10, 25, 50, 75 and 100 users, held 100 for 15 seconds, then ramped down. Its statistics cover the entire run. Peak-stage throughput and the breaking point remain unknown.

## Redirect latency

For each of 10 pairs, the test removed only the dedicated test URL's Redis key, requested the short URL, checked that the key existed, then requested it again. All 20 responses returned HTTP 302. curl measured total time without following the redirect.

| Request             | Mean ms | Median ms | Maximum ms |
| ------------------- | ------: | --------: | ---------: |
| First, key absent   |  122.68 |     90.74 |     238.41 |
| Repeat, key present |  111.70 |     44.30 |     611.73 |

The repeat request was faster in 9 of 10 pairs. Median latency fell by 51.2%. One 611.73 ms repeat raised the mean. Its cause remains unknown.

In a separate instrumented run, nine requests with sub-millisecond lookups averaged 0.51 ms for lookup and 82.53 ms for outbox persistence. The controller awaited the MongoDB write before sending the redirect. Publisher batching targets the later analytics processing stage.

## Analytics catch-up time

Three publishers polled every five seconds. Each previously claimed one event per poll. Each now runs up to ten concurrent atomic claims and waits for the batch to settle. Workers process the queued analytics jobs.

| Configuration                  | Click count | Time until observed | Burst average |
| ------------------------------ | ----------: | ------------------: | ------------: |
| One claim per publisher        |      0 → 30 |                52 s | 0.58 events/s |
| Up to ten claims per publisher |     31 → 61 |                 9 s | 3.33 events/s |

A single regression click separated the runs. The observed completion time fell by 82.7%. Analytics polling changed from roughly two seconds to one second, so both times are approximate. These are single-burst measurements. Sustained queue capacity remains unmeasured.

For this URL, the final checks found 61 published outbox records, 61 click records, 61 distinct click event IDs and a URL counter of 61.

## Resource pressure and recovery

During load, vmstat showed up to 12 runnable tasks on four logical CPUs and as little as 3% CPU idle. k6 shared CPU time with the servers. The measurements cannot isolate an application-only CPU limit.

Afterward, CPU idle returned to 87–97% and the five interval samples showed zero runnable tasks and no swap-out. Available memory was 1.4 GiB versus 1.7 GiB before the run. A single health check on each port from 8000 through 8003 returned HTTP 200 in under 1 ms. Long-term memory behavior remains untested.

## Reproduce locally

Start the project dependencies and backends. Check the active Nginx upstreams before each run. From the repository root, run the following commands one at a time.

```bash
cd performance-tests
curl -i http://localhost:8000/health
k6 run baseline.js
# Configure one active Nginx upstream for this run.
k6 run scaling.js
# Restore all three upstreams and verify traffic distribution.
k6 run scaling.js
k6 run stress.js
```

Monitor the host in separate terminals with `vmstat 2` and `top -d 2`. After the run, check `vmstat 2 6`, `free -h` and each health endpoint.

The redirect and analytics measurements used separate manual tests. For a repeat, use a dedicated test URL and an empty pending queue. Record the initial count, start the timer, issue 30 concurrent GET requests without following redirects, verify all 30 return 302 and poll the authorized analytics endpoint until the count increases by exactly 30. Keep the polling interval identical across runs and record any HTTP 429 responses separately. Keep management tokens out of logs and version control.
