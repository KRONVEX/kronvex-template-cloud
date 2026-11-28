# Amazon Web Services (AWS) — ECS Fargate + Encrypted Private RDS PostgreSQL 16 + Secrets Manager
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

variable "aws_region" {
  type    = string
  default = "eu-central-1"
}
variable "container_image" {
  type    = string
  default = "ghcr.io/kronvex/kronvex-cloud-core:1.0.0"
}
variable "db_password" {
  type      = string
  sensitive = true
}

provider "aws" {
  region = var.aws_region
}

resource "aws_secretsmanager_secret" "webhook" {
  name                    = "kronvex/cloud-core/webhook-secret"
  recovery_window_in_days = 14
}

resource "aws_db_instance" "billing_pg" {
  identifier              = "kronvex-billing-pg16"
  engine                  = "postgres"
  engine_version          = "16.4"
  instance_class          = "db.t4g.medium"
  allocated_storage       = 100
  storage_encrypted       = true
  publicly_accessible     = false
  multi_az                = true
  deletion_protection     = true
  skip_final_snapshot     = false
  final_snapshot_identifier = "kronvex-billing-pg16-final"
  backup_retention_period = 14
  username                = "kronvex_admin"
  password                = var.db_password
}

resource "aws_ecs_cluster" "main" {
  name = "kronvex-cloud-core"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "api" {
  family                   = "kronvex-cloud-core"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024"
  memory                   = "2048"

  container_definitions = jsonencode([
    {
      name      = "kronvex-api"
      image     = var.container_image
      essential = true
      portMappings = [{ containerPort = 8787, protocol = "tcp" }]
      environment = [{ name = "CLOUD_RUNTIME", value = "aws-ecs-fargate" }]
      readonlyRootFilesystem = true
      healthCheck = {
        command = ["CMD-SHELL", "wget -qO- http://127.0.0.1:8787/healthz || exit 1"]
      }
    }
  ])
}
