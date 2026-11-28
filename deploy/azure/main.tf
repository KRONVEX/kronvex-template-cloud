# Microsoft Azure — Azure Container Apps + Private Flexible PostgreSQL + Key Vault
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {
    key_vault {
      purge_soft_delete_on_destroy = false
    }
  }
}

variable "location" {
  type    = string
  default = "westeurope"
}
variable "container_image" {
  type    = string
  default = "ghcr.io/kronvex/kronvex-cloud-core:1.0.0"
}
variable "pg_admin_password" {
  type      = string
  sensitive = true
}

resource "azurerm_resource_group" "main" {
  name     = "rg-kronvex-cloud-core"
  location = var.location
}

resource "azurerm_log_analytics_workspace" "logs" {
  name                = "law-kronvex-cloud"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
}

resource "azurerm_container_app_environment" "env" {
  name                       = "cae-kronvex-prod"
  location                   = azurerm_resource_group.main.location
  resource_group_name        = azurerm_resource_group.main.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.logs.id
}

resource "azurerm_postgresql_flexible_server" "pg" {
  name                          = "pg-kronvex-billing-prod"
  resource_group_name           = azurerm_resource_group.main.name
  location                      = azurerm_resource_group.main.location
  version                       = "16"
  administrator_login           = "kronvex_admin"
  administrator_password        = var.pg_admin_password
  sku_name                      = "GP_Standard_D2s_v3"
  storage_mb                    = 65536
  backup_retention_days         = 14
  public_network_access_enabled = false
}

resource "azurerm_container_app" "api" {
  name                         = "ca-kronvex-cloud-core"
  container_app_environment_id = azurerm_container_app_environment.env.id
  resource_group_name          = azurerm_resource_group.main.name
  revision_mode                = "Single"

  identity {
    type = "SystemAssigned"
  }

  template {
    min_replicas = 2
    max_replicas = 15

    container {
      name   = "kronvex-api"
      image  = var.container_image
      cpu    = 1.0
      memory = "2Gi"

      env {
        name  = "CLOUD_RUNTIME"
        value = "azure-container-apps"
      }

      liveness_probe {
        transport = "HTTP"
        port      = 8787
        path      = "/healthz"
      }
      readiness_probe {
        transport = "HTTP"
        port      = 8787
        path      = "/readyz"
      }
    }
  }

  ingress {
    external_enabled = true
    target_port      = 8787
    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }
}
