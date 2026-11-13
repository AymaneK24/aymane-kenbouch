// Everything about you that is not a blog post or a project: profile, home page text, skills and certifications.

export const PROFILE = {
  name: 'Aymane Kenbouch',
  role: 'DevSecOps & Cloud Engineer',
  degree: 'Computer Science Engineering degree in IT',
  school: 'EMI, the Mohammadia School of Engineers',
  location: 'Morocco',
  email: 'aymanekenbouch@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aymane-kenbouch/',
  github: 'https://github.com/AymaneK24',
  photo: '/images/photo.jpg',      // home page portrait (public/images/photo.jpg)
  avatar: '/images/photo-face.jpg', // small round photo for the blog
  resume: '/resume/Aymane-Kenbouch-Resume.pdf'
};



/* "Who am I" on the home page, under "Hi, I'm Aymane Kenbouch." */
export const INTRO =
  'I’m a DevSecOps & Cloud Engineer. I graduated from EMI, the Mohammadia School of Engineers, with a Computer Science Engineering degree in IT. ' +
  'I’m passionate about DevOps security and cloud technologies, and about the impact they have on finance and on the world.';

/* The six cards under "My expertise". */
export const EXPERTISE = ['DevSecOps & CI/CD', 'Kubernetes', 'Cloud Architecture', 'Infrastructure as Code', 'Security & Compliance', 'Automation & AI'];

/* Home page: the numbered "how I work" rows. The tools show with their logos when one exists (lib/logos.ts). */
export const PILLARS: { id: string; short: string; title: string; text: string; note: string; tools: string[] }[] = [
  { id: 'build', short: 'Build', title: 'Pipelines that ship every commit', text: 'CI/CD on GitHub Actions, GitLab, Azure DevOps and Jenkins, with GitOps delivery through Argo CD and Helm, so a merge becomes a safe, repeatable release.', note: 'Every commit, the same safe path.', tools: ['GitHub Actions', 'GitLab CI/CD', 'Azure DevOps', 'Jenkins', 'Argo CD', 'Helm'] },
  { id: 'secure', short: 'Secure', title: 'Security checks inside the pipeline', text: 'Code scanning, dependency and image scanning, authenticated DAST and policy as code run on every change, and secrets stay out of the repository.', note: 'Caught before it ships.', tools: ['SonarQube', 'Trivy', 'OWASP ZAP', 'OPA', 'HashiCorp Vault'] },
  { id: 'run', short: 'Run', title: 'Kubernetes and cloud, hardened', text: 'AKS and AWS platforms written in Terraform, locked down with network policies and least privilege, and watched with Prometheus and Grafana.', note: 'Locked down, and watched.', tools: ['Kubernetes', 'Azure', 'AWS', 'Terraform', 'Prometheus', 'Grafana'] },
  { id: 'automate', short: 'Automate', title: 'AI where it saves real time', text: 'LLM services that write test cases from Jira stories, and Root Cause Console, an AI SRE that investigates incidents read-only and shows its evidence, built with a close eye on cost.', note: 'Find the cause, not just the fix.', tools: ['Python', 'FastAPI', 'Claude', 'Ollama', 'Prometheus', 'Loki'] },
];

/* Skills page: one card per group. */
export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Cloud', items: ['AWS', 'Azure'] },
  { group: 'Containers', items: ['Kubernetes', 'Docker', 'Podman'] },
  { group: 'CI/CD & GitOps', items: ['GitLab CI/CD', 'Azure DevOps', 'Jenkins', 'GitHub Actions', 'Argo CD', 'Helm'] },
  { group: 'Infrastructure as Code', items: ['Terraform', 'Ansible', 'Bash'] },
  { group: 'Security', items: ['SonarQube', 'Trivy', 'OWASP ZAP', 'OPA', 'HashiCorp Vault','Ansible-Vault', 'CIS Benchmark', 'ISO 27001'] },
  { group: 'Monitoring', items: ['Prometheus', 'Grafana'] },
  { group: 'Linux', items: ['RHEL', 'Ubuntu Server', 'systemd'] },
  { group: 'Development', items: ['Python', 'Java', 'C/C++', 'TypeScript', 'PostgreSQL', 'MySQL'] },
];

/* Certifications page: each badge image links to its official verification page.
   Put badge images in public/badges/. For a sharper image, download the PNG from Credly (Share > Download image)
   or Microsoft Learn and replace the file with the same name. */
export type Cert = { name: string; image: string; verify: string };
export const CERTS: Cert[] = [
  { name: 'AWS Certified Solutions Architect – Associate', image: '/badges/aws-saa.png', verify: 'https://www.credly.com/badges/81615a38-7e55-48c3-bce6-42c02ff81f1e' },
  { name: 'Red Hat Certified System Administrator', image: '/badges/rhcsa.png', verify: 'https://www.credly.com/badges/590d849f-fa92-46ec-9259-e88a9a29f1e4' },
  { name: 'Microsoft Certified: Azure Administrator Associate', image: '/badges/az-104.png', verify: 'https://learn.microsoft.com/api/credentials/share/fr-fr/AymaneKenbouch-1870/6ED07913BA9A78E0?sharingId=D84AD21052D47B26' },
];
