```mermaid
graph TB
    subgraph Internet
        User[👤 User/Browser]
        GitLab[🦊 GitLab CI/CD]
    end

    subgraph Cloudflare
        CF[☁️ Cloudflare DNS + SSL]
    end

    subgraph "AWS EC2 - K3s Cluster"
        subgraph "Master Node - 3.143.242.199"
            Traefik[🌐 Traefik Ingress]
            ArgoCD[🔄 ArgoCD]
            Prometheus[📊 Prometheus]
        end

        subgraph "Worker Node - 3.135.232.9"
            Grafana[📈 Grafana]
        end

        subgraph "Staging Namespace"
            StagingFE[Frontend Pod]
            StagingAuth[Auth API Pod]
            StagingProduct[Product API Pod]
            StagingOrder[Order API Pod]
            StagingRedis[(Redis)]
            StagingPostgres[(PostgreSQL)]
            StagingMongo[(MongoDB)]
        end

        subgraph "Production Namespace"
            ProdFE[Frontend Pods x3]
            ProdAuth[Auth API Pods x3]
            ProdProduct[Product API Pods x3]
            ProdOrder[Order API Pods x3]
            ProdRedis[(Redis)]
            ProdPostgres[(PostgreSQL)]
            ProdMongo[(MongoDB)]
        end

        HPA[🔁 Horizontal Pod Autoscaler]
    end

    subgraph "GitLab Container Registry"
        Registry[🐳 Docker Images]
    end

    User -->|HTTPS| CF
    CF -->|443| Traefik
    
    Traefik -->|Route /| ProdFE
    Traefik -->|Route /api/auth| ProdAuth
    Traefik -->|Route /api/products| ProdProduct
    Traefik -->|Route /api/orders| ProdOrder

    ProdAuth -.->|Cache| ProdRedis
    ProdProduct -.->|DB| ProdPostgres
    ProdOrder -.->|DB| ProdMongo

    GitLab -->|1. Build & Push| Registry
    GitLab -->|2. Update Git| ArgoCD
    ArgoCD -->|3. Pull Images| Registry
    ArgoCD -->|4. Deploy| ProdFE
    ArgoCD -->|4. Deploy| ProdAuth
    ArgoCD -->|4. Deploy| ProdProduct
    ArgoCD -->|4. Deploy| ProdOrder

    HPA -.->|Monitor & Scale| ProdFE
    HPA -.->|Monitor & Scale| ProdAuth
    HPA -.->|Monitor & Scale| ProdProduct
    HPA -.->|Monitor & Scale| ProdOrder

    Prometheus -->|Scrape Metrics| ProdFE
    Prometheus -->|Scrape Metrics| ProdAuth
    Prometheus -->|Scrape Metrics| ProdProduct
    Grafana -.->|Query| Prometheus

    style CF fill:#f96,stroke:#333,stroke-width:2px
    style ArgoCD fill:#9cf,stroke:#333,stroke-width:2px
    style Traefik fill:#9f9,stroke:#333,stroke-width:2px
    style Registry fill:#fc9,stroke:#333,stroke-width:2px
```
## Component Details

### Infrastructure
- **Cloud Provider:** AWS EC2
- **Kubernetes:** K3s (lightweight)
- **Nodes:** 2x t3.xlarge (4 vCPU, 16GB RAM)
- **Networking:** Cloudflare DNS + SSL/TLS termination

### CI/CD Pipeline
- **Platform:** GitLab CI/CD
- **Stages:** test → build → docker-build → docker-push → deploy-staging → deploy-production
- **Registry:** GitLab Container Registry
- **GitOps:** ArgoCD (auto-sync staging, manual production)

### Microservices
- **Auth API:** Python/FastAPI - JWT authentication, Redis session cache
- **Product API:** Java/Spring Boot - Product catalog, PostgreSQL database
- **Order API:** Node.js/Express - Order management, MongoDB database
- **Frontend:** Next.js/React - SSR web application

### Databases
- **Redis:** Session cache, rate limiting
- **PostgreSQL:** Relational data (products, inventory)
- **MongoDB:** Document store (orders, transactions)

### Networking & Routing
- **Ingress Controller:** Traefik (built-in with K3s)
- **SSL/TLS:** Cloudflare Origin Certificate
- **Domains:**
  - Production: https://cheapgazos.store
  - Staging: https://staging.cheapgazos.store

### Monitoring & Observability
- **Metrics:** Prometheus (scraping pod metrics)
- **Visualization:** Grafana dashboards
- **Autoscaling:** HPA based on CPU utilization (70% threshold)

### Deployment Strategy
- **Staging:** Auto-sync on Git push (continuous deployment)
- **Production:** Manual sync (controlled releases)
- **Rolling Updates:** Zero-downtime deployments
- **Image Strategy:** pullPolicy: Always (ensures latest images)

## Traffic Flow

1. **User Request:** Browser → Cloudflare (SSL termination)
2. **Ingress:** Cloudflare → Traefik (path-based routing)
3. **Service Routing:** Traefik → Kubernetes Services (ClusterIP)
4. **Pod Processing:** Service → Pod (load-balanced)
5. **Database Access:** Pod → StatefulSet database
6. **Response:** Pod → Service → Traefik → Cloudflare → User

## CI/CD Flow

1. **Code Push:** Developer commits to GitLab main branch
2. **Pipeline Trigger:** GitLab CI/CD starts 6-stage pipeline
3. **Build & Test:** Application build, unit tests
4. **Docker Build:** Multi-arch container images
5. **Registry Push:** Images pushed with commit SHA + latest tags
6. **GitOps Sync:**
   - Staging: ArgoCD auto-detects changes, pulls images, updates pods
   - Production: Manual sync approval required
7. **Health Check:** Kubernetes readiness/liveness probes
8. **Monitoring:** Prometheus scrapes new pod metrics

## Security

- **SSL/TLS:** Cloudflare Full (strict) mode with Origin Certificate
- **Secrets Management:** Kubernetes secrets for registry authentication
- **Network Policies:** Namespace isolation (staging/production)
- **Image Security:** Private GitLab Container Registry
- **RBAC:** ArgoCD role-based access control

## Scalability

- **Horizontal Pod Autoscaler:** CPU-based scaling (2-6 replicas)
- **Database Persistence:** StatefulSets with persistent volumes
- **Load Balancing:** Kubernetes Service load balancing
- **Resource Limits:** CPU/memory limits per pod