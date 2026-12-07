# Networking and Cloud Infrastructure Runbook

## 1. Environment

- Ubuntu 26.04.1 LTS on VirtualBox
- Single-node k3s Kubernetes cluster
- OpenTofu for infrastructure management
- GitHub Actions for deployment validation
- Prometheus for monitoring
- k6 for performance testing

See TOOL-VERSIONS.txt for installed versions.

## 2. Daily Health Checks

Run from the repository root:

    kubectl get nodes
    kubectl get deployments
    kubectl get pods
    kubectl get hpa,pdb
    kubectl get networkpolicy
    kubectl top pods
    free -h

Verify application health:

    WEB_IP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}')
    curl "http://$WEB_IP:8080/health"

Expected response: {"status":"ok"}

## 3. Application Access

To access the application through port forwarding:

    kubectl port-forward service/web 8080:8080

To access Prometheus:

    kubectl -n monitoring port-forward service/prometheus-server 9090:80

These commands bind to localhost by default.
Use an SSH tunnel for access from the Windows host.

## 4. Autoscaling

Check the autoscaler:

    kubectl get hpa
    kubectl describe hpa web-hpa

Watch scaling activity:

    kubectl get hpa -w

The web deployment scales between one and three replicas
with a CPU utilization target of 50%.

Run the autoscaling test:

    bash week-10/run-k6.sh capstone/networking-cloud/k6/autoscale.js autoscale

## 5. Pod Failure Recovery

Check application replicas:

    kubectl get pods -l app=web
    kubectl get pdb
    kubectl describe pdb web-pdb

During a controlled failure drill, delete only one web pod
while at least two healthy replicas are available.

    kubectl delete pod <web-pod-name>

Watch replacement activity:

    kubectl get pods -l app=web -w

Verify recovery:

    kubectl rollout status deployment/web

Do not delete database pods during the availability drill.

## 6. Deployment

All permanent infrastructure changes must be made in
week-5 and submitted through a GitHub pull request.

Validate changes:

    cd week-5
    tofu fmt -check
    tofu validate
    cd ..

After merging the pull request, monitor deployment:

    tail -f ~/deploy.log

Verify the deployed commit:

    cat ~/.deployed-commit
    git log -1 --oneline

The deployment cron job runs every two minutes.

## 7. Troubleshooting

### Application unavailable

    kubectl get pods
    kubectl describe deployment web
    kubectl logs deployment/web --tail=50
    kubectl get svc
    kubectl get endpointslices

Check readiness, container image availability,
Service endpoints, and database connectivity.

### Autoscaling not working

    kubectl top pods
    kubectl describe hpa web-hpa
    kubectl get pods -n kube-system

Check metrics availability and CPU requests.

### Network connectivity failure

    kubectl get networkpolicy
    kubectl describe networkpolicy web-clients
    kubectl describe networkpolicy db-clients

Web ingress permits approved default namespace pods
and monitoring namespace pods.

Database ingress permits web and db-exporter pods.

Do not remove security policies simply to bypass
a failed connection.

### Deployment failure

    git status
    gh run list --workflow deploy-gate.yml --limit 3
    tail -n 50 ~/deploy.log

Confirm that the local branch is main, the working tree
has no tracked changes, and the deployment gate passed.

### Memory pressure

    free -h
    kubectl top nodes
    kubectl top pods

Keep the web deployment capped at three replicas.
Do not scale the database.
Remove temporary testing pods after use.

## 8. Database Backup and Recovery

Follow week-9/README.md for backup and restore procedures.

Check backup availability:

    ls -lh ~/backups
    crontab -l

Verify backup and database health:

    ./week-9/check.sh

Restore only a verified backup selected from before
the data loss. Restoration can replace existing data.

## 9. Fresh VM Rebuild

1. Create a separate Ubuntu VirtualBox VM.
2. Install Git, GitHub CLI, Docker, k3s, OpenTofu,
   Helm, k6, and cron.
3. Configure kubeconfig and authenticate GitHub CLI.
4. Clone the project repository and check out main.
5. Create local terraform.tfvars using the example file.
6. Build and import the required v3 web image.
7. Follow the Week 7 deployment instructions.
8. Restore the Week 8 file permissions.
9. Configure the Week 9 backup schedule.
10. Verify HPA, PDB, and both NetworkPolicies.
11. Verify application health.
12. Complete a 60-second k6 regression test.

References:

- ../../week-7/README.md
- ../../week-8/README.md
- ../../week-9/README.md

Rebuild gaps and corrections will be documented in
REBUILD-GAPS.md during independent verification.

## 10. Rebuild Acceptance Checks

    kubectl get nodes
    kubectl get deployments
    kubectl get hpa,pdb
    kubectl get networkpolicy

    WEB_IP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}')
    curl "http://$WEB_IP:8080/health"

    bash week-10/run-k6.sh \
      capstone/networking-cloud/k6/network-regression.js rebuild

The rebuild passes when the node is Ready, application
deployments are healthy, HPA and PDB exist, both network
policies exist, the health endpoint returns HTTP 200,
and the k6 thresholds pass.

## 11. Known Limitations

- Single-node cluster with no node-level redundancy.
- PostgreSQL remains a single replica.
- Prometheus does not use persistent storage.
- Local OpenTofu state contains sensitive information.
- Local backups must be copied off the VM for recovery.
- NetworkPolicies do not replace application authentication.
- Independent rebuild verification passed on December 6, 2026.

## 12. Detailed Rebuild Commands

Run these commands on the fresh VM, not the original VM.

### Configure Kubernetes access

After installing k3s:

    mkdir -p ~/.kube
    sudo install -m 600 -o "$(id -u)" -g "$(id -g)" \
      /etc/rancher/k3s/k3s.yaml ~/.kube/config
    kubectl get nodes

### Authenticate and clone

    gh auth login
    gh auth setup-git
    git clone https://github.com/yang9236-eng/inet4031-team.git
    cd inet4031-team
    git switch main

### Configure application variables

    cp week-5/terraform.tfvars.example week-5/terraform.tfvars
    chmod 600 week-5/terraform.tfvars
    nano week-5/terraform.tfvars

Set postgres_user, postgres_password, postgres_db,
and flask_secret_key. Passwords and secret keys must
contain at least 16 characters.

Never commit credentials or OpenTofu state.

### Build and import the web image

    docker build -t week-4-web:v3 week-4/app
    docker save -o /tmp/week-4-web-v3.tar week-4-web:v3
    sudo k3s ctr images import /tmp/week-4-web-v3.tar
    sudo k3s ctr images list | grep week-4-web
    rm /tmp/week-4-web-v3.tar

### Deploy the application

    umask 077
    ./week-7/deploy.sh 2>&1 | tee ~/deploy.log

Verify that the gate passed and the deployment completed.
The script may wait if GitHub checks have not completed.

    cat ~/.deployed-commit
    kubectl get deployments
    kubectl get pods -n monitoring

### Protect local files

    chmod 600 week-5/terraform.tfvars
    chmod 600 week-5/terraform.tfstate*
    chmod 600 ~/deploy.log ~/.deployed-commit
    chmod g-w,o-rwx ~

### Configure scheduled operations

    mkdir -p -m 700 ~/backups
    umask 077
    touch ~/backup.log
    chmod 600 ~/backup.log
    sudo systemctl enable --now cron

Run the following once from the repository root:

    (crontab -l 2>/dev/null; echo "*/2 * * * * $PWD/week-7/deploy.sh >> $HOME/deploy.log 2>&1") | crontab -
    (crontab -l 2>/dev/null; echo "*/5 * * * * $PWD/week-9/backup.sh >> $HOME/backup.log 2>&1") | crontab -

    crontab -l

### Verify the rebuilt environment

    kubectl get nodes
    kubectl get deployments
    kubectl get hpa,pdb
    kubectl get networkpolicy
    kubectl get pods -n monitoring

    WEB_IP=$(kubectl get svc web -o jsonpath='{.spec.clusterIP}')
    curl -fsS -w '\nHTTP status: %{http_code}\n' "http://$WEB_IP:8080/health"

    bash week-10/run-k6.sh capstone/networking-cloud/k6/network-regression.js rebuild

Application data is not restored by cloning Git.
If historical data is required, follow the Week 9
backup and restore instructions using an off-VM backup.

## 13. Verified Fresh VM Installation

The independent rebuild was tested using Ubuntu 24.04.5 LTS,
4 GB of RAM, and a 40.5 GB virtual disk.

### Install system dependencies

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y git gh curl wget unzip jq docker.io cron ca-certificates gnupg openssl
sudo systemctl enable --now docker cron
sudo usermod -aG docker "$USER"
```

Log out and reconnect before using Docker.

### Install k3s

```bash
curl -sfL https://get.k3s.io | INSTALL_K3S_VERSION="v1.36.5+k3s1" sh -
```

Configure Kubernetes access using Section 12.

### Install OpenTofu

```bash
curl --proto '=https' --tlsv1.2 -fsSL https://get.opentofu.org/install-opentofu.sh -o install-opentofu.sh
chmod +x install-opentofu.sh
./install-opentofu.sh --install-method deb
```

### Install Helm

```bash
curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-4 -o get_helm.sh
chmod 700 get_helm.sh
./get_helm.sh
```

### Install k6

```bash
curl -fsSL https://dl.k6.io/key.gpg | sudo gpg --dearmor -o /usr/share/keyrings/k6-archive-keyring.gpg
sudo chmod 644 /usr/share/keyrings/k6-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt update
sudo apt install -y k6
```

### GitHub authentication

If GitHub CLI cannot open a browser, open
https://github.com/login/device on the Windows host
and complete device authentication.

### Application credentials

Generate separate secure values for the database password
and Flask secret key using:

```bash
openssl rand -hex 32
```

Enter the generated values in terraform.tfvars.
Do not commit or share these credentials.

### Rebuild verification

Continue with Section 12 to build the image, deploy
the infrastructure, and configure scheduled operations.

The independent rebuild passed with 3,301 HTTP requests,
55.01 requests per second, 1.97 ms p95 latency,
zero failed requests, and zero dropped iterations.

Both deployment and backup cron jobs were verified.

See REBUILD-GAPS.md and evidence/rebuild-tool-versions.txt
for additional details.
