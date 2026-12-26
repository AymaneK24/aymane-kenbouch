// Everything on the home page that is not a project or a blog post.

export const PROFILE = {
  name: 'Aymane Kenbouch',
  role: 'DevSecOps and cloud security hardening',
  intro:
    'I secure the path from commit to production: the CI/CD pipelines, the Kubernetes clusters, and the Azure and AWS accounts underneath. ' +
    'At JESA I hardened clusters against the CIS Benchmark and moved production to the Kubernetes Gateway API with zero downtime.',
  looking: 'I’m looking for a DevSecOps or cloud security role. I’m based in Morocco and open to remote work or relocation.',
  email: 'aymanekenbouch@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aymane-kenbouch/',
  github: 'https://github.com/AymaneK24',
  photo: '/images/photo.jpg',
  resume: '/resume/Aymane-Kenbouch-Resume.pdf',
};

/* "What I harden": one row per layer. `see` lists project file names from content/projects/. */
export const LAYERS: { layer: string; how: string; tools: string; see: string[] }[] = [
  { layer: 'Code and pipeline', how: 'Static analysis, dependency and secret scanning on every pull request, with a quality gate that blocks the merge.', tools: 'SonarQube, Trivy, OWASP Dependency-Check, Azure DevOps, GitLab CI, GitHub Actions, Jenkins', see: ['sonar', 'devsecops-netflix'] },
  { layer: 'Running application', how: 'Dynamic scans that sign in first, so they reach the APIs behind the login page.', tools: 'OWASP ZAP, OpenAPI, OAuth 2.0', see: ['dast'] },
  { layer: 'Containers', how: 'Small non-root images from pinned bases, checked against written policy before they build.', tools: 'Docker, OPA, Conftest, Trivy', see: ['aks-hardening', 'skeptic'] },
  { layer: 'Kubernetes', how: 'CIS Benchmark hardening, dropped capabilities, read-only filesystems, and network policies that only allow the traffic an app needs.', tools: 'AKS, Helm, Argo CD, Gateway API', see: ['aks-hardening'] },
  { layer: 'Identity and secrets', how: 'Pipelines that reach the cloud without a stored key, single sign-on, and access granted by role.', tools: 'Entra ID, workload identity federation, HashiCorp Vault, RBAC', see: ['sonar'] },
  { layer: 'Cloud infrastructure', how: 'Private networking and least privilege, written as code so it can be reviewed and rebuilt.', tools: 'Terraform, Ansible, Azure, AWS', see: ['sonar'] },
  { layer: 'Detection', how: 'Metrics, logs and alerts that tell the on-call engineer what broke and why.', tools: 'Prometheus, Grafana, Loki', see: ['root-cause-console'] },
];
export const ALSO = 'I write Python (FastAPI), Bash and PowerShell, and administer RHEL and Ubuntu servers and PostgreSQL.';

export const EXPERIENCE: { company: string; roles: { title: string; dates: string }[]; points: string[] }[] = [
  {
    company: 'JESA',
    roles: [
      { title: 'DevSecOps Engineer', dates: 'Feb to Jun 2026' },
      { title: 'Cloud Security Engineer, work-study', dates: 'Sep 2025 to Jan 2026' },
    ],
    points: [
      'Migrated production from Ingress NGINX to the Kubernetes Gateway API (Envoy) with zero downtime, by lowering DNS TTLs and shifting traffic progressively.',
      'Hardened Kubernetes clusters against the CIS Benchmark and automated secrets management with HashiCorp Vault.',
      'Set up workload identity federation with Entra ID, so pipelines access cloud resources without stored secrets.',
      'Rolled out static analysis, and ran authenticated OWASP ZAP scans that uncovered OWASP Top 10 vulnerabilities.',
      'Automated a self-hosted SonarQube on AKS with Terraform and Helm, and added quality gates to the pipelines.',
      'Compared SAST products with a cost analysis and business case, and designed an access model aligned with ISO 27001.',
      'Administered Azure DevOps: projects, repositories, YAML pipelines, service connections and self-hosted agents.',
    ],
  },
  {
    company: 'CEGEDIM',
    roles: [{ title: 'DevOps Engineer, internship', dates: 'Jul to Aug 2025' }],
    points: [
      'Built the GitLab CI/CD pipeline that builds, containerizes and deploys a Python microservice.',
      'The service writes test cases from Jira user stories with an LLM, and cut manual QA effort by 77%.',
    ],
  },
  {
    company: 'Thales',
    roles: [{ title: 'DevOps and Cloud Engineer, work-study', dates: 'Feb to May 2025' }],
    points: [
      'Added SAST, secret detection and dependency scanning to GitLab CI/CD pipelines in a defense and aerospace environment.',
      'Set up monitoring with Prometheus and Grafana, with email alerts on critical events.',
      'Designed AWS architectures following the Well-Architected Framework.',
    ],
  },
];

export const CERTS: { name: string; issuer: string; verify: string }[] = [
  { name: 'Solutions Architect – Associate', issuer: 'AWS', verify: 'https://www.credly.com/badges/81615a38-7e55-48c3-bce6-42c02ff81f1e' },
  { name: 'Certified System Administrator (RHCSA)', issuer: 'Red Hat', verify: 'https://www.credly.com/badges/590d849f-fa92-46ec-9259-e88a9a29f1e4' },
  { name: 'Azure Administrator Associate (AZ-104)', issuer: 'Microsoft', verify: 'https://learn.microsoft.com/api/credentials/share/fr-fr/AymaneKenbouch-1870/6ED07913BA9A78E0?sharingId=D84AD21052D47B26' },
];

export const EDUCATION: { title: string; detail: string }[] = [
  { title: 'Mohammadia School of Engineers (EMI)', detail: 'Engineering degree in computer engineering, MSc level, 2023 to 2026. As project manager at IEEE EMI, I led a 14-member student team in hackathons.' },
  { title: 'Preparatory classes (CPGE)', detail: 'Mathematics and physics, 2021 to 2023.' },
  { title: 'Languages', detail: 'Arabic (native), French (fluent), English (professional).' },
];
