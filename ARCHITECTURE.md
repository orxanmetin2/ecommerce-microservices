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