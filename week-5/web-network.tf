resource "kubernetes_network_policy_v1" "web_clients" {
  metadata {
    name = "web-clients"
  }

  spec {
    pod_selector {
      match_labels = { app = "web" }
    }

    policy_types = ["Ingress"]

    ingress {
      from {
        pod_selector {
          match_labels = { access = "web-client" }
        }
      }

      from {
        namespace_selector {
          match_labels = {
            "kubernetes.io/metadata.name" = "monitoring"
          }
        }
      }

      ports {
        port     = "5000"
        protocol = "TCP"
      }
    }
  }
}
