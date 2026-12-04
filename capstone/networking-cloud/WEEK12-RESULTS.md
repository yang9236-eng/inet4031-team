# Week 12 – Autoscaling and Availability Results

## Objective

Demonstrate automatic application scaling and maintain application availability during pod deletion and a rolling deployment in a single-node k3s environment.

## Autoscaling

The Horizontal Pod Autoscaler successfully increased the web deployment from one replica to three replicas based on CPU utilization. The HPA was configured with a minimum of one replica, a maximum of three replicas, and a CPU utilization target of 50%.

The deployment also automatically scaled down when traffic decreased.

## Availability and Failure Drill

A 30-minute k6 load test generated approximately 55 requests per second, exceeding the Week 11 baseline of 18.07 requests per second by approximately 3.04 times.

During the test, one web pod was deleted and Kubernetes successfully created a replacement. After recovery, the web application was updated from image v2 to v3 through a GitHub pull request and the automated deployment gate.

All three web replicas were healthy following the update.

## Performance Results

- Total HTTP requests: 99,001
- Throughput: 55 requests per second
- HTTP failure rate: 0%
- Successful checks: 100%
- Dropped iterations: 0
- p95 response time: 17.49 ms
- Test duration: 30 minutes
- Deployment commit: 657e456

## Pod Disruption Budget

The web PDB requires at least one available web replica. At three healthy replicas, two voluntary disruptions were allowed.

The PDB helps protect availability during voluntary evictions. It does not prevent direct pod deletion, node failure, or guarantee availability during deployment-controlled rolling updates. Because this environment uses a single Kubernetes node, it does not provide node-level high availability.

## Memory Budget

Each web replica has a memory request of 64 MiB and a memory limit of 256 MiB.

- Baseline web replicas: 1
- Maximum web replicas: 3
- Additional memory requests: 2 × 64 MiB = 128 MiB
- Additional memory limits: 2 × 256 MiB = 512 MiB
- Additional memory budget: less than 768 MiB
- Remaining limit-based headroom: 256 MiB

## Conclusion

The application successfully maintained availability during pod deletion and a rolling image update. All k6 thresholds passed, demonstrating that the autoscaling and availability configurations met the tested performance and reliability objectives.
