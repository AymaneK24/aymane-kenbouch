---
title: "From a bare RHEL VM to a running Jenkins, with one Ansible command"
date: 2026-11-01
category: "CI/CD"
tags: ["ansible", "jenkins", "rhel", "automation"]
excerpt: "Installing Jenkins by hand works once. Here is how I provision it on Red Hat Enterprise Linux with Ansible roles, so the server can be rebuilt identically in minutes, plus the mistakes I hit on the way."
draft: false

cover:
  image: "/images/blog/jenkins-ansible-rhel/cover.png"
  alt: "Ansible reads its roles, connects to the RHEL VM over SSH, installs Jenkins, and the admin unlocks it in the browser"
---

Most Jenkins servers start the same way: someone follows a tutorial, types twenty commands over SSH, tweaks a firewall rule, and it works. Six months later nobody remembers which Java version was installed, why port 8080 is open, or what was changed in the systemd unit. When the VM dies, rebuilding it is an archaeology project.

The fix is to stop installing servers by hand and **describe them as code**. In this post I provision a Red Hat Enterprise Linux 9 VM and install Jenkins on it with Ansible: one command, from a bare VM to the Jenkins setup wizard, and the same result every time it runs.

## What is Jenkins?

[Jenkins](https://www.jenkins.io/) is an open-source automation server, and one of the most widely used CI/CD tools. It watches your repositories and runs **pipelines**: build the code, run the tests, scan it, package it and deploy it.

A Jenkins installation has two kinds of machines:

- **The controller** stores the configuration, schedules jobs, keeps the build history and serves the web UI.
- **Agents** are the machines that actually run the builds. Each agent has **labels** (`linux`, `windows`, `docker`…) and a pipeline asks for the label it needs.

Its strength is its ecosystem: thousands of plugins connect it to Git, Docker, Kubernetes, cloud providers, security scanners and chat tools.

## What is Ansible?

[Ansible](https://docs.ansible.com/) is a configuration management and automation tool. You describe the **state** a server should be in, and Ansible makes it so.

- **Agentless.** It connects over plain SSH and runs small Python modules on the target. Nothing to install on the servers.
- **Declarative and idempotent.** A task says "Jenkins installed, port 8080 open", not "run these commands". Run it twice and the second run changes nothing.
- **Readable.** Playbooks are YAML, so they can be reviewed in a merge request like any other code.

The vocabulary you need for this post: the **inventory** lists the servers, a **playbook** maps groups of servers to **roles**, and a role groups the **tasks**, **handlers** and **templates** for one job.

## Why provision Jenkins with Ansible?

A single controller is only the start. Real Jenkins setups grow into a **controller plus agents for different environments**:

![Jenkins controller connected to four kinds of agents: Linux, Windows, Docker containers and Kubernetes pods, each with a label](/images/blog/jenkins-ansible-rhel/agents.png "A controller and agents for different environments, picked by label")

- A **Linux agent** builds Java, Python or Node projects and container images.
- A **Windows agent** builds .NET applications and installers, which a Linux machine can't do.
- **Docker agents** start a fresh container for each build, with exactly the tools that build needs, then delete it.
- **Kubernetes pods** do the same at scale, and scale down to zero when nobody is building.
- Separate agents per **environment** (dev, staging, prod) keep production credentials on machines that only run production deployments.

A pipeline just asks for a label, and Jenkins sends the job to a matching agent:

```groovy title="Jenkinsfile"
pipeline {
  agent { label 'windows' }
  stages {
    stage('Build') { steps { bat 'dotnet build -c Release' } }
  }
}
```

Every VM in that picture needs the same care: Java, users, firewall rules, SELinux and tools in the right versions. With Ansible, the controller and every agent come from the **same versioned roles**. Adding an agent is one inventory line, and a dead controller is rebuilt in minutes instead of days.

## The lab

![The laptop runs Ansible in WSL and connects over SSH to a RHEL 9 VM, which ends up running Jenkins on port 8080](/images/blog/jenkins-ansible-rhel/lab.png "The lab: Ansible on the laptop, Jenkins on a RHEL 9 VM")

|                       | Used here                                                          |
| --------------------- | ------------------------------------------------------------------ |
| Control node          | Windows laptop with WSL (Ubuntu) and Ansible                       |
| Target                | RHEL 9 VM on the local network, `192.168.100.33`                   |
| Access                | an SSH key for a sudo user on the VM                               |
| Software repositories | a registered RHEL VM (or Rocky / AlmaLinux 9) with internet access |

### Prerequisites

1. **Ansible on the control node.** Ansible doesn't run natively on Windows, so use WSL:
   ```bash
   sudo apt install -y pipx && pipx install --include-deps ansible
   ```
2. **A RHEL 9 VM** with a user in the `wheel` group, so it can use sudo:
   ```bash
   sudo usermod -aG wheel server
   ```
3. **SSH key access** to that user. `ssh-copy-id` installs the key for the user you name, so name it:
   ```bash
   ssh-copy-id -i ~/.ssh/id_rsa.pub server@192.168.100.33
   ssh server@192.168.100.33      # must log in with no password
   ```

## The Ansible project

```text
ansible-jenkins/
├── ansible.cfg
├── inventory
├── group_vars/jenkins.yml
├── requirements.yml
├── site.yml
└── roles/
    ├── common/      # packages, time zone, firewalld, SELinux
    └── jenkins/     # Java, repository, Jenkins, port, firewall, health check
```

### 1. Inventory and configuration

```ini title="inventory"
[jenkins]
rhel-jenkins ansible_host=192.168.100.33 ansible_user=server
```

```ini title="ansible.cfg"
[defaults]
inventory = inventory
roles_path = roles
private_key_file = ~/.ssh/id_rsa

[privilege_escalation]
become_method = sudo
```

All settings live in one place, so changing the port or the Java version never means editing a task:

```yaml title="group_vars/jenkins.yml"
timezone: Africa/Casablanca
jenkins_port: 8080
jenkins_java_package: java-21-openjdk
jenkins_java_opts: "-Djava.awt.headless=true -Xms512m -Xmx1024m"
```

### 2. The playbook

```yaml title="site.yml"
- name: Provision a RHEL server and install Jenkins
  hosts: jenkins
  become: true
  pre_tasks:
    - name: Stop early if the target is not a Red Hat family system
      ansible.builtin.assert:
        that:
          - ansible_facts['os_family'] == 'RedHat'
          - ansible_facts['distribution_major_version'] | int >= 9
  roles:
    - role: common
      tags: [common]
    - role: jenkins
      tags: [jenkins]
```

### 3. The Jenkins role

The heart of the role is the official LTS repository. **Watch the signing key**: Jenkins rotated its repository key for LTS 2.541.1 (January 2026), so most tutorials, which still import the 2023 key, now fail the GPG check.

```yaml title="roles/jenkins/defaults/main.yml"
jenkins_repo_file: https://pkg.jenkins.io/rpm-stable/jenkins.repo
jenkins_repo_key: https://pkg.jenkins.io/rpm-stable/jenkins.io-2026.key
```

```yaml title="roles/jenkins/tasks/main.yml (excerpt)"
- name: Install Java and fontconfig
  ansible.builtin.dnf:
    name: ["{{ jenkins_java_package }}", fontconfig]
    state: present

- name: Import the Jenkins repository signing key
  ansible.builtin.rpm_key:
    key: "{{ jenkins_repo_key }}"

- name: Add the Jenkins LTS repository
  ansible.builtin.get_url:
    url: "{{ jenkins_repo_file }}"
    dest: /etc/yum.repos.d/jenkins.repo
    mode: "0644"

- name: Install Jenkins
  ansible.builtin.dnf:
    name: jenkins
    state: present

- name: Set the Jenkins port and Java options
  ansible.builtin.template:
    src: override.conf.j2
    dest: /etc/systemd/system/jenkins.service.d/override.conf
    mode: "0644"
  notify: [Reload systemd, Restart Jenkins]

- name: Open the Jenkins port in firewalld
  ansible.posix.firewalld:
    port: "{{ jenkins_port }}/tcp"
    permanent: true
    immediate: true
    state: enabled

- name: Wait until Jenkins answers
  ansible.builtin.uri:
    url: "http://127.0.0.1:{{ jenkins_port }}/login"
  register: jenkins_login
  until: jenkins_login.status == 200
  retries: 30
  delay: 5
```

The port is set in a **systemd override**, never in the packaged unit file, so a Jenkins upgrade can't overwrite it:

```ini title="roles/jenkins/templates/override.conf.j2"
[Service]
Environment="JENKINS_PORT={{ jenkins_port }}"
Environment="JAVA_OPTS={{ jenkins_java_opts }}"
```

A few design choices worth copying:

- **SELinux stays enforcing.** If you change the port, the role labels it with `seport` instead of turning SELinux off.
- **Handlers** restart Jenkins only when its configuration actually changed.
- **A health check** waits for the login page, so a green run means Jenkins really answers, not just that a package was installed.
- The last tasks **read the initial admin password** and print it, so you never have to SSH in to finish the setup.

## Running it

Check that Ansible reaches the VM, then run the playbook. `-K` asks for the sudo password of the remote user.

```bash
ansible jenkins -m ping -K
ansible-playbook site.yml -K
```

![Terminal: ansible ping returns pong, then the playbook gathers facts and runs the common role](/images/blog/jenkins-ansible-rhel/playbook-start.png "The VM answers, the OS check passes and the common role runs")

The common role installs the base packages and keeps firewalld and SELinux on. Then the Jenkins role adds the repository and installs Jenkins. The SELinux port task is skipped because 8080 is the default.

![Terminal: the Jenkins repository is added, Jenkins installed, the systemd override written](/images/blog/jenkins-ansible-rhel/playbook-install.png "The Jenkins role: repository, package and systemd override")

The handlers reload systemd and restart Jenkins once, the health check passes, and the play prints the URL and the initial admin password:

![Terminal: the play ends with the Jenkins URL and the initial admin password (hidden), and a recap with failed=0](/images/blog/jenkins-ansible-rhel/playbook-done.png "20 tasks ok, 10 changed, 0 failed: Jenkins is up")

**Run it a second time.** The recap should show `changed=0`. That second, quiet run is the proof that the playbook describes a state instead of replaying commands.

## Finishing the setup in the browser

Open `http://192.168.100.33:8080`, paste the password from the playbook output, and choose **Install suggested plugins**. The screenshots are in French because that's my browser's language.

![The Jenkins setup wizard installing the suggested plugins: Folders, Git, Pipeline, Credentials Binding and more](/images/blog/jenkins-ansible-rhel/plugins.png "The setup wizard installs the suggested plugins")

Create the first admin user, keep the instance URL, and Jenkins is ready: **Jenkins 2.580.2 LTS** running on RHEL 9, provisioned without a single manual command on the server.

![The Jenkins dashboard: Welcome to Jenkins, with create a job and set up an agent](/images/blog/jenkins-ansible-rhel/dashboard.png "The Jenkins dashboard, ready for the first pipeline")

## What went wrong (so it doesn't for you)

Every one of these happened during this lab:

| Symptom                                                      | Cause                                                                              | Fix                                                                              |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `ssh 192.168.100.33` asks for a password after `ssh-copy-id` | The key was installed for `server`, but SSH used my local username                 | `ssh server@…`, or `User` in `~/.ssh/config`, or `ansible_user` in the inventory |
| Password prompt for a user that doesn't exist                | OpenSSH hides which users exist, to stop username guessing                         | Read `journalctl -u sshd`: it shows `Invalid user`                               |
| `Missing sudo password` even on `ping`                       | `become = True` in `ansible.cfg` runs every command with sudo                      | Add `-K`, or keep `become` in playbooks only                                     |
| `Incorrect sudo password`                                    | The prompt wants the **remote** user's password, and that user wasn't in `sudoers` | `usermod -aG wheel server`                                                       |
| `Expected key=value host variable assignment`                | An IP written bare in the inventory                                                | `ansible_host=192.168.100.33`                                                    |
| `Could not detect which major revision of dnf`               | The Python bindings for that VM's dnf were missing                                 | Install `python3-dnf` (dnf4) or `python3-libdnf5` (dnf5)                         |
| GPG check failed on `jenkins`                                | Old repository signing key                                                         | `jenkins.io-2026.key`                                                            |

## What's next

- **Add agents with the same roles**: a second VM as a Linux agent, connected over SSH, with its own label.
- **Configuration as Code (JCasC)**: manage users, credentials and agents in a YAML file, deployed by Ansible, so even the setup wizard disappears.
- **HTTPS**: an Nginx reverse proxy role in front of Jenkins, then close port 8080.
- **Test the roles**: Molecule runs them in throwaway containers on every merge request.

The full project is a few small files, but it changes how you treat a server: not something you install, but something you can **rebuild on demand**.
