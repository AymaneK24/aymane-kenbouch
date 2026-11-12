// Technology name -> logo file in public/logos/ (copied from the devicon package).
// Tags and skills whose name is not listed here simply show as text.
const MAP: Record<string, string> = {
  'kubernetes': 'kubernetes', 'aks': 'azure', 'prometheus': 'prometheus', 'alertmanager': 'prometheus',
  'grafana': 'grafana', 'grafana loki': 'grafana', 'loki': 'grafana', 'python': 'python', 'fastapi': 'fastapi',
  'postgresql': 'postgresql', 'pgvector': 'postgresql', 'postgresql + pgvector': 'postgresql', 'redis': 'redis', 'slack': 'slack',
  'argo cd': 'argocd', 'helm': 'helm', 'opentelemetry': 'opentelemetry', 'github actions': 'githubactions',
  'terraform': 'terraform', 'docker': 'docker', 'azure': 'azure', 'aws': 'amazonwebservices', 'aws ec2': 'amazonwebservices',
  'gitlab ci/cd': 'gitlab', 'gitlab': 'gitlab', 'jira': 'jira', 'azure devops': 'azuredevops', 'next.js': 'nextjs',
  'typescript': 'typescript', 'openapi': 'openapi', 'jenkins': 'jenkins', 'sonarqube': 'sonarqube', 'ansible': 'ansible',
  'ansible-vault': 'ansible', 'podman': 'podman', 'hashicorp vault': 'vault', 'vault': 'vault', 'rhel': 'redhat',
  'ubuntu server': 'ubuntu', 'bash': 'bash', 'java': 'java', 'c/c++': 'cplusplus', 'mysql': 'mysql', 'linux': 'linux', 'github': 'github',
};
// Logos drawn in black that need inverting on the dark theme.
const MONO = new Set(['nextjs', 'github']);

export function logoFor(name: string): { src: string; mono: boolean } | null {
  const k = MAP[name.trim().toLowerCase()];
  return k ? { src: `/logos/${k}.svg`, mono: MONO.has(k) } : null;
}
