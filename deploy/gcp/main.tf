# Google Cloud Platform (GCP) — Cloud Run v2 + Private Cloud SQL + Secret Manager
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
}

variable "project_id" { type = string }
variable "region" {
  type    = string
  default = "europe-west1"
}
variable "container_image" {
  type    = string
  default = "gcr.io/PROJECT_ID/kronvex-cloud-core:1.0.0"
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_secret_manager_secret" "webhook_secret" {
  secret_id = "kronvex-webhook-secret"
  replication {
    auto {}
  }
}

resource "google_sql_database_instance" "postgres" {
  name                = "kronvex-billing-pg16"
  database_version    = "POSTGRES_16"
  region              = var.region
  deletion_protection = true

  settings {
    tier              = "db-custom-2-4096"
    availability_type = "REGIONAL"
    disk_autoresize   = true

    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
    }

    ip_configuration {
      ipv4_enabled = false
      ssl_mode     = "ENCRYPTED_ONLY"
    }
  }
}

resource "google_cloud_run_v2_service" "api" {
  name     = "kronvex-cloud-core"
  location = var.region

  template {
    scaling {
      min_instance_count = 1
      max_instance_count = 20
    }

    containers {
      image = var.container_image
      ports { container_port = 8787 }

      env {
        name  = "CLOUD_RUNTIME"
        value = "gcp-cloud-run-v2"
      }

      env {
        name = "WEBHOOK_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.webhook_secret.secret_id
            version = "latest"
          }
        }
      }

      resources {
        limits = {
          cpu    = "2"
          memory = "1Gi"
        }
      }

      liveness_probe {
        http_get { path = "/healthz" }
      }
      startup_probe {
        http_get { path = "/readyz" }
      }
    }
  }
}
