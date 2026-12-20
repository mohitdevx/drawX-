import apachekafka from 'simple-icons/icons/apachekafka.svg?raw';
import elasticsearch from 'simple-icons/icons/elasticsearch.svg?raw';
import github from 'simple-icons/icons/github.svg?raw';
import googlebigquery from 'simple-icons/icons/googlebigquery.svg?raw';
import graphql from 'simple-icons/icons/graphql.svg?raw';
import nodedotjs from 'simple-icons/icons/nodedotjs.svg?raw';
import rabbitmq from 'simple-icons/icons/rabbitmq.svg?raw';
import react from 'simple-icons/icons/react.svg?raw';
import sqlite from 'simple-icons/icons/sqlite.svg?raw';
import stripe from 'simple-icons/icons/stripe.svg?raw';
import {
  Box,
  Cloud,
  CreditCard,
  Database,
  Globe,
  Layers3,
  Monitor,
  Network,
  Package,
  Server,
  ShieldCheck,
  Smartphone,
  User,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';
import { findIcon } from '@drawx/shared-types';

const files: Record<string, string> = {
  apachekafka,
  elasticsearch,
  github,
  googlebigquery,
  graphql,
  nodedotjs,
  rabbitmq,
  react,
  sqlite,
  stripe,
};
const paths = Object.fromEntries(
  Object.entries(files).map(([key, svg]) => [key, svg.match(/<path d="([^"]+)"/)?.[1]])
);
const symbols: Record<string, [LucideIcon, string]> = {
  'gen-client': [Globe, 'text-sky-600'],
  'gen-mobile': [Smartphone, 'text-blue-600 dark:text-blue-400'],
  'gen-user': [User, 'text-blue-500'],
  'gen-server': [Server, 'text-blue-500'],
  'net-lb': [Network, 'text-sky-600'],
  'net-gateway': [Waypoints, 'text-orange-500'],
  'net-vpc': [Cloud, 'text-blue-500'],
  'app-auth': [ShieldCheck, 'text-blue-600 dark:text-blue-400'],
  'app-order': [Package, 'text-orange-500'],
  'app-payment': [CreditCard, 'text-emerald-600 dark:text-emerald-400'],
  'app-web': [Monitor, 'text-blue-500'],
};
const assets: Record<string, string> = {
  'gcp-cloud-run': 'google-cloud-run',
  googlecloud: 'google-cloud',
  docker: 'docker-icon',
  mongodb: 'mongodb-icon',
  cloudflare: 'cloudflare-icon',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  redis: 'redis',
  kubernetes: 'kubernetes',
  python: 'python',
  nginx: 'nginx',
};
const available = new Set([
  'azure-icon',
  'cloudflare-icon',
  'docker-icon',
  'firebase',
  'gitlab',
  'go',
  'google-cloud',
  'google-cloud-run',
  'grafana',
  'kafka-icon',
  'kubernetes',
  'mongodb-icon',
  'mysql-icon',
  'nginx',
  'nodejs-icon',
  'postgresql',
  'prometheus',
  'python',
  'redis',
  'rust',
  'supabase-icon',
  'terraform-icon',
]);
export function IconGlyph({
  iconId = '',
  size = 16,
  className = '',
}: {
  iconId?: string;
  size?: number;
  className?: string;
}) {
  const entry = findIcon(iconId);
  const key = entry?.simpleIconSlug ?? iconId;
  const asset = iconId.startsWith('azure-')
    ? 'azure-icon'
    : (assets[iconId] ?? assets[key] ?? iconId);
  if (available.has(asset) || (entry && asset.startsWith('aws-')))
    return (
      <img
        draggable={false}
        alt={entry?.name ?? iconId}
        src={'/icons/' + asset + '.svg'}
        width={size}
        height={size}
        className={'shrink-0 object-contain ' + className}
        style={{ height: size }}
      />
    );
  const brand = paths[key];
  if (brand)
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={entry?.color ?? findIcon('gen-' + key)?.color ?? 'currentColor'}
        className={
          'shrink-0 ' +
          className +
          (key === 'github' || key === 'apachekafka' ? ' dark:fill-white' : '')
        }
        role="img"
        aria-label={entry?.name ?? key}
      >
        <path d={brand} />
      </svg>
    );
  const [Icon, color] = symbols[iconId] ?? [
    iconId.includes('db') ? Database : iconId.includes('service') ? Layers3 : Box,
    'text-muted',
  ];
  return <Icon size={size} className={color + ' ' + className} />;
}
