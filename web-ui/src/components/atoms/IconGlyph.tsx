import {
  siApachekafka,
  siCloudflare,
  siDocker,
  siElasticsearch,
  siGithub,
  siGooglebigquery,
  siGooglecloud,
  siGraphql,
  siKubernetes,
  siMongodb,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPython,
  siRabbitmq,
  siReact,
  siRedis,
  siSqlite,
  type SimpleIcon,
} from 'simple-icons';
import {
  Box,
  Cloud,
  Database,
  Globe,
  HardDrive,
  Layers,
  Network,
  Server,
  Smartphone,
  Terminal,
  User,
} from 'lucide-react';
import { findIcon } from '@drawx/shared-types';

interface IconGlyphProps {
  iconId?: string;
  size?: number;
  className?: string;
}

const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  apachekafka: siApachekafka,
  cloudflare: siCloudflare,
  docker: siDocker,
  elasticsearch: siElasticsearch,
  github: siGithub,
  googlebigquery: siGooglebigquery,
  googlecloud: siGooglecloud,
  graphql: siGraphql,
  kubernetes: siKubernetes,
  mongodb: siMongodb,
  nginx: siNginx,
  nodedotjs: siNodedotjs,
  postgresql: siPostgresql,
  python: siPython,
  rabbitmq: siRabbitmq,
  react: siReact,
  redis: siRedis,
  sqlite: siSqlite,
};

export function IconGlyph({ iconId, size = 16, className = '' }: IconGlyphProps) {
  const entry = findIcon(iconId);
  const si = entry?.simpleIconSlug ? SIMPLE_ICON_MAP[entry.simpleIconSlug] : undefined;

  if (si) {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={`#${si.hex}`}
        className={`shrink-0 ${className}`}
        aria-label={si.title}
      >
        <path d={si.path} />
      </svg>
    );
  }

  const props = { size, className: `shrink-0 ${className}` };

  if (iconId?.includes('db') || iconId?.includes('rds') || iconId?.includes('sqlite')) {
    return <Database {...props} className={`${props.className} text-indigo-400`} />;
  }
  if (iconId?.includes('mobile')) {
    return <Smartphone {...props} className={`${props.className} text-amber-400`} />;
  }
  if (iconId?.includes('client') || iconId?.includes('cdn')) {
    return <Globe {...props} className={`${props.className} text-emerald-400`} />;
  }
  if (iconId?.includes('user')) {
    return <User {...props} className={`${props.className} text-slate-300`} />;
  }
  if (iconId?.includes('vpc') || iconId?.includes('lb') || iconId?.includes('gateway')) {
    return <Network {...props} className={`${props.className} text-sky-400`} />;
  }
  if (iconId?.includes('s3') || iconId?.includes('blob')) {
    return <HardDrive {...props} className={`${props.className} text-emerald-400`} />;
  }
  if (iconId?.includes('aws') || iconId?.includes('gcp') || iconId?.includes('azure')) {
    return <Cloud {...props} className={`${props.className} text-amber-400`} />;
  }
  if (iconId?.includes('k8s')) {
    return <Layers {...props} className={`${props.className} text-sky-400`} />;
  }
  if (iconId?.includes('server')) {
    return <Server {...props} className={`${props.className} text-sky-400`} />;
  }
  if (iconId?.includes('node') || iconId?.includes('python')) {
    return <Terminal {...props} className={`${props.className} text-emerald-400`} />;
  }

  return <Box {...props} className={`${props.className} text-slate-400`} />;
}
