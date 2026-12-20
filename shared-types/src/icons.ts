export interface IconEntry {
  id: string;
  name: string;
  category: 'aws' | 'gcp' | 'azure' | 'kubernetes' | 'database' | 'network' | 'generic';
}

export const ICON_CATALOG: IconEntry[] = [
  { id: 'aws-ec2', name: 'AWS EC2', category: 'aws' },
  { id: 'aws-s3', name: 'AWS S3', category: 'aws' },
  { id: 'aws-rds', name: 'AWS RDS', category: 'aws' },
  { id: 'aws-lambda', name: 'AWS Lambda', category: 'aws' },
  { id: 'k8s-pod', name: 'Kubernetes Pod', category: 'kubernetes' },
  { id: 'k8s-service', name: 'Kubernetes Service', category: 'kubernetes' },
  { id: 'db-postgres', name: 'PostgreSQL', category: 'database' },
  { id: 'db-redis', name: 'Redis', category: 'database' },
  { id: 'net-lb', name: 'Load Balancer', category: 'network' },
  { id: 'net-gateway', name: 'API Gateway', category: 'network' },
  { id: 'gen-server', name: 'Server', category: 'generic' },
  { id: 'gen-client', name: 'Client', category: 'generic' }
];
