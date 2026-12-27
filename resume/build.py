"""Builds the resume PDFs from the text below, in English and French.

    pip install playwright pypdf && playwright install chromium
    npm install && python3 resume/build.py

Both go to public/resume/, where the site's Resume popup links to them.
"""
from html import escape
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FONTS = (ROOT / 'node_modules/@fontsource/hanken-grotesk/files').as_uri()
SITE = 'https://aymanek24.github.io/aymane-kenbouch'
RCC = 'https://rootcauseconsole.online'
CERT = {
    'rhcsa': 'https://www.credly.com/badges/590d849f-fa92-46ec-9259-e88a9a29f1e4',
    'ansible': 'https://www.credly.com/badges/6d0ddf0f-8321-4943-bff4-4f4892237883',
    'aws': 'https://www.credly.com/badges/81615a38-7e55-48c3-bce6-42c02ff81f1e',
    'azure': 'https://learn.microsoft.com/api/credentials/share/fr-fr/AymaneKenbouch-1870/6ED07913BA9A78E0?sharingId=D84AD21052D47B26',
}

EN = dict(
    lang='en', out=ROOT / 'public/resume/Aymane-Kenbouch-Resume.pdf',
    role='DevSecOps and Cloud Security Hardening Engineer',
    heads=dict(xp='Experience', projects='Projects', skills='Skills', certs='Certifications and training', edu='Education and languages'),
    profile='DevSecOps engineer with a computer engineering degree from EMI (MSc level) and internship and work-study experience at JESA, Thales and CEGEDIM. I build security checks into CI/CD pipelines, harden Kubernetes clusters, and replace stored secrets with federated identity.',
    xp=[
        ('EPM Consultant (Pigment)', 'MetriWaves, Rabat', 'Sep 2026 – Oct 2026', [
            'Managed profile-based access, user provisioning and segregation of duties']),
        ('DevSecOps Engineer, internship', 'JESA, Casablanca', 'Feb 2026 – Jun 2026', [
            'Automated the deployment of a self-hosted **SonarQube** on AKS with **Terraform and Helm**, and added quality gates to Azure DevOps pipelines',
            'Ran authenticated **OWASP ZAP** scans that uncovered OWASP Top 10 vulnerabilities',
            'Removed stored secrets from pipelines with Entra ID **workload identity federation**',
            'Compared cloud and self-hosted SonarQube with a cost analysis and business case, and documented an access model aligned with **ISO 27001**']),
        ('Cloud Security Engineer, work-study', 'JESA, remote', 'Sep 2025 – Jan 2026', [
            'Hardened **Kubernetes** clusters (AKS) against the **CIS Benchmark**: network policies, least privilege, non-root containers',
            'Migrated production from Ingress NGINX to the Gateway API (Envoy) with **zero downtime**, by lowering DNS TTLs and shifting traffic progressively',
            'Centralized secrets in **HashiCorp Vault**']),
        ('DevOps Engineer, internship', 'CEGEDIM, Rabat', 'Jul 2025 – Aug 2025', [
            'Containerized a **Python** microservice and built its GitLab CI/CD pipeline; the service cut manual testing effort by **77%**']),
        ('DevOps and Cloud Engineer, work-study', 'Thales, remote', 'Feb 2025 – May 2025', [
            'Secured **GitLab CI/CD** pipelines in a defense environment: SAST, secret detection and dependency scanning',
            'Designed **AWS** architectures (EC2, VPC, IAM) following the Well-Architected Framework, and set up Prometheus and Grafana with alerting']),
    ],
    projects=[
        ('Site reliability engineering with AI: Root Cause Console', RCC, 'rootcauseconsole.online', 'Since Nov 2026', [
            'Live, open-source tool that finds the root cause of incidents from logs, metrics and deployments, with read-only access (Python, FastAPI, PostgreSQL)',
            'Fixed **19 of 20 penetration test findings**; 302 automated tests; releases stop on a failed SonarQube gate or a serious Trivy finding, and ship with an SBOM and provenance']),
        ('Kubernetes security hardening', SITE + '/projects/aks-hardening/', 'Case study', '2025', [
            'Three-tier application on AKS: non-root containers, network policies, Dockerfile policy checks (OPA, Conftest), HTTPS through the Gateway API']),
        ('Application security testing in Azure DevOps', SITE + '/projects/dast/', 'Case study', '2026', [
            'OWASP ZAP signs in to Entra ID and fails the run on a high-severity finding; Opengrep and Gitleaks block pull requests on new findings']),
        ('Jenkins on RHEL 9, provisioned with Ansible', SITE + '/blog/jenkins-on-rhel-with-ansible/', 'Article', '2026', [
            'Bare VM to running server in one command, with SELinux enforcing, firewalld and systemd']),
    ],
    skills=[
        ('Application security', 'SonarQube, OWASP ZAP, Trivy, Opengrep, Gitleaks, OWASP Dependency-Check'),
        ('CI/CD and IaC', 'GitHub Actions, GitLab CI, Azure DevOps, Jenkins, Terraform, Ansible, Helm, Argo CD'),
        ('Hardening and identity', 'CIS Benchmark, SELinux, OPA, HashiCorp Vault, Entra ID, IAM, RBAC, SSO'),
        ('Platforms', 'Kubernetes (AKS), Docker, Podman, Azure, AWS, RHEL 9, Ubuntu Server, VMware'),
        ('Monitoring and code', 'Prometheus, Grafana, Loki, Python, Bash, PowerShell'),
    ],
    certs=[('Red Hat Certified System Administrator (RHCSA)', 'rhcsa'), ('AWS Certified Solutions Architect – Associate', 'aws'),
           ('Microsoft Certified: Azure Administrator Associate', 'azure'), ('Red Hat Academy course: Linux Automation with Ansible', 'ansible')],
    edu=[('Mohammadia School of Engineers (EMI), Computer Engineering, MSc level', '2023 – 2026'), ('Preparatory classes (CPGE), Mathematics and Physics', '2021 – 2023')],
    langs='French (fluent), English (fluent), Arabic (native)',
)

FR = dict(
    lang='fr', out=ROOT / 'public/resume/Aymane-Kenbouch-CV-FR.pdf',
    role='Ingénieur DevSecOps, durcissement et sécurité cloud',
    heads=dict(xp='Expérience', projects='Projets', skills='Compétences', certs='Certifications et cours', edu='Formation et langues'),
    profile='Ingénieur DevSecOps diplômé de l’EMI (Bac+5, niveau master), avec une expérience en stage et en alternance chez JESA, Thales et CEGEDIM. J’intègre les contrôles de sécurité aux pipelines CI/CD, je durcis des clusters Kubernetes et je remplace les secrets stockés par la fédération d’identité.',
    xp=[
        ('Consultant EPM (Pigment)', 'MetriWaves, Rabat', 'sept. 2026 – oct. 2026', [
            'Gestion des accès par profil, provisioning et séparation des tâches']),
        ('Ingénieur DevSecOps, stage', 'JESA, Casablanca', 'févr. 2026 – juin 2026', [
            'Déploiement automatisé d’un **SonarQube** auto-hébergé sur AKS avec **Terraform et Helm**, et ajout de quality gates aux pipelines Azure DevOps',
            'Scans **OWASP ZAP** authentifiés, qui ont révélé des vulnérabilités de l’OWASP Top 10',
            'Suppression des secrets stockés dans les pipelines grâce à la **fédération d’identité** Entra ID',
            'Comparaison de SonarQube cloud et auto-hébergé (analyse des coûts, business case) et modèle d’accès documenté, aligné sur l’**ISO 27001**']),
        ('Ingénieur Sécurité Cloud, alternance', 'JESA, à distance', 'sept. 2025 – janv. 2026', [
            'Durcissement de clusters **Kubernetes** (AKS) selon le **CIS Benchmark** : network policies, moindre privilège, conteneurs non-root',
            'Migration de la production d’Ingress NGINX vers la Gateway API (Envoy) **sans interruption de service**, par réduction du TTL DNS et bascule progressive du trafic',
            'Centralisation des secrets dans **HashiCorp Vault**']),
        ('Ingénieur DevOps, stage', 'CEGEDIM, Rabat', 'juil. 2025 – août 2025', [
            'Conteneurisation d’un microservice **Python** et pipeline GitLab CI/CD ; le service réduit l’effort de test manuel de **77 %**']),
        ('Ingénieur DevOps et Cloud, alternance', 'Thales, à distance', 'févr. 2025 – mai 2025', [
            'Sécurisation de pipelines **GitLab CI/CD** en environnement défense : SAST, détection de secrets et analyse des dépendances',
            'Architectures **AWS** (EC2, VPC, IAM) selon le Well-Architected Framework, et surveillance Prometheus et Grafana avec alertes']),
    ],
    projects=[
        ('Ingénierie de la fiabilité (SRE) avec l’IA : Root Cause Console', RCC, 'rootcauseconsole.online', 'Depuis nov. 2026', [
            'Outil open source en ligne qui trouve la cause racine des incidents à partir des logs, métriques et déploiements, en lecture seule (Python, FastAPI, PostgreSQL)',
            '**19 des 20 points relevés par un test d’intrusion corrigés** ; 302 tests automatisés ; publication bloquée si SonarQube ou Trivy échoue, avec SBOM et provenance']),
        ('Durcissement de la sécurité Kubernetes', SITE + '/projects/aks-hardening/', 'Étude de cas', '2025', [
            'Application trois tiers sur AKS : conteneurs non-root, network policies, contrôle des Dockerfiles (OPA, Conftest), HTTPS via la Gateway API']),
        ('Tests de sécurité applicative dans Azure DevOps', SITE + '/projects/dast/', 'Étude de cas', '2026', [
            'OWASP ZAP s’authentifie auprès d’Entra ID et bloque en cas de faille élevée ; Opengrep et Gitleaks bloquent les pull requests à toute nouvelle alerte']),
        ('Jenkins sur RHEL 9, provisionné avec Ansible', SITE + '/blog/jenkins-on-rhel-with-ansible/', 'Article', '2026', [
            'D’une VM vierge à un serveur en service en une commande, avec SELinux en mode enforcing, firewalld et systemd']),
    ],
    skills=[
        ('Sécurité applicative', 'SonarQube, OWASP ZAP, Trivy, Opengrep, Gitleaks, OWASP Dependency-Check'),
        ('CI/CD et IaC', 'GitHub Actions, GitLab CI, Azure DevOps, Jenkins, Terraform, Ansible, Helm, Argo CD'),
        ('Durcissement et identité', 'CIS Benchmark, SELinux, OPA, HashiCorp Vault, Entra ID, IAM, RBAC, SSO'),
        ('Plateformes', 'Kubernetes (AKS), Docker, Podman, Azure, AWS, RHEL 9, Ubuntu Server, VMware'),
        ('Surveillance et code', 'Prometheus, Grafana, Loki, Python, Bash, PowerShell'),
    ],
    certs=EN['certs'][:3] + [('Cours Red Hat Academy : Linux Automation with Ansible', 'ansible')],
    edu=[('École Mohammadia d’Ingénieurs (EMI), ingénieur en informatique, Bac+5', '2023 – 2026'), ('CPGE, mathématiques et physique', '2021 – 2023')],
    langs='Français (courant), anglais (courant), arabe (langue maternelle)',
)

CSS = f'''
@font-face {{ font-family: H; font-weight: 400; src: url({FONTS}/hanken-grotesk-latin-400-normal.woff2); }}
@font-face {{ font-family: H; font-weight: 600; src: url({FONTS}/hanken-grotesk-latin-600-normal.woff2); }}
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ width: 210mm; height: 297mm; padding: 10mm 14mm 9mm; font: 400 8.9pt/1.32 H, sans-serif; color: #222; font-variant-ligatures: none; }}
h1 {{ font-size: 25pt; font-weight: 600; letter-spacing: -.03em; line-height: 1; color: #121212; }}
.role {{ font-size: 12.5pt; color: #861d2c; margin: 1.2mm 0 1.6mm; }}
a {{ color: inherit; text-decoration: none; }}
.contact {{ font-size: 8.8pt; }} .contact span + span::before {{ content: "|"; color: #999; margin: 0 1.8mm; }}
.profile {{ margin-top: 2.4mm; }}
h2 {{ font-size: 11pt; font-weight: 600; color: #861d2c; border-bottom: .5mm solid #ffc83c; padding-bottom: .5mm; margin: 2.7mm 0 1.3mm; }}
.row {{ display: flex; justify-content: space-between; gap: 5mm; }}
.row b {{ color: #121212; }} .row > :last-child {{ white-space: nowrap; color: #555; }}
article + article {{ margin-top: 1.4mm; }}
b {{ font-weight: 600; }}
ul {{ padding-left: 4mm; }} li::marker {{ color: #861d2c; }}
.row a {{ color: #861d2c; text-decoration: underline; text-underline-offset: .5mm; }}
.certs {{ display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; }} .certs a {{ text-decoration: underline; text-decoration-color: #c79aa1; text-underline-offset: .5mm; }}
'''


def rich(t):
    parts = escape(t, quote=False).split('**')
    return ''.join(f'<b>{p}</b>' if i % 2 else p for i, p in enumerate(parts))


def ul(items):
    return '<ul>' + ''.join(f'<li>{rich(x)}</li>' for x in items) + '</ul>'


def page(d):
    h = d['heads']
    contact = [('tel:+212689802208', '+212 689 802 208'), ('mailto:aymanekenbouch@gmail.com', 'aymanekenbouch@gmail.com')]
    links = [('https://www.linkedin.com/in/aymane-kenbouch/', 'linkedin.com/in/aymane-kenbouch'), ('https://github.com/AymaneK24', 'github.com/AymaneK24'), (SITE + '/', 'aymanek24.github.io/aymane-kenbouch')]
    line = lambda xs: '<p class="contact">' + ' '.join(f'<span><a href="{u}">{t}</a></span>' for u, t in xs) + '</p>'
    xp = ''.join(f'<article><div class="row"><span><b>{t}</b>, {w}</span><span>{when}</span></div>{ul(b)}</article>' for t, w, when, b in d['xp'])
    pr = ''.join(f'<article><div class="row"><span><b>{t}</b> (<a href="{u}">{l}</a>)</span><span>{when}</span></div>{ul(b)}</article>' for t, u, l, when, b in d['projects'])
    sk = ''.join(f'<p><b>{a}:</b> {b}</p>' for a, b in d['skills']).replace(':</b>', '&nbsp;:</b>' if d['lang'] == 'fr' else ':</b>')
    ce = ''.join(f'<p><a href="{CERT[k]}">{n}</a></p>' for n, k in d['certs'])
    ed = ''.join(f'<div class="row"><span>{t}</span><span>{when}</span></div>' for t, when in d['edu'])
    return f'''<!doctype html><html lang="{d['lang']}"><head><meta charset="utf-8"><title>Aymane Kenbouch, {d['role']}</title><style>{CSS}</style></head><body>
<h1>Aymane Kenbouch</h1><p class="role">{d['role']}</p>{line(contact)}{line(links)}
<p class="profile">{d['profile']}</p>
<h2>{h['xp']}</h2>{xp}<h2>{h['projects']}</h2>{pr}<h2>{h['skills']}</h2>{sk}
<h2>{h['certs']}</h2><div class="certs">{ce}</div><h2>{h['edu']}</h2>{ed}<p>{d['langs']}</p></body></html>'''


with sync_playwright() as p:
    browser = p.chromium.launch()
    for d in (EN, FR):
        src = ROOT / 'resume' / f".{d['lang']}.html"
        src.write_text(page(d), encoding='utf-8')
        tab = browser.new_page()
        tab.goto(src.as_uri())
        tab.evaluate('document.fonts.ready')
        spare = tab.evaluate("297/25.4*96 - document.body.lastElementChild.getBoundingClientRect().bottom")
        if spare < 30:
            raise SystemExit(f"{d['lang']}: the text no longer fits on one page ({spare:.0f}px left)")
        tab.pdf(path=str(d['out']), prefer_css_page_size=True, print_background=True, tagged=True)
        src.unlink()
        print(d['out'].relative_to(ROOT), f'{spare:.0f}px left')
    browser.close()
