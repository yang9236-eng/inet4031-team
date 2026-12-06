# Networking and Cloud Infrastructure

## Architecture Overview

The Harborlight Logistics status tracker runs on a single-node
k3s Kubernetes cluster hosted on an Ubuntu VirtualBox VM.
OpenTofu manages the application infrastructure, while GitHub
and the Deploy gate control infrastructure changes.

## Architecture Diagram

    Windows Host
         |
    Ubuntu VirtualBox VM
         |
         | k6 load testing
         v
    Web Service (TCP 8080)
         |
    web-clients NetworkPolicy
         |
    Flask Web Pods (TCP 5000)
    HPA: 1-3 replicas
    PDB: minimum 1 available
         |
         v
    Database Service (TCP 5432)
         |
    db-clients NetworkPolicy
         |
    PostgreSQL Pod (1 replica)
         |
    Persistent Volume Claim

    Monitoring:
    Prometheus
    Node Exporter
    Kube State Metrics
    Database Exporter

## Request Path

1. k6 runs on the Ubuntu VM and sends HTTP requests to the
   web Service at 10.43.229.24:8080.
2. The web Service routes traffic to a ready Flask pod
   through its EndpointSlice on TCP port 5000.
3. The web-clients NetworkPolicy restricts pod ingress to
   approved clients and the monitoring namespace.
4. For requests requiring database access, Flask connects
   to db.default.svc.cluster.local on TCP port 5432.
5. The database Service routes the connection to the
   PostgreSQL pod through its EndpointSlice.
6. The db-clients NetworkPolicy allows database connections
   from web and db-exporter pods.
7. PostgreSQL returns the requested data to Flask.
8. Flask returns the HTTP response to the client.

The web Service DNS name is web.default.svc.cluster.local.
The database exporter Service uses TCP port 9187.

## Autoscaling

The web HorizontalPodAutoscaler targets 50% CPU utilization
with a minimum of one replica and a maximum of three replicas.

Each web container has:
- CPU request: 50m
- CPU limit: 500m
- Memory request: 64 MiB
- Memory limit: 256 MiB

The database remains at one replica.

## Availability

The web PodDisruptionBudget requires at least one available
replica during supported voluntary disruptions.

The rolling update configuration allows one unavailable
replica and zero surge replicas to control memory usage.

The web deployment uses readiness checks to prevent
unready pods from receiving Service traffic.

The single-node architecture does not protect against
complete VM or physical host failure. The PDB also does
not prevent direct pod deletion or guarantee availability
during a deployment rollout.

## Network Security

The db-clients policy allows PostgreSQL ingress from web
and db-exporter pods on TCP port 5432.

The web-clients policy allows ingress to web pods on TCP
port 5000 from:
- Pods labeled access=web-client in the default namespace.
- Pods in the monitoring namespace.

The policies restrict ingress but do not restrict egress.
They provide network segmentation rather than user
authentication.

Before and after testing confirmed that unauthorized pods
lost access to the web application while approved clients,
monitoring namespace clients, and the VM host retained access.

## Performance Results

Week 11 baseline:
- 18.07 requests per second
- p95 latency: 19.85 ms
- Zero failed requests

Week 12 availability drill:
- 55 requests per second
- 99,001 requests
- p95 latency: 17.49 ms
- Zero failed requests during pod deletion and image rollout

Week 13 health endpoint regression:
- 55.01 requests per second
- 3,301 requests
- p95 latency: 2.09 ms
- Zero failed requests
- Zero dropped iterations

The Week 13 test used the health endpoint and is not a
direct comparison of full application response latency.

## Memory Budget

The baseline web memory limit is 256 MiB.

Two additional web replicas add a maximum configured
memory limit of 512 MiB.

Three temporary testing pods added a combined limit of
192 MiB during network testing.

Maximum combined additional configured memory:
512 + 192 = 704 MiB.

This remains below the 768 MiB additional memory budget.
All temporary testing pods were removed after testing.

## Deployment Workflow

1. Create a Git branch.
2. Modify the OpenTofu configuration.
3. Run tofu fmt and tofu validate.
4. Commit and push the changes.
5. Create a pull request.
6. Pass the Deploy gate checks.
7. Merge into main.
8. Allow the scheduled deployment script to apply changes.
9. Verify the deployed resources and save test evidence.
