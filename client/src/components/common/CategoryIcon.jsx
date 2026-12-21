import { Atom, Braces, Cpu, Database, Network, Rocket, Server, Shield } from 'lucide-react';

const ICON_MAP = {
  braces: Braces,
  atom: Atom,
  server: Server,
  database: Database,
  cpu: Cpu,
  rocket: Rocket,
  network: Network,
  shield: Shield,
};

export function CategoryIcon({ icon, className = 'w-3.5 h-3.5' }) {
  const Icon = ICON_MAP[icon] || Braces;
  return <Icon className={className} aria-hidden="true" />;
}
