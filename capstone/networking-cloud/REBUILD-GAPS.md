# Independent VM Rebuild

## Rebuild Status

PASS — December 6, 2026.

The capstone infrastructure was successfully rebuilt on a fresh Ubuntu VirtualBox VM without copying the original VM.

## Environment

- Hostname: inet4031-rebuild
- OS: Ubuntu 24.04.5 LTS
- RAM: 4 GB allocated
- Virtual disk: 40.5 GB
- Kubernetes: k3s v1.36.5+k3s1
- Repository commit: 6724f9d
- SSH host port: 2223

## Identified Gaps

| Problem | Resolution |
|---|---|
| k6 GPG key verification failed | Downloaded the repository signing key directly. |
| GitHub CLI could not open a browser | Completed device authentication using the Windows browser. |
| Flask secret key failed validation | Generated a secure key using OpenSSL. |
| Ubuntu version differed | Verified compatibility with Ubuntu 24.04.5 LTS. |
| Repository directory differed | Used inet4031-week02 consistently. |
| Tool versions differed | Recorded installed versions and verified compatibility. |

## Verification Results

- [x] Fresh Ubuntu VM created
- [x] Required tools installed
- [x] Repository cloned
- [x] Kubernetes node Ready
- [x] Web image built and imported
- [x] All 13 OpenTofu resources created
- [x] Prometheus deployed
- [x] Deployment cron verified
- [x] Backup cron verified
- [x] HPA and PDB verified
- [x] Both NetworkPolicies verified
- [x] Health endpoint returned HTTP 200
- [x] 60-second k6 test passed

## Performance Results

| Metric | Result |
|---|---|
| HTTP requests | 3,301 |
| Requests per second | 55.01 |
| Successful checks | 100% |
| Failed requests | 0% |
| p95 latency | 1.97 ms |
| Dropped iterations | 0 |
| Thresholds | All passed |

## Evidence

- evidence/rebuild-proof-of-life.txt
- evidence/rebuild-k6.txt
- evidence/rebuild-k6.json
- evidence/rebuild-tool-versions.txt
- evidence/rebuild-automation.txt
- evidence/rebuild-deployment.txt

## Limitations

The rebuild used a fresh database rather than restoring historical data. Prometheus persistence remains disabled. The cluster remains a single-node environment. The regression test validates the health endpoint rather than every application endpoint.

## Final Result

PASS. The independent VM rebuild successfully recreated the infrastructure and verified application health, performance, monitoring, security resources, and scheduled automation.
