import { parseDsl } from './dsl.js';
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
    id: 'storefront',
    title: 'E-commerce Platform',
    type: 'architecture',
    description: 'Web and mobile checkout with a shared gateway and three services',
    dsl: `Web App [icon: gen-react]
Mobile App [icon: gen-mobile]
API Gateway [icon: net-gateway, color: orange]

Services [color: blue] {
  Auth Service [icon: app-auth, color: blue]
  Order Service [icon: app-order, color: orange]
  Payment Service [icon: app-payment, color: emerald]
}

Redis [icon: db-redis]
PostgreSQL [icon: db-postgres]
Stripe [icon: app-stripe]

Web App, Mobile App > API Gateway: HTTPS
API Gateway > Auth Service, Order Service, Payment Service
Auth Service > Redis: Sessions
Order Service > PostgreSQL: Read / write
Payment Service > Stripe: Payments`,
    notes: `# E-commerce Platform

A shared backend handles sign-in, orders, and payments for the web and mobile apps.

## Architecture overview

Both clients send requests through a single **API Gateway**. It routes each request to one of three services.

[Services](#figure-services)

- **Auth Service** validates sessions against Redis.
- **Order Service** stores orders and line items in PostgreSQL.
- **Payment Service** creates payment intents with Stripe.

## Checkout flow

1. The client submits a cart to \`POST /orders\`.
2. The order service reserves inventory and creates a pending order.
3. A Stripe webhook confirms payment and the order moves to \`paid\`.

## Open tasks

- [x] Define the order schema
- [ ] Add retries for failed webhooks
- [ ] Set session expiry in Redis`,
  },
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
    dsl: `Users [icon: gen-user] {
  id uuid pk
  email string
}
Workspaces {
  id uuid pk
  owner_id uuid fk
  name string
}
Diagrams {
  id uuid pk
  workspace_id uuid fk
  title string
}
Revisions {
  id uuid pk
  diagram_id uuid fk
  created_at timestamp
}
Users.id > Workspaces.owner_id
Workspaces.id > Diagrams.workspace_id
Diagrams.id > Revisions.diagram_id`,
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

// Pre-position this example so a new workspace is immediately interactive, even offline.
export function storefront(id = 'default'): DiagramDocument {
  const base = createDocumentFromTemplate(id, 'storefront');
  const graph = parseDsl(base.dsl);
  const positions = [
    [148, 0],
    [428, 0],
    [288, 152],
    [28, 62],
    [288, 62],
    [548, 62],
    [28, 500],
    [288, 500],
    [548, 500],
  ];
  graph.nodes.forEach((node, i) => {
    const [x, y] = positions[i];
    node.position = { x, y };
  });
  graph.groups[0].position = { x: 0, y: 286 };
  graph.groups[0].size = { width: 760, height: 162 };
  return { ...base, ...graph };
}
