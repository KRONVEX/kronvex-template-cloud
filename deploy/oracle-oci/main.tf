# Oracle Cloud Infrastructure (OCI) — Always-Free ARM Ampere A1 (4 OCPU / 24GB RAM) + Hardened VCN
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    oci = {
      source  = "oracle/oci"
      version = "~> 6.20"
    }
  }
}

variable "compartment_ocid" { type = string }
variable "region" {
  type    = string
  default = "eu-frankfurt-1"
}
variable "availability_domain" { type = string }
variable "arm_image_ocid" { type = string }
variable "ssh_public_key" { type = string }
variable "admin_cidr" {
  type        = string
  description = "Restricted operator IP CIDR for SSH management (NEVER 0.0.0.0/0)"
  default     = "203.0.113.10/32"
}

provider "oci" {
  region = var.region
}

resource "oci_core_vcn" "kronvex_vcn" {
  compartment_id = var.compartment_ocid
  cidr_blocks    = ["10.42.0.0/16"]
  display_name   = "kronvex-oci-vcn"
  dns_label      = "kronvex"
}

resource "oci_core_security_list" "web_sl" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.kronvex_vcn.id
  display_name   = "kronvex-https-and-admin-sl"

  ingress_security_rules {
    protocol = "6"
    source   = "0.0.0.0/0"
    tcp_options {
      min = 443
      max = 443
    }
  }

  ingress_security_rules {
    protocol = "6"
    source   = var.admin_cidr
    tcp_options {
      min = 22
      max = 22
    }
  }
}

resource "oci_core_subnet" "app_subnet" {
  compartment_id    = var.compartment_ocid
  vcn_id            = oci_core_vcn.kronvex_vcn.id
  cidr_block        = "10.42.1.0/24"
  security_list_ids = [oci_core_security_list.web_sl.id]
  display_name      = "kronvex-app-subnet"
}

# Always-Free Eligible ARM Ampere A1 Instance (up to 4 OCPU + 24 GB RAM at $0/mo)
resource "oci_core_instance" "arm_node" {
  availability_domain = var.availability_domain
  compartment_id      = var.compartment_ocid
  display_name        = "kronvex-cloud-arm-a1"
  shape               = "VM.Standard.A1.Flex"

  shape_config {
    ocpus         = 4
    memory_in_gbs = 24
  }

  source_details {
    source_type             = "image"
    source_id               = var.arm_image_ocid
    boot_volume_size_in_gbs = 100
  }

  create_vnic_details {
    subnet_id        = oci_core_subnet.app_subnet.id
    assign_public_ip = true
  }

  metadata = {
    ssh_authorized_keys = var.ssh_public_key
  }
}
