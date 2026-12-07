# Final Sprint Retrospective

## Individual Reflection

**Name:** Roony Yang  
**Track:** Networking and Cloud Infrastructure

### What Went Well

Throughout this capstone, I successfully implemented horizontal pod autoscaling, a PodDisruptionBudget, NetworkPolicies, and automated infrastructure deployment. The application scaled from one to three replicas and achieved approximately three times its original throughput. During the availability drill, the application completed 99,001 requests without any failures while experiencing a pod deletion and rolling deployment.

### Challenges and Solutions

One of the biggest challenges was troubleshooting the infrastructure during the independent VM rebuild. I encountered issues with package signing keys, GitHub authentication, and application credential validation. I resolved these issues and updated the documentation to make future deployments easier and more reliable.

### What I Learned

This project helped me better understand how Kubernetes manages application availability, networking, and resource allocation. I also learned the importance of infrastructure as code, automated testing, and maintaining accurate documentation. Successfully rebuilding the environment on a separate VM demonstrated the value of reproducible infrastructure.

### Areas for Improvement

Although the application successfully handled increased traffic and pod disruptions, the infrastructure still relies on a single Kubernetes node and a single database replica. Future improvements could include a multi-node cluster, database replication, persistent monitoring storage, and more comprehensive application testing.

### Career Application

As someone pursuing a career in IT infrastructure and cybersecurity, this project gave me practical experience with system administration, network segmentation, automation, and troubleshooting. These skills will help me better understand how organizations maintain secure, reliable, and scalable infrastructure.
