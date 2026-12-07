# Final QA Report

## Networking and Cloud Infrastructure

Environment: Ubuntu VirtualBox VM, single-node k3s
Application: Harborlight Logistics Status Tracker

## Acceptance Criteria

| Test | Actual Result | Status |
|---|---|---|
| Autoscaling | HPA automatically scaled web from 1 to 3 replicas during load testing. Sustained throughput reached 55 requests/sec. | PASS |
| Pod deletion and rollout | A 30-minute k6 test completed 99,001 requests with zero failures during pod deletion and the v2-to-v3 image rollout. | PASS |
| PodDisruptionBudget | Minimum available: 1. Allowed disruptions increased from 0 at one replica to 2 at three replicas. | PASS |
| NetworkPolicy | Unauthorized web access was blocked after deployment. Authorized clients and web-to-database connections remained functional. | PASS |
| Memory budget | Two additional web replicas require 512 MiB in configured limits. Including three temporary debug pods gives 704 MiB, below 768 MiB. | PASS |
| Regression testing | 3,301 health requests completed at 55.01 requests/sec with zero failures and zero dropped iterations. | PASS |
| Fresh VM rebuild | All 13 resources recreated, HTTP 200 verified, and 60-second k6 test passed. | PASS |

## Performance Results

| Metric | Week 11 Baseline | Week 12 Availability Drill | Week 13 Health Regression |
|---|---:|---:|---:|
| Requests/sec | 18.07 | 55.00 | 55.01 |
| p95 latency | 19.85 ms | 17.49 ms | 2.09 ms |
| HTTP failure rate | 0% | 0% | 0% |
| Duration | 2 minutes | 30 minutes | 60 seconds |

The Week 12 drill achieved approximately 3.04 times the
baseline throughput. The Week 13 test used the health
endpoint and is not a direct full-application latency comparison.

## Availability Drill Timeline

All times are UTC on December 4, 2026.

- 22:17:00 - Load test started.
- 22:17:44 - Web pod deletion initiated.
- 22:18:15 - Pod deletion completed.
- 22:19:06 - Replacement pod recovery verified.
- 22:22:02 - Deployment gate passed.
- 22:22:04 - OpenTofu apply started.
- 22:22:51 - Deployment completed.
- 22:23:21 - Three healthy v3 web replicas verified.
- 22:47:01 - Load test completed.

## NetworkPolicy Results

| Connection | Before | After |
|---|---|---|
| Authorized client to web | Allowed | Allowed |
| Unauthorized client to web | Allowed | Blocked |
| Unauthorized client to database | Blocked | Blocked |
| Web to database | Allowed | Allowed |
| VM host to web | Allowed | Allowed |
| Monitoring namespace to web | Not tested | Allowed |

The new web-clients policy was deployed through PR #25
and commit 9e9873c on December 6, 2026.

## Evidence

Evidence files are located in capstone/networking-cloud/evidence/.

- baseline-k6.txt
- week12-autoscale.txt
- week12-hpa-watch.txt
- week12-before-scaling.txt
- week12-after-scaling.txt
- week12-pod-deletion.txt
- week12-final-drill.txt
- week12-final-rollout-watch.txt
- week12-rollout-result.txt
- week13-connectivity-before.txt
- week13-connectivity-after.txt
- week13-monitoring-test.txt
- week13-network-regression.txt
- week13-deploy-gate.txt
- week13-final-state.txt
- week13-cleanup.txt

## Limitations

The cluster runs on one Kubernetes node and cannot
tolerate complete VM or physical host failure.

The PDB protects against supported voluntary evictions,
not direct pod deletion or node failure.

PostgreSQL remains a single replica.

NetworkPolicies provide network segmentation rather
than application authentication.

Monitoring namespace connectivity was verified, but
individual Prometheus scrape targets were not evaluated
as part of the network regression test.

## Conclusion

All tested implementation acceptance criteria passed.
The application maintained availability during the
failure and rollout drill, automatically scaled under
load, and successfully restricted unauthorized network
traffic while remaining within the memory budget.

Independent VM rebuild verification passed on December 6, 2026.
