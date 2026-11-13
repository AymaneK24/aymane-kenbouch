---
title: "StreamGuard: DevSecOps pipeline and monitoring on AWS"
summary: "A Jenkins pipeline on AWS EC2 that checks a streaming web app with SonarQube, OWASP Dependency-Check and Trivy before shipping it as a Docker container, with Prometheus and Grafana watching the server and the pipeline, and email alerts on every build."
result: "Every commit scanned 4 ways before it ships"
categories: ["CI/CD", "Security", "Cloud"]
tags:
  [
    "Jenkins",
    "Trivy",
    "Grafana",
    "SonarQube",
    "OWASP Dependency-Check",
    "Prometheus",
    "Docker",
    "AWS EC2",
  ]
stack:
  - { name: "Jenkins", does: "The pipeline on EC2: checkout, scans, build, deploy and email." }
  - { name: "SonarQube", does: "Static analysis with a quality gate the build waits for." }
  - { name: "OWASP Dependency-Check", does: "Known CVEs in the npm dependencies." }
  - { name: "Trivy", does: "Scans the repository, then the pushed image." }
  - { name: "Docker", does: "Builds the image, pushes it to Docker Hub and runs the app." }
  - { name: "AWS EC2", does: "Two instances: CI/CD server and monitoring server." }
  - { name: "Prometheus", does: "Collects server and Jenkins metrics." }
  - { name: "Grafana", does: "Dashboards for the server and the pipeline." }
role: "DevSecOps Engineer, personal project"
year: 2025
order: 4
live: ""
repo: "https://github.com/AymaneK24/DevSecOps_Netflix_Monitoring-Alerting"
cover:
  image: "/images/projects/devsecops-netflix/cover.png"
  alt: "Architecture: GitHub triggers Jenkins on an EC2 t2.large; SonarQube, quality gate, npm install, OWASP Dependency-Check, Trivy FS scan, Docker build and push, Trivy image scan, deploy as a container, email notification; Prometheus and Grafana on a second EC2"
---

## The goal

Shipping a container is easy. Shipping one you can **trust** is the hard part: the code can hide bugs and secrets, the npm dependencies can carry known CVEs, and the base image can bring its own vulnerabilities. Once it runs, nobody notices when the server or the pipeline starts to struggle.

StreamGuard is a complete DevSecOps loop around a real web application, a React streaming catalogue (an open-source Netflix-style clone that uses the TMDB movie API). Every push goes through **four security checks** before it's deployed, and **two dashboards** keep an eye on the result.

![The streaming app running in its Docker container, showing a featured movie and the Popular Movies row](/images/projects/devsecops-netflix/app.png "The deployed app, served by its Docker container on EC2")

## Architecture

Two EC2 instances, each with one job:

| Instance          | Type                      | Runs                                                            |
| ----------------- | ------------------------- | --------------------------------------------------------------- |
| CI/CD server      | t2.large (2 vCPU, 8 GiB)  | Jenkins, SonarQube (container), Docker, Trivy, the deployed app |
| Monitoring server | t2.medium (2 vCPU, 4 GiB) | Prometheus, Grafana, Node Exporter                              |

The pipeline, in order:

1. **Checkout** the code from GitHub.
2. **SonarQube analysis**, then wait for the **quality gate**.
3. **npm install** with NodeJS 16.
4. **OWASP Dependency-Check** on the dependencies: known CVEs in npm packages.
5. **Trivy filesystem scan** of the repository: vulnerabilities, secrets and misconfigurations.
6. **Docker build and push** to Docker Hub.
7. **Trivy image scan** of the pushed image: OS packages in the base image.
8. **Deploy** the image as a container on port 8081.
9. **Email** the build result with the scan reports attached.

## Prerequisites

- An AWS account and two **Ubuntu 22.04** EC2 instances (sizes in the table above), each with an Elastic IP.
- A security group that opens only what you use, **to your own IP**:

| Port | Service                                         |
| ---- | ----------------------------------------------- |
| 8080 | Jenkins                                         |
| 9000 | SonarQube                                       |
| 8081 | The app                                         |
| 9090 | Prometheus                                      |
| 3000 | Grafana                                         |
| 9100 | Node Exporter (from the monitoring server only) |

- A free **TMDB API key** (themoviedb.org), a **Docker Hub** account and a **Gmail app password** for notifications.

## Steps

### 1. Run the app by hand first

Before automating anything, prove the app builds and runs:

```bash title="CI/CD server"
sudo apt-get install -y docker.io
sudo usermod -aG docker $USER && newgrp docker
docker build --build-arg TMDB_V3_API_KEY=<your-tmdb-key> -t netflix .
docker run -d --name netflix -p 8081:80 netflix:latest
```

Without the TMDB key the page loads but stays empty, which is a quick way to check the key is really being passed.

### 2. Security tools

SonarQube runs as a container, and Trivy is installed from its official repository:

```bash title="CI/CD server"
docker run -d --name sonar -p 9000:9000 sonarqube:lts-community
trivy image netflix:latest
```

### 3. Jenkins

Install Jenkins (Java 17 or later), then:

- **Plugins**: Eclipse Temurin Installer, SonarQube Scanner, NodeJS, OWASP Dependency-Check, Docker Pipeline, Email Extension, Prometheus metrics.
- **Tools**: `jdk17`, `node16`, `sonar-scanner`, `DP-Check`.
- **Credentials**: the SonarQube token (`Sonar-token`) and Docker Hub (`docker`).
- Add the `jenkins` user to the `docker` group so the pipeline can build images: `sudo usermod -aG docker jenkins && sudo systemctl restart jenkins`.

### 4. The pipeline

```groovy title="Jenkinsfile (security stages)"
stage('SonarQube Analysis') {
  steps {
    withSonarQubeEnv('sonar-server') {
      sh '$SCANNER_HOME/bin/sonar-scanner -Dsonar.projectName=Netflix -Dsonar.projectKey=Netflix'
    }
  }
}
stage('Quality Gate') {
  steps { waitForQualityGate abortPipeline: false, credentialsId: 'Sonar-token' }
}
stage('OWASP Dependency-Check') {
  steps {
    dependencyCheck additionalArguments: '--scan ./ --disableYarnAudit --disableNodeAudit', odcInstallation: 'DP-Check'
    dependencyCheckPublisher pattern: '**/dependency-check-report.xml'
  }
}
stage('Trivy FS Scan') {
  steps { sh 'trivy fs . > trivyfs.txt' }
}
stage('Docker Build & Push') {
  steps {
    script {
      withDockerRegistry(credentialsId: 'docker', toolName: 'docker') {
        sh 'docker build --build-arg TMDB_V3_API_KEY=$TMDB_KEY -t aymanekh24/netflix:latest .'
        sh 'docker push aymanekh24/netflix:latest'
      }
    }
  }
}
stage('Trivy Image Scan') {
  steps { sh 'trivy image aymanekh24/netflix:latest > trivyimage.txt' }
}
stage('Deploy') {
  steps { sh 'docker run -d --name netflix -p 8081:80 aymanekh24/netflix:latest' }
}
```

The full `Jenkinsfile` is in the [repository](https://github.com/AymaneK24/DevSecOps_Netflix_Monitoring-Alerting).

### 5. Monitoring

Node Exporter publishes the server's CPU, memory, disk and network metrics, and the Jenkins Prometheus plugin publishes pipeline metrics on `/prometheus`. Prometheus scrapes both, and Grafana draws them:

```yaml title="prometheus.yml (scrape jobs)"
scrape_configs:
  - job_name: node_exporter
    static_configs:
      - targets: ["<cicd-server-ip>:9100"]
  - job_name: jenkins
    metrics_path: /prometheus
    static_configs:
      - targets: ["<cicd-server-ip>:8080"]
```

### 6. Email notifications

In Jenkins, configure **Extended E-mail Notification** with `smtp.gmail.com` and a Gmail **app password** (it requires 2-step verification on the account). Then each build sends its result and the Trivy reports:

```groovy title="Jenkinsfile (post)"
post {
  always {
    emailext subject: "${currentBuild.result}: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
             body: "Build ${env.BUILD_URL}",
             to: '<your-email>',
             attachmentsPattern: 'trivyfs.txt,trivyimage.txt'
  }
}
```

## Results

**Code quality:** the SonarQube quality gate **passed**, with 0 bugs, 0 vulnerabilities and an A rating for reliability, security and maintainability. It also flagged **4 security hotspots** to review and 18 code smells.

![SonarQube overview of the Netflix project: quality gate passed, 0 bugs, 0 vulnerabilities, 4 security hotspots](/images/projects/devsecops-netflix/sonarqube.png "SonarQube: quality gate passed, 4 security hotspots to review")

**Container image:** the Trivy image scan found **7 HIGH vulnerabilities** in the Alpine 3.20.6 base image (libexpat, libxml2, libxslt), **all with a fixed version available**. That's exactly the kind of finding a code scanner can never see: the fix is a newer base image, not a code change.

![Trivy image scan: 7 HIGH vulnerabilities in Alpine 3.20.6 packages, each with a fixed version](/images/projects/devsecops-netflix/trivy-image.png "Trivy: 7 HIGH findings in the base image, all fixable by updating it")

**Delivery:** the pipeline pushes the scanned image to Docker Hub, and deploys it as a container on the CI/CD server.

![Docker Hub repository aymanekh24/netflix with the latest tag](/images/projects/devsecops-netflix/dockerhub.png "The image on Docker Hub, pushed by the pipeline")

**Monitoring:** one Grafana dashboard tracks the server's health, and another tracks Jenkins: build queue, executors, job durations and JVM memory.

![Grafana Node Exporter dashboard: CPU, memory, disk and network for the CI/CD server](/images/projects/devsecops-netflix/grafana-node-exporter.png "Server health: Node Exporter Full dashboard")

![Grafana Jenkins dashboard: job queue, executors, JVM memory, job duration](/images/projects/devsecops-netflix/grafana-jenkins.png "Pipeline health: Jenkins performance dashboard")

## What I'd harden next

This first version reports problems but lets the build continue. In production I would:

- **Block on findings**: `abortPipeline: true` on the quality gate, and `trivy image --exit-code 1 --severity HIGH,CRITICAL` so a HIGH CVE stops the deployment.
- **Keep the TMDB key out of the image**: pass it from Jenkins credentials at run time instead of a build argument, which stays readable in the image history.
- **Never `chmod 777` the Docker socket**: group membership is enough, and rootless Docker or Kaniko is better.
- **Pin and refresh the base image**, and rebuild on a schedule so fixes like the 7 above are picked up automatically.
- **Alert, not just display**: Grafana alert rules on disk space, failed builds and the Jenkins queue, sent to email or Slack.
- **Infrastructure as code**: create the two EC2 instances and security groups with Terraform, and configure them with Ansible.
