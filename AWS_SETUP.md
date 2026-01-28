# AWS Setup

This document describes a pragmatic AWS setup for deploying the Flow Hub / Flyn Platform services.

## Assumptions

- You have an AWS account and permissions to create IAM, VPC, ECS, ECR, RDS, Secrets Manager, ACM, and ALB resources.
- You will not commit secrets to git. Use AWS Secrets Manager / SSM Parameter Store.

## High-level architecture (recommended)

- **Frontend**: static site (S3 + CloudFront) or a containerized SPA behind ALB.
- **Backend (NestJS)**: ECS Fargate service behind an ALB.
- **Chatwoot**: ECS Fargate service, with:
  - PostgreSQL on RDS
  - Redis (ElastiCache recommended; sidecar Redis is acceptable for quick starts)
- **Networking**: VPC with public subnets for ALB and private subnets for ECS tasks/RDS/ElastiCache.

## 1) AWS foundation

### 1.1 Create a VPC

Recommended:

- 2 public subnets (for ALB)
- 2 private subnets (for ECS tasks)
- 2 private subnets (for RDS)
- NAT Gateway for private subnets

### 1.2 Security Groups

Create security groups roughly like:

- **alb-sg**
  - Inbound: 80/443 from 0.0.0.0/0
  - Outbound: all
- **backend-sg**
  - Inbound: backend port (e.g. 3000) from **alb-sg**
  - Outbound: all
- **chatwoot-sg**
  - Inbound: chatwoot port (80) from **alb-sg**
  - Outbound: all
- **rds-sg**
  - Inbound: 5432 from **backend-sg** and/or **chatwoot-sg** (whichever needs it)
  - Outbound: all
- **redis-sg** (if using ElastiCache)
  - Inbound: 6379 from **chatwoot-sg**
  - Outbound: all

## 2) Container registry (ECR)

Create ECR repositories:

- `flyn-backend`
- `chatwoot`

Build and push images:

```bash
aws ecr get-login-password --region <AWS_REGION> | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<AWS_REGION>.amazonaws.com

# backend
docker build -t flyn-backend -f flyn-platform/backend/Dockerfile flyn-platform/backend
docker tag flyn-backend:latest <AWS_ACCOUNT_ID>.dkr.ecr.<AWS_REGION>.amazonaws.com/flyn-backend:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<AWS_REGION>.amazonaws.com/flyn-backend:latest

# chatwoot (optional if you use public chatwoot image)
```

## 3) Secrets

Store secrets in **AWS Secrets Manager**.

Examples:

- `backend/JWT_SECRET`
- `backend/FIREBASE_PROJECT_ID`
- `backend/FIREBASE_CLIENT_EMAIL`
- `backend/FIREBASE_PRIVATE_KEY`
- `chatwoot/DATABASE_URL`
- `chatwoot/SECRET_KEY_BASE`

Do **not** put any private keys in `.env.example`.

## 4) Database (RDS)

Create a PostgreSQL RDS instance:

- Engine: PostgreSQL
- Subnets: **RDS private subnets**
- Security group: **rds-sg**

Capture:

- Hostname
- Port (5432)
- Database name
- Username
- Password (store in Secrets Manager)

## 5) Redis

Preferred: ElastiCache Redis.

Quick start alternative: run Redis as a sidecar in the Chatwoot ECS task.

## 6) ECS Fargate

### 6.1 Cluster

Create an ECS cluster: `flyn-platform`.

### 6.2 Task execution role

Create an IAM role for ECS task execution:

- `AmazonECSTaskExecutionRolePolicy`
- permissions to read Secrets Manager values used by tasks

### 6.3 Backend service

- Task definition pointing to your backend image in ECR
- Configure environment variables and secrets
- Service behind ALB (recommended)

### 6.4 Chatwoot service

See `flyn-platform/chatwoot/docs/aws-architecture.md` for an ECS-oriented setup.

Recommended production pattern:

- Chatwoot behind an ALB
- Redis on ElastiCache
- DB on RDS
- Secrets via Secrets Manager

## 7) Load balancer + HTTPS

### 7.1 ACM certificate

Request an ACM certificate for:

- `api.<YOUR_DOMAIN>`
- `inbox.<YOUR_DOMAIN>`

Validate via DNS.

### 7.2 Application Load Balancer

- Listener 80 -> redirect to 443
- Listener 443 -> route rules:
  - `api.<YOUR_DOMAIN>` -> backend target group
  - `inbox.<YOUR_DOMAIN>` -> chatwoot target group

## 8) Frontend deployment

Options:

- **S3 + CloudFront** (recommended for SPA)
  - Build frontend
  - Upload to S3
  - Configure CloudFront
- **Netlify / Vercel**
  - Build and deploy `flyn-platform/frontend`

Make sure the frontend is configured with:

- Backend API base URL: `https://api.<YOUR_DOMAIN>`
- Firebase config variables

## 9) DNS

In Route 53 (or your DNS provider):

- CNAME/ALIAS `api.<YOUR_DOMAIN>` -> ALB
- CNAME/ALIAS `inbox.<YOUR_DOMAIN>` -> ALB
- CloudFront distribution records if using S3 + CloudFront

## 10) Operational checklist

- Logs: CloudWatch Logs for each ECS service
- Alerts: CloudWatch Alarms on 5xx rates, CPU/mem
- Backups: RDS automated backups enabled
- Security:
  - Ensure RDS/Redis are **not public**
  - Restrict security groups to least privilege

