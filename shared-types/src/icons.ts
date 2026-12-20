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

  { id: 'aws-amplify', name: 'AWS Amplify', category: 'aws', color: '#3272d6' },
  { id: 'aws-app-mesh', name: 'AWS APP Mesh', category: 'aws', color: '#3272d6' },
  { id: 'aws-appflow', name: 'AWS Appflow', category: 'aws', color: '#3272d6' },
  { id: 'aws-appsync', name: 'AWS Appsync', category: 'aws', color: '#3272d6' },
  { id: 'aws-athena', name: 'AWS Athena', category: 'aws', color: '#3272d6' },
  { id: 'aws-aurora', name: 'AWS Aurora', category: 'aws', color: '#3272d6' },
  { id: 'aws-backup', name: 'AWS Backup', category: 'aws', color: '#3272d6' },
  { id: 'aws-batch', name: 'AWS Batch', category: 'aws', color: '#3272d6' },
  { id: 'aws-bedrock', name: 'AWS Bedrock', category: 'aws', color: '#3272d6' },
  { id: 'aws-certificate-manager', name: 'AWS Certificate Manager', category: 'aws', color: '#3272d6' },
  { id: 'aws-cloudformation', name: 'AWS Cloudformation', category: 'aws', color: '#3272d6' },
  { id: 'aws-cloudsearch', name: 'AWS Cloudsearch', category: 'aws', color: '#3272d6' },
  { id: 'aws-cloudtrail', name: 'AWS Cloudtrail', category: 'aws', color: '#3272d6' },
  { id: 'aws-cloudwatch', name: 'AWS Cloudwatch', category: 'aws', color: '#3272d6' },
  { id: 'aws-codebuild', name: 'AWS Codebuild', category: 'aws', color: '#3272d6' },
  { id: 'aws-codecommit', name: 'AWS Codecommit', category: 'aws', color: '#3272d6' },
  { id: 'aws-codedeploy', name: 'AWS Codedeploy', category: 'aws', color: '#3272d6' },
  { id: 'aws-codepipeline', name: 'AWS Codepipeline', category: 'aws', color: '#3272d6' },
  { id: 'aws-codestar', name: 'AWS Codestar', category: 'aws', color: '#3272d6' },
  { id: 'aws-cognito', name: 'AWS Cognito', category: 'aws', color: '#3272d6' },
  { id: 'aws-config', name: 'AWS Config', category: 'aws', color: '#3272d6' },
  { id: 'aws-documentdb', name: 'AWS Documentdb', category: 'aws', color: '#3272d6' },
  { id: 'aws-dynamodb', name: 'AWS Dynamodb', category: 'aws', color: '#3272d6' },
  { id: 'aws-elastic-beanstalk', name: 'AWS Elastic Beanstalk', category: 'aws', color: '#3272d6' },
  { id: 'aws-elastic-cache', name: 'AWS Elastic Cache', category: 'aws', color: '#3272d6' },
  { id: 'aws-elasticache', name: 'AWS Elasticache', category: 'aws', color: '#3272d6' },
  { id: 'aws-elb', name: 'AWS ELB', category: 'aws', color: '#3272d6' },
  { id: 'aws-eventbridge', name: 'AWS Eventbridge', category: 'aws', color: '#3272d6' },
  { id: 'aws-fargate', name: 'AWS Fargate', category: 'aws', color: '#3272d6' },
  { id: 'aws-glacier', name: 'AWS Glacier', category: 'aws', color: '#3272d6' },
  { id: 'aws-glue', name: 'AWS Glue', category: 'aws', color: '#3272d6' },
  { id: 'aws-iam', name: 'AWS IAM', category: 'aws', color: '#3272d6' },
  { id: 'aws-keyspaces', name: 'AWS Keyspaces', category: 'aws', color: '#3272d6' },
  { id: 'aws-kinesis', name: 'AWS Kinesis', category: 'aws', color: '#3272d6' },
  { id: 'aws-kms', name: 'AWS KMS', category: 'aws', color: '#3272d6' },
  { id: 'aws-lake-formation', name: 'AWS Lake Formation', category: 'aws', color: '#3272d6' },
  { id: 'aws-lightsail', name: 'AWS Lightsail', category: 'aws', color: '#3272d6' },
  { id: 'aws-mobilehub', name: 'AWS Mobilehub', category: 'aws', color: '#3272d6' },
  { id: 'aws-mq', name: 'AWS MQ', category: 'aws', color: '#3272d6' },
  { id: 'aws-msk', name: 'AWS MSK', category: 'aws', color: '#3272d6' },
  { id: 'aws-neptune', name: 'AWS Neptune', category: 'aws', color: '#3272d6' },
  { id: 'aws-open-search', name: 'AWS Open Search', category: 'aws', color: '#3272d6' },
  { id: 'aws-opsworks', name: 'AWS Opsworks', category: 'aws', color: '#3272d6' },
  { id: 'aws-quicksight', name: 'AWS Quicksight', category: 'aws', color: '#3272d6' },
  { id: 'aws-redshift', name: 'AWS Redshift', category: 'aws', color: '#3272d6' },
  { id: 'aws-route53', name: 'AWS Route53', category: 'aws', color: '#3272d6' },
  { id: 'aws-secrets-manager', name: 'AWS Secrets Manager', category: 'aws', color: '#3272d6' },
  { id: 'aws-ses', name: 'AWS SES', category: 'aws', color: '#3272d6' },
  { id: 'aws-shield', name: 'AWS Shield', category: 'aws', color: '#3272d6' },
  { id: 'aws-sns', name: 'AWS SNS', category: 'aws', color: '#3272d6' },
  { id: 'aws-step-functions', name: 'AWS Step Functions', category: 'aws', color: '#3272d6' },
  { id: 'aws-systems-manager', name: 'AWS Systems Manager', category: 'aws', color: '#3272d6' },
  { id: 'aws-timestream', name: 'AWS Timestream', category: 'aws', color: '#3272d6' },
  { id: 'aws-vpc', name: 'AWS VPC', category: 'aws', color: '#3272d6' },
  { id: 'aws-waf', name: 'AWS WAF', category: 'aws', color: '#3272d6' },
  { id: 'aws-xray', name: 'AWS Xray', category: 'aws', color: '#3272d6' },
  { id: 'mysql-icon', name: 'Mysql', category: 'generic', color: '#3272d6' },
  { id: 'terraform-icon', name: 'Terraform', category: 'generic', color: '#3272d6' },
  { id: 'gitlab', name: 'Gitlab', category: 'generic', color: '#3272d6' },
  { id: 'go', name: 'GO', category: 'generic', color: '#3272d6' },
  { id: 'rust', name: 'Rust', category: 'generic', color: '#3272d6' },
  { id: 'supabase-icon', name: 'Supabase', category: 'generic', color: '#3272d6' },
  { id: 'firebase', name: 'Firebase', category: 'generic', color: '#3272d6' },
  { id: 'grafana', name: 'Grafana', category: 'generic', color: '#3272d6' },
  { id: 'prometheus', name: 'Prometheus', category: 'generic', color: '#3272d6' },
  { id: 'nginx', name: 'Nginx', category: 'generic', color: '#3272d6' },
  { id: 'cloudflare-icon', name: 'Cloudflare', category: 'generic', color: '#3272d6' },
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

  { id: 'app-auth', name: 'Authentication', category: 'generic', color: '#2663d6' },
  { id: 'app-order', name: 'Orders', category: 'generic', color: '#d86b17' },
  { id: 'app-payment', name: 'Payment', category: 'generic', color: '#0a9667' },
  { id: 'app-stripe', name: 'Stripe', category: 'generic', color: '#635bff', simpleIconSlug: 'stripe' },
  { id: 'app-web', name: 'Web App', category: 'generic', color: '#2563eb' },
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
