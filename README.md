# 🛒 E-Commerce Microservices Platform

A production-ready e-commerce platform built with microservices architecture, Kubernetes, GitOps, and complete CI/CD automation.

[![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)](./ARCHITECTURE.md)
[![K3s](https://img.shields.io/badge/Kubernetes-K3s-326CE5)](https://k3s.io/)
[![GitOps](https://img.shields.io/badge/GitOps-ArgoCD-EF7B4D)](https://argo-cd.readthedocs.io/)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitLab-FC6D26)](https://gitlab.com/)

##  Live Demo

- **Production:** https://cheapgazos.store
- **Staging:** https://staging.cheapgazos.store
- **ArgoCD:** https://3.143.242.199:30353 (admin / q3tYGrynEAr8VVz8)
- **Grafana:** http://3.143.242.199:30300

##  Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Deployment](#-deployment)
- [Monitoring](#-monitoring)
- [Troubleshooting](#-troubleshooting)

## Features

### Application Features
-  JWT-based authentication with Redis session management
-  Product catalog with PostgreSQL database
-  Order management with MongoDB
-  Server-side rendered frontend (Next.js)

### DevOps Features
-  **GitOps:** ArgoCD for declarative deployments
-  **CI/CD:** 6-stage automated pipeline (test → build → deploy)
-  **Autoscaling:** HPA based on CPU metrics
-  **Monitoring:** Prometheus + Grafana dashboards
-  **SSL/TLS:** Cloudflare integration with origin certificates
-  **Ingress:** Traefik for path-based routing
-  **Containerization:** Multi-stage Docker builds
-  **Orchestration:** K3s Kubernetes cluster

##  Architecture

![Architecture Diagram](./ARCHITECTURE.md)

### Infrastructure
- **Cloud:** AWS EC2 (2x t3.xlarge instances)
- **Kubernetes:** K3s lightweight distribution
- **Networking:** Cloudflare DNS + SSL termination
- **Storage:** Local-path-provisioner for persistent volumes

### Microservices
| Service | Technology | Database | Port |
|---------|-----------|----------|------|
| Auth API | Python/FastAPI | Redis | 8000 |
| Product API | Java/Spring Boot | PostgreSQL | 8080 |
| Order API | Node.js/Express | MongoDB | 8001 |
| Frontend | Next.js/React | - | 3000 |

### Environments
- **Staging:** Single replica, auto-sync, development testing
- **Production:** 3 replicas, manual sync, HA configuration

## 🛠️ Tech Stack

**Backend:**
- Python 3.11 (FastAPI)
- Java 17 (Spring Boot)
- Node.js 18 (Express)

**Frontend:**
- Next.js 14
- React 18
- Tailwind CSS

**Infrastructure:**
- Kubernetes (K3s)
- Docker
- ArgoCD
- Traefik
- Helm

**CI/CD:**
- GitLab CI/CD
- GitLab Container Registry

**Monitoring:**
- Prometheus
- Grafana

**Databases:**
- Redis 7
- PostgreSQL 15
- MongoDB 7

##  Quick Start

### Prerequisites
- AWS Account
- GitLab Account
- Cloudflare Account
- kubectl CLI
- helm CLI

### 1. Infrastructure Setup
```bash
# Launch 2x EC2 instances (Ubuntu 24.04, t3.xlarge)
# Security group: Allow ports 22, 80, 443, 6443, 30000-32767

# On Master Node:
curl -sfL https://get.k3s.io | sh -
sudo cat /var/lib/rancher/k3s/server/node-token  # Save this token

# On Worker Node:
curl -sfL https://get.k3s.io | K3S_URL=https://MASTER_IP:6443 K3S_TOKEN=<token> sh -
```

### 2. ArgoCD Installation
```bash
# Create namespace
kubectl create namespace argocd

# Install ArgoCD
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Expose ArgoCD (NodePort)
kubectl patch svc argocd-server -n argocd -p '{"spec":{"type":"NodePort"}}'

# Get initial password
kubectl get secret argocd-initial-admin-secret -n argocd -o jsonpath='{.data.password}' | base64 -d
```

### 3. GitLab CI/CD Setup
```bash
# Add CI/CD variables in GitLab:
CI_REGISTRY_USER=<gitlab-username>
CI_REGISTRY_PASSWORD=<gitlab-token>
```

### 4. Deploy Applications
```bash
# Create namespaces
kubectl create namespace staging
kubectl create namespace production

# Create image pull secrets
kubectl create secret docker-registry gitlab-registry \
  --docker-server=registry.gitlab.com \
  --docker-username=<username> \
  --docker-password=<token> \
  -n staging

kubectl create secret docker-registry gitlab-registry \
  --docker-server=registry.gitlab.com \
  --docker-username=<username> \
  --docker-password=<token> \
  -n production

# ArgoCD will auto-deploy on Git push
```

### 5. Cloudflare SSL Setup
```bash
# 1. Add domain to Cloudflare
# 2. Update nameservers at registrar
# 3. Create Origin Certificate
# 4. Create Kubernetes secrets:

kubectl create secret tls cheapgazos-tls \
  --cert=origin-cert.pem \
  --key=origin-key.pem \
  -n staging

kubectl create secret tls cheapgazos-tls \
  --cert=origin-cert.pem \
  --key=origin-key.pem \
  -n production
```

##  Project Structure
```
ecommerce-microservices/
├── auth-api/              # Python FastAPI authentication service
│   ├── Dockerfile
│   └── requirements.txt
├── product-api/           # Java Spring Boot product catalog
│   ├── Dockerfile
│   └── pom.xml
├── order-api/             # Node.js Express order service
│   ├── Dockerfile
│   └── package.json
├── frontend/              # Next.js React frontend
│   ├── Dockerfile
│   └── package.json
├── helm/ecommerce/        # Helm chart
│   ├── Chart.yaml
│   ├── values.yaml
│   ├── values-staging.yaml
│   ├── values-production.yaml
│   └── templates/
├── .gitlab-ci.yml         # CI/CD pipeline
├── ARCHITECTURE.md        # Architecture documentation
└── README.md              # This file
```

##  CI/CD Pipeline

### Pipeline Stages
```yaml
stages:
  - test          # Unit tests, linting
  - build         # Application build
  - docker-build  # Container image build
  - docker-push   # Push to GitLab registry
  - deploy-staging    # Auto-deploy to staging
  - deploy-production # Manual deploy to production
```

### Image Tagging Strategy
- `latest` - Always points to latest build
- `$CI_COMMIT_SHORT_SHA` - Immutable commit-based tag

### Deployment Flow

1. **Developer** pushes code to `main` branch
2. **GitLab CI** runs 6-stage pipeline
3. **Docker images** built and pushed to registry
4. **ArgoCD** (staging) auto-syncs and deploys
5. **Manual approval** required for production
6. **HPA** scales pods based on CPU metrics

##  Monitoring

### Prometheus Metrics
- Pod CPU/Memory usage
- Request rate and latency
- Database connections
- Custom application metrics

### Grafana Dashboards
- Kubernetes cluster overview
- Pod resource usage
- Application performance
- Database metrics

**Access:** http://3.143.242.199:30300

##  Troubleshooting

### Common Issues

**Pods stuck in ImagePullBackOff:**
```bash
# Check image pull secrets
kubectl get secrets -n production
kubectl describe pod <pod-name> -n production
```

**ArgoCD out of sync:**
```bash
# Hard refresh
kubectl patch application ecommerce-production -n argocd \
  --type merge -p '{"metadata":{"annotations":{"argocd.argoproj.io/refresh":"hard"}}}'
```

**SSL certificate issues:**
```bash
# Verify secret exists
kubectl get secret cheapgazos-tls -n production
kubectl describe ingress ecommerce-ingress -n production
```

**HPA not scaling:**
```bash
# Check metrics-server
kubectl get pods -n kube-system | grep metrics
kubectl top nodes
kubectl top pods -n production
```

##  Configuration

### Environment Variables

**Staging:**
- `NEXT_PUBLIC_AUTH_API=https://staging.cheapgazos.store/api/auth`
- `NEXT_PUBLIC_PRODUCT_API=https://staging.cheapgazos.store/api/products`
- `NEXT_PUBLIC_ORDER_API=https://staging.cheapgazos.store/api/orders`

**Production:**
- `NEXT_PUBLIC_AUTH_API=https://cheapgazos.store/api/auth`
- `NEXT_PUBLIC_PRODUCT_API=https://cheapgazos.store/api/products`
- `NEXT_PUBLIC_ORDER_API=https://cheapgazos.store/api/orders`

### Resource Limits

**Staging:** 1 replica per service, minimal resources
**Production:** 3 replicas, HA configuration

| Service | CPU Request | CPU Limit | Memory Request | Memory Limit |
|---------|------------|-----------|----------------|--------------|
| Auth API | 250m | 500m | 256Mi | 512Mi |
| Product API | 500m | 1000m | 512Mi | 1Gi |
| Order API | 250m | 500m | 256Mi | 512Mi |
| Frontend | 250m | 500m | 256Mi | 512Mi |

##  Security

- **Network Policies:** Namespace isolation
- **RBAC:** Role-based access control
- **Secrets:** Kubernetes secrets for sensitive data
- **Image Security:** Private registry with authentication
- **SSL/TLS:** End-to-end encryption
- **Pod Security:** Non-root containers

##  Additional Resources

- [Architecture Details](./ARCHITECTURE.md)
- [ArgoCD Documentation](https://argo-cd.readthedocs.io/)
- [K3s Documentation](https://docs.k3s.io/)
- [Helm Charts](./helm/ecommerce/)

##  Team

**DevOps Engineer:** Orkhan Guliyev

##  License

This project is for educational and portfolio purposes.

---

**  Star this repo if you find it helpful!**