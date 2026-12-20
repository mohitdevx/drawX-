export type IconCategory =
  | 'aws'
  | 'gcp'
  | 'azure'
  | 'kubernetes'
  | 'database'
  | 'messaging'
  | 'network'
  | 'generic';

export interface IconEntry {
  id: string;
  name: string;
  category: IconCategory;
  color: string;
  simpleIconSlug?: string;
}

export const ICON_CATALOG: IconEntry[] = [
  // AWS
  { id: 'aws-api-gateway', name: 'AWS API Gateway', category: 'aws', color: '#FF9900', simpleIconSlug: 'amazonapigateway' },
  { id: 'aws-ec2', name: 'AWS EC2', category: 'aws', color: '#FF9900', simpleIconSlug: 'amazonec2' },
  { id: 'aws-lambda', name: 'AWS Lambda', category: 'aws', color: '#FF9900', simpleIconSlug: 'awslambda' },
  { id: 'aws-s3', name: 'AWS S3', category: 'aws', color: '#569A31', simpleIconSlug: 'amazons3' },
  { id: 'aws-rds', name: 'AWS RDS', category: 'aws', color: '#3B48CC', simpleIconSlug: 'amazonrds' },
  { id: 'aws-ecs', name: 'AWS ECS', category: 'aws', color: '#FF9900', simpleIconSlug: 'amazonecs' },
  { id: 'aws-eks', name: 'AWS EKS', category: 'aws', color: '#FF9900', simpleIconSlug: 'amazoneks' },
  { id: 'aws-sqs', name: 'AWS SQS', category: 'aws', color: '#FF4F8B', simpleIconSlug: 'amazonsqs' },
  { id: 'aws-cloudfront', name: 'AWS CloudFront', category: 'aws', color: '#8C4FFF', simpleIconSlug: 'amazonaws' },

  // GCP
  { id: 'gcp-cloud-run', name: 'GCP Cloud Run', category: 'gcp', color: '#4285F4', simpleIconSlug: 'googlecloud' },
  { id: 'gcp-gke', name: 'GCP GKE', category: 'gcp', color: '#4285F4', simpleIconSlug: 'googlecloud' },
  { id: 'gcp-pubsub', name: 'GCP Pub/Sub', category: 'gcp', color: '#4285F4', simpleIconSlug: 'googlecloud' },
  { id: 'gcp-bigquery', name: 'BigQuery', category: 'gcp', color: '#4285F4', simpleIconSlug: 'googlebigquery' },

  // Azure
  { id: 'azure-aks', name: 'Azure AKS', category: 'azure', color: '#0078D4', simpleIconSlug: 'microsoftazure' },
  { id: 'azure-functions', name: 'Azure Functions', category: 'azure', color: '#0078D4', simpleIconSlug: 'azurefunctions' },
  { id: 'azure-blob', name: 'Azure Blob Storage', category: 'azure', color: '#0078D4', simpleIconSlug: 'microsoftazure' },

  // Kubernetes & Containers
  { id: 'k8s-cluster', name: 'Kubernetes Cluster', category: 'kubernetes', color: '#326CE5', simpleIconSlug: 'kubernetes' },
  { id: 'k8s-pod', name: 'Kubernetes Pod', category: 'kubernetes', color: '#326CE5', simpleIconSlug: 'kubernetes' },
  { id: 'k8s-service', name: 'Kubernetes Service', category: 'kubernetes', color: '#326CE5', simpleIconSlug: 'kubernetes' },
  { id: 'k8s-ingress', name: 'Kubernetes Ingress', category: 'kubernetes', color: '#326CE5', simpleIconSlug: 'kubernetes' },
  { id: 'docker', name: 'Docker Container', category: 'kubernetes', color: '#2496ED', simpleIconSlug: 'docker' },

  // Databases & Caches
  { id: 'db-postgres', name: 'PostgreSQL', category: 'database', color: '#4169E1', simpleIconSlug: 'postgresql' },
  { id: 'db-sqlite', name: 'SQLite', category: 'database', color: '#003B57', simpleIconSlug: 'sqlite' },
  { id: 'db-redis', name: 'Redis Cache', category: 'database', color: '#FF4438', simpleIconSlug: 'redis' },
  { id: 'db-mongo', name: 'MongoDB', category: 'database', color: '#47A248', simpleIconSlug: 'mongodb' },
  { id: 'db-elasticsearch', name: 'Elasticsearch', category: 'database', color: '#005571', simpleIconSlug: 'elasticsearch' },

  // Messaging & Streaming
  { id: 'msg-kafka', name: 'Apache Kafka', category: 'messaging', color: '#231F20', simpleIconSlug: 'apachekafka' },
  { id: 'msg-rabbitmq', name: 'RabbitMQ', category: 'messaging', color: '#FF6600', simpleIconSlug: 'rabbitmq' },

  // Network & Edge
  { id: 'net-cdn', name: 'Cloudflare CDN', category: 'network', color: '#F38020', simpleIconSlug: 'cloudflare' },
  { id: 'net-nginx', name: 'NGINX Proxy', category: 'network', color: '#009639', simpleIconSlug: 'nginx' },
  { id: 'net-lb', name: 'Load Balancer', category: 'network', color: '#38BDF8' },
  { id: 'net-gateway', name: 'API Gateway', category: 'network', color: '#38BDF8' },
  { id: 'net-vpc', name: 'VPC / Network', category: 'network', color: '#6366F1' },

  // Generic / Application Stack
  { id: 'gen-react', name: 'React Web App', category: 'generic', color: '#61DAFB', simpleIconSlug: 'react' },
  { id: 'gen-node', name: 'Node.js Service', category: 'generic', color: '#5FA04E', simpleIconSlug: 'nodedotjs' },
  { id: 'gen-python', name: 'Python Worker', category: 'generic', color: '#3776AB', simpleIconSlug: 'python' },
  { id: 'gen-graphql', name: 'GraphQL API', category: 'generic', color: '#E10098', simpleIconSlug: 'graphql' },
  { id: 'gen-github', name: 'GitHub Repo', category: 'generic', color: '#94A3B8', simpleIconSlug: 'github' },
  { id: 'gen-server', name: 'Server / Service', category: 'generic', color: '#38BDF8' },
  { id: 'gen-client', name: 'Browser / Client', category: 'generic', color: '#10B981' },
  { id: 'gen-mobile', name: 'Mobile App', category: 'generic', color: '#F59E0B' },
  { id: 'gen-user', name: 'End User', category: 'generic', color: '#94A3B8' },
];

export function searchIcons(query: string, category?: IconCategory): IconEntry[] {
  const q = query.trim().toLowerCase();
  return ICON_CATALOG.filter((entry) => {
    const matchesCat = !category || entry.category === category;
    const matchesQuery =
      !q ||
      entry.id.toLowerCase().includes(q) ||
      entry.name.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });
}

export function findIcon(id?: string): IconEntry | undefined {
  if (!id) return undefined;
  return ICON_CATALOG.find((i) => i.id === id);
}
