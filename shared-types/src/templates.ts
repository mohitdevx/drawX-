import type { DiagramDocument, DiagramType } from './schema.js';

export interface DiagramTemplate {
  id: string;
  title: string;
  type: DiagramType;
  description: string;
  dsl: string;
  notes: string;
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  {
    id: 'cloud-microservices',
    title: 'Cloud Microservices Architecture',
    type: 'architecture',
    description: 'AWS Edge, Kubernetes services, Redis cache, and PostgreSQL',
    dsl: `// Edge & Client Tier
Browser [icon: gen-client, color: emerald] > CDN [icon: net-cdn, color: orange]: Static + TLS
CDN > API Gateway [icon: aws-api-gateway, color: orange]: REST / GraphQL

AWS VPC [color: blue, icon: net-vpc] {
  Auth Service [icon: aws-lambda, color: orange]
  Core API [icon: k8s-service, color: blue]
  Worker Pool [icon: k8s-pod, color: blue]
  Redis Cache [icon: db-redis, color: red]
  Primary DB [icon: db-postgres, color: indigo]
  Event Bus [icon: msg-kafka, color: slate]
}

API Gateway > Auth Service, Core API: JWT + Route
Core API > Redis Cache: Session / Cache
Core API > Primary DB: Read / Write
Core API --> Event Bus: Async Events
Event Bus > Worker Pool: Consume Jobs`,
    notes: `# Cloud Microservices Architecture

## Overview
Production request flow from edge CDN through the API Gateway into isolated VPC compute and data tiers.

## Key Design Decisions
- **Edge Caching:** Static assets served via Cloudflare CDN with TLS termination.
- **Stateless Auth:** Token verification isolated in Auth Service before hitting Core API.
- **Async Offloading:** Long-running tasks flow through Kafka to the Kubernetes Worker Pool.

## Open Questions
- [ ] Configure read-replica failover for Primary DB
- [ ] Add rate-limiting thresholds per tenant`,
  },
  {
    id: 'auth-sequence',
    title: 'OAuth2 Token Flow',
    type: 'sequence',
    description: 'Client, Auth Server, and Resource API interaction flow',
    dsl: `Web App [icon: gen-react, color: cyan] > Auth Server [icon: aws-lambda, color: orange]: POST /oauth/authorize
Auth Server > Identity DB [icon: db-postgres, color: indigo]: Verify credentials
Identity DB --> Auth Server: User record valid
Auth Server --> Web App: Authorization code
Web App > Auth Server: Exchange code for JWT
Auth Server --> Web App: Access + Refresh token
Web App > Resource API [icon: gen-node, color: green]: GET /v1/projects (Bearer JWT)`,
    notes: `# OAuth2 Authorization Code Flow

## Actors
1. **Web App** — React SPA using PKCE
2. **Auth Server** — Issues short-lived JWT access tokens
3. **Resource API** — Validates JWT signature on every call`,
  },
  {
    id: 'ci-cd-flowchart',
    title: 'CI/CD Deployment Pipeline',
    type: 'flowchart',
    description: 'Automated build, lint, test, and progressive rollout',
    dsl: `Push to Main [shape: oval, icon: gen-github, color: slate] > Run Oxlint & Tests [shape: box, icon: gen-node, color: blue]
Run Oxlint & Tests > Checks Pass? [shape: diamond, color: amber]
Checks Pass? > Build Docker Images [shape: box, icon: docker, color: blue]: Yes
Checks Pass? > Notify Slack [shape: box, icon: msg-rabbitmq, color: red]: No
Build Docker Images > Deploy Staging [shape: box, icon: k8s-cluster, color: indigo]
Deploy Staging > Production Rollout [shape: oval, icon: aws-ecs, color: emerald]`,
    notes: `# CI/CD Pipeline

- Every PR and main commit runs **Oxlint**, **ESLint**, and **Vitest** before container builds.
- Canary deployment promotes to production after health checks pass.`,
  },
  {
    id: 'saas-erd',
    title: 'SaaS Workspace Data Model',
    type: 'erd',
    description: 'Users, Workspaces, Diagrams, and Revisions in SQLite',
    dsl: `Users [icon: gen-user, color: emerald] > Workspaces [icon: net-vpc, color: blue]: owns (1:N)
Workspaces > Diagrams [icon: gen-server, color: cyan]: contains (1:N)
Diagrams > Revisions [icon: db-sqlite, color: indigo]: snapshots (1:N)
Diagrams > ShareLinks [icon: net-gateway, color: amber]: publishes (1:N)`,
    notes: `# SaaS Workspace ERD

## Entities
- **Users**: \`id\`, \`email\`, \`name\`, \`created_at\`
- **Workspaces**: \`id\`, \`owner_id\`, \`slug\`
- **Diagrams**: \`id\`, \`workspace_id\`, \`title\`, \`type\`, \`dsl\`, \`notes\`
- **Revisions**: \`id\`, \`diagram_id\`, \`snapshot_json\`, \`created_at\``,
  },
];

export function createDocumentFromTemplate(
  id: string,
  templateId = 'cloud-microservices'
): DiagramDocument {
  const tpl = DIAGRAM_TEMPLATES.find((t) => t.id === templateId) ?? DIAGRAM_TEMPLATES[0];
  return {
    id,
    title: tpl.title,
    type: tpl.type,
    nodes: [],
    edges: [],
    groups: [],
    dsl: tpl.dsl,
    notes: tpl.notes,
    updatedAt: new Date().toISOString(),
  };
}
