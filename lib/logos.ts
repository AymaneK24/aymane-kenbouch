// Technology name -> logo file in public/logos/ (from the devicon and simple-icons packages).
// Logos only show on project pages, next to what each tool did. A tool with no logo here shows its initials.
const MAP: Record<string, string> = {
  'kubernetes': 'kubernetes', 'aks': 'azure', 'gateway api': 'kubernetes', 'networkpolicy': 'kubernetes',
  'prometheus': 'prometheus', 'alertmanager': 'prometheus', 'grafana': 'grafana', 'grafana loki': 'grafana', 'loki': 'grafana',
  'python': 'python', 'fastapi': 'fastapi', 'postgresql': 'postgresql', 'redis': 'redis', 'slack': 'slack',
  'argo cd': 'argocd', 'helm': 'helm', 'opentelemetry': 'opentelemetry', 'github actions': 'githubactions', 'github': 'github',
  'terraform': 'terraform', 'docker': 'docker', 'azure': 'azure', 'azure monitor': 'azure', 'entra id': 'azure', 'entra id sso': 'azure',
  'aws': 'amazonwebservices', 'aws ec2': 'amazonwebservices', 'aws cloudwatch': 'amazonwebservices', 'cloudwatch': 'amazonwebservices',
  'gitlab ci/cd': 'gitlab', 'gitlab': 'gitlab', 'jira': 'jira', 'azure devops': 'azuredevops', 'next.js': 'nextjs',
  'typescript': 'typescript', 'openapi': 'openapiinitiative', 'jenkins': 'jenkins', 'sonarqube': 'sonarqube', 'ansible': 'ansible',
  'podman': 'podman', 'hashicorp vault': 'vault', 'vault': 'vault', 'rhel': 'redhat', 'ubuntu server': 'ubuntu', 'bash': 'bash',
  'java': 'java', 'c/c++': 'cplusplus', 'mysql': 'mysql', 'linux': 'linux',
  'claude': 'claude', 'gemini': 'googlegemini', 'google gemini': 'googlegemini', 'ollama': 'ollama', 'gmail': 'gmail', 'email': 'gmail',
  'google chat': 'googlechat', 'caddy': 'caddy', 'openid connect': 'openid', "let's encrypt": 'letsencrypt',
  'owasp zap': 'owasp', 'owasp dependency-check': 'dependencycheck', 'trivy': 'trivy', 'envoy gateway': 'envoyproxy', 'contour': 'envoyproxy',
  'npm': 'npm', 'mongodb': 'mongodb', 'react': 'react', 'node.js': 'nodejs', 'nginx': 'nginx',
};
// Logos drawn in black that need inverting on the dark theme.
const MONO = new Set(['nextjs', 'github', 'ollama', 'owasp']);

export function logoFor(name: string): { src: string; mono: boolean } | null {
  const k = MAP[name.trim().toLowerCase()];
  return k ? { src: `/logos/${k}.svg`, mono: MONO.has(k) } : null;
}

export function initials(name: string): string {
  const words = name.replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
}
