resource "kubernetes_pod_disruption_budget_v1" "web" {
  metadata {
    name = "web-pdb"
  }

  spec {
    min_available = "1"

    selector {
      match_labels = {
        app = "web"
      }
    }
  }
}
