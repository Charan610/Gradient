import { BriefcaseBusiness, Code2, Cpu, Database, Network, Server } from 'lucide-react';

const icons: Record<string, typeof Code2> = {
  programming: Code2, dsa: Network, 'sql-dbms': Database,
  'cs-systems': Cpu, backend: Server, career: BriefcaseBusiness,
};

export function CourseIcon({ subject }: { subject: string }) {
  const Icon = icons[subject] ?? Code2;
  return <Icon size={21} aria-hidden="true" />;
}
