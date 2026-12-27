// Everything on the home page that is not a project or a blog post.

export const PROFILE = {
  name: 'Aymane Kenbouch',
  role: 'DevSecOps and cloud security hardening',
  roleMark: 'cloud security hardening', // the part of the role with the yellow marker
  description: 'DevSecOps engineer. Case studies on Kubernetes hardening, security pipelines and incident investigation, with the trade-offs and what broke.',
  location: 'Morocco. Open to remote work and relocation.',
  email: 'aymanekenbouch@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aymane-kenbouch/',
  github: 'https://github.com/AymaneK24',
  resume: '/resume/Aymane-Kenbouch-Resume.pdf',
  resumeFr: '/resume/Aymane-Kenbouch-CV-FR.pdf',
};

/* Results at the top of the home page. Only use numbers you can back up. */
export const RESULTS: { figure: string; text: string; link?: { href: string; label: string } }[] = [
  { figure: 'Zero downtime', text: 'Moved production at JESA from Ingress NGINX to the Kubernetes Gateway API, by lowering DNS TTLs and shifting traffic in steps.' },
  { figure: '19 of 20 fixed', text: 'Findings from a penetration test of Root Cause Console. The last one is accepted, with the reason written down.', link: { href: '/projects/root-cause-console/#penetration-test', label: 'Read the findings' } },
  { figure: '77% less', text: 'Manual QA effort at CEGEDIM, after I built a service that writes test cases from Jira stories.', link: { href: '/projects/ai-tests/', label: 'Read the case study' } },
];

/* The interactive stack on the home page, top layer first. `see` lists project file names. */
export type Layer = { name: string; how: string; tools: string; see: string[] };
export const LAYERS: Layer[] = [
  { name: 'Detection', how: 'Metrics, logs and alerts that say what broke and why.', tools: 'Prometheus, Grafana, Loki', see: ['root-cause-console'] },
  { name: 'Application', how: 'Dynamic scans that sign in first, so they reach the APIs behind the login page.', tools: 'OWASP ZAP, OpenAPI, OAuth 2.0', see: ['dast'] },
  { name: 'Code and pipeline', how: 'Static analysis and dependency scanning, with a quality gate on pull requests.', tools: 'SonarQube, Trivy, OWASP Dependency-Check, GitHub Actions, GitLab CI, Azure DevOps, Jenkins', see: ['sonar', 'devsecops-pipeline'] },
  { name: 'Containers', how: 'Small images that run without root, checked against written policy.', tools: 'Docker, OPA, Conftest, Trivy', see: ['aks-hardening'] },
  { name: 'Kubernetes', how: 'CIS Benchmark hardening, dropped capabilities, and network policies that allow only the traffic an app needs.', tools: 'AKS, Helm, Argo CD, Gateway API', see: ['aks-hardening'] },
  { name: 'Identity and secrets', how: 'Pipelines that reach the cloud without a stored key, single sign-on, and access by role.', tools: 'Entra ID, workload identity federation, HashiCorp Vault, RBAC', see: ['sonar'] },
  { name: 'Cloud', how: 'Private networking, written as code so it can be reviewed and rebuilt.', tools: 'Azure, AWS, Terraform, Ansible', see: ['sonar'] },
];
export const ALSO = 'I write Python, Bash and PowerShell, and run Linux servers and PostgreSQL.';

export const EXPERIENCE: { company: string; roles: { title: string; dates: string }[]; points: string[] }[] = [
  {
    company: 'JESA',
    roles: [
      { title: 'DevSecOps Engineer, internship', dates: 'Feb to Jun 2026' },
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

/* Certifications first, then courses: say "course" when there was no exam. `badge` is an image in public/badges. Without one, `short` is shown in its place. */
export const CERTS: { name: string; issuer: string; verify: string; badge?: string; short: string }[] = [
  { name: 'Solutions Architect – Associate', issuer: 'AWS', verify: 'https://www.credly.com/badges/81615a38-7e55-48c3-bce6-42c02ff81f1e', badge: '/badges/aws-saa.png', short: 'AWS' },
  { name: 'Certified System Administrator (RHCSA)', issuer: 'Red Hat', verify: 'https://www.credly.com/badges/590d849f-fa92-46ec-9259-e88a9a29f1e4', badge: '/badges/rhcsa.png', short: 'RHCSA' },
  { name: 'Azure Administrator Associate (AZ-104)', issuer: 'Microsoft', verify: 'https://learn.microsoft.com/api/credentials/share/fr-fr/AymaneKenbouch-1870/6ED07913BA9A78E0?sharingId=D84AD21052D47B26', badge: '/badges/az-104.png', short: 'AZ-104' },
  { name: 'Academy course, Enterprise Linux Automation with Ansible', issuer: 'Red Hat', verify: 'https://www.credly.com/badges/6d0ddf0f-8321-4943-bff4-4f4892237883', badge: '/badges/ansible.png', short: 'Ansible course' },
];

export const EDUCATION: { school: string; href?: string; degree: string; dates: string; detail?: string }[] = [
  { school: 'Mohammadia School of Engineers (EMI)', href: 'https://www.emi.ac.ma/', degree: 'Engineering degree in computer engineering, MSc level', dates: '2023 to 2026', detail: 'As project manager at IEEE EMI, I led a 14-member student team in hackathons.' },
  { school: 'Preparatory classes (CPGE)', degree: 'Mathematics and physics', dates: '2021 to 2023' },
];

export const LANGUAGES = ['Arabic (native)', 'French (fluent)', 'English (fluent)'];
