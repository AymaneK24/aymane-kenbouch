// Architecture diagrams, one per project file name. Drawn by components/Diagram.tsx.
// The canvas is 1080 wide. A node's `at` is [column, row]; an edge joins two nodes, or follows `path` points.
export type Node = { id: string; at: [number, number]; title: string; sub?: string[]; main?: boolean };
export type Edge = {
  from?: string; to?: string; path?: [number, number][];
  label?: string[]; labelAt?: [number, number]; anchor?: 'start' | 'middle'; shift?: number; dashed?: boolean;
};
export type DiagramSpec = {
  cols: number[]; rows: number[]; w: number; height: number;
  frames?: { x: number; y: number; w: number; h: number; label: string }[];
  nodes: Node[]; edges: Edge[];
};
export const NODE_H = 88;

const THREE = { cols: [2, 415, 828], w: 250 };
const FOUR = { cols: [2, 284, 566, 848], w: 216 };

export const DIAGRAMS: Record<string, DiagramSpec> = {
  'root-cause-console': {
    ...THREE, rows: [2, 260], height: 350,
    nodes: [
      { id: 'sig', at: [0, 0], title: 'Monitoring and deploys', sub: ['Prometheus, Loki, Kubernetes,', 'CloudWatch, Azure Monitor'] },
      { id: 'rcc', at: [1, 0], title: 'Root Cause Console', sub: ['detects, groups, investigates,', 'checks its own answer'], main: true },
      { id: 'al', at: [2, 0], title: 'Alerts', sub: ['Slack, Teams, Google Chat,', 'email with the PDF report'] },
      { id: 'web', at: [0, 1], title: 'Web console', sub: ['single sign-on, roles, audit log'] },
      { id: 'llm', at: [1, 1], title: 'Model', sub: ['Claude, Gemini or Ollama'] },
      { id: 'eng', at: [2, 1], title: 'On-call engineer', sub: ['reads the evidence, applies the fix'] },
    ],
    edges: [
      { from: 'sig', to: 'rcc', label: ['1. Polls, read-only'] },
      { from: 'rcc', to: 'llm', label: ['2. Model asks, console runs', 'read-only queries'], labelAt: [552, 170], anchor: 'start' },
      { from: 'rcc', to: 'al', label: ['3. Cause, evidence'] },
      { from: 'al', to: 'eng', label: ['4. A person', 'decides'], labelAt: [965, 170], anchor: 'start' },
      { path: [[450, 90], [450, 185], [127, 185], [127, 260]], label: ['problems, charts, reports'], labelAt: [288, 176] },
    ],
  },
  'aks-hardening': {
    ...THREE, rows: [2, 220], height: 310,
    nodes: [
      { id: 'ado', at: [0, 0], title: 'Azure Pipelines', sub: ['builds only what changed'] },
      { id: 'sq', at: [1, 0], title: 'SonarQube', sub: ['code quality and security'] },
      { id: 'hub', at: [2, 0], title: 'Docker Hub', sub: ['image tag is the build ID'] },
      { id: 'usr', at: [0, 1], title: 'Users', sub: ['browser'] },
      { id: 'gw', at: [1, 1], title: 'Gateway API', sub: ['Contour, Let’s Encrypt TLS'] },
      { id: 'aks', at: [2, 1], title: 'AKS cluster', sub: ['non-root pods, network policies'], main: true },
    ],
    edges: [
      { from: 'ado', to: 'sq', label: ['1. Scan'] },
      { from: 'sq', to: 'hub', label: ['2. Build and push'] },
      { from: 'hub', to: 'aks', label: ['3. Rolling', 'deploy'], labelAt: [965, 150], anchor: 'start' },
      { from: 'usr', to: 'gw', label: ['HTTPS'] },
      { from: 'gw', to: 'aks', label: ['HTTPRoute'] },
    ],
  },
  dast: {
    ...THREE, rows: [2, 280], height: 370,
    nodes: [
      { id: 'rep', at: [0, 0], title: 'Reports', sub: ['HTML and JSON artifacts'] },
      { id: 'var', at: [1, 0], title: 'Variable group', sub: ['client ID and secret'] },
      { id: 'zap', at: [2, 0], title: 'OWASP ZAP', sub: ['Docker container'] },
      { id: 'ent', at: [0, 1], title: 'Entra ID', sub: ['app registration'] },
      { id: 'pipe', at: [1, 1], title: 'Azure Pipelines', sub: ['scan task'], main: true },
      { id: 'api', at: [2, 1], title: 'Protected API', sub: ['/api/dashboard'] },
    ],
    edges: [
      { from: 'var', to: 'pipe', label: ['1. Read credentials'], labelAt: [552, 140], anchor: 'start' },
      { from: 'pipe', to: 'ent', label: ['2. Request token'], shift: -14 },
      { from: 'ent', to: 'pipe', label: ['3. Bearer token'], shift: 18, labelAt: [333, 362] },
      { from: 'pipe', to: 'api', label: ['4. Get OpenAPI file'] },
      { path: [[610, 280], [610, 215], [870, 215], [870, 90]], label: ['5. Run ZAP with token and spec'], labelAt: [742, 206] },
      { from: 'zap', to: 'api', label: ['6. Scan with', 'the token'], labelAt: [965, 150], anchor: 'start' },
      { path: [[470, 280], [470, 215], [127, 215], [127, 90]], label: ['7. Publish reports'], labelAt: [298, 206] },
    ],
  },
  sonar: {
    ...FOUR, rows: [36, 290], height: 380,
    frames: [{ x: 548, y: 2, w: 530, h: 142, label: 'AKS cluster' }],
    nodes: [
      { id: 'usr', at: [0, 0], title: 'Users', sub: ['sign in with Entra ID (SAML)'] },
      { id: 'edge', at: [1, 0], title: 'Azure edge', sub: ['Private Link, then an', 'internal load balancer'] },
      { id: 'gw', at: [2, 0], title: 'Envoy Gateway', sub: ['Gateway API, HTTPRoute'] },
      { id: 'sq', at: [3, 0], title: 'SonarQube Server', sub: ['NetworkPolicy,', 'ConfigMap, Secret'], main: true },
      { id: 'reg', at: [1, 1], title: 'Container registry', sub: ['images'] },
      { id: 'pg', at: [2, 1], title: 'Azure PostgreSQL', sub: ['Flexible Server'] },
      { id: 'ssd', at: [3, 1], title: 'Premium SSD v2', sub: ['data, extensions, logs'] },
    ],
    edges: [
      { from: 'usr', to: 'edge' }, { from: 'edge', to: 'gw' }, { from: 'gw', to: 'sq' },
      { from: 'sq', to: 'ssd', label: ['volumes'], labelAt: [966, 240], anchor: 'start' },
      { path: [[915, 124], [915, 240], [674, 240], [674, 290]], label: ['Private Link'], labelAt: [794, 231] },
      { path: [[880, 124], [880, 190], [392, 190], [392, 290]], label: ['pulls images'], labelAt: [470, 181] },
    ],
  },
  'devsecops-netflix': {
    ...FOUR, rows: [2, 176, 370], height: 460,
    nodes: [
      { id: 'gh', at: [0, 0], title: 'GitHub', sub: ['push starts Jenkins'] },
      { id: 'sq', at: [1, 0], title: 'SonarQube', sub: ['code analysis, quality gate'] },
      { id: 'dc', at: [2, 0], title: 'Dependency-Check', sub: ['CVEs in npm packages'] },
      { id: 'tf', at: [3, 0], title: 'Trivy', sub: ['repository scan'] },
      { id: 'dk', at: [3, 1], title: 'Docker', sub: ['build, push to Docker Hub'] },
      { id: 'ti', at: [2, 1], title: 'Trivy', sub: ['image scan'] },
      { id: 'dp', at: [1, 1], title: 'Deploy', sub: ['container on EC2'], main: true },
      { id: 'em', at: [0, 1], title: 'Email', sub: ['result and scan reports'] },
      { id: 'pr', at: [1, 2], title: 'Prometheus', sub: ['server and Jenkins metrics'] },
      { id: 'gr', at: [2, 2], title: 'Grafana', sub: ['dashboards'] },
    ],
    edges: [
      { from: 'gh', to: 'sq' }, { from: 'sq', to: 'dc' }, { from: 'dc', to: 'tf' }, { from: 'tf', to: 'dk' },
      { from: 'dk', to: 'ti' }, { from: 'ti', to: 'dp' }, { from: 'dp', to: 'em' },
      { from: 'dp', to: 'pr', label: ['metrics, to a second EC2 instance'], labelAt: [404, 322], anchor: 'start' }, { from: 'pr', to: 'gr' },
    ],
  },
  'ai-tests': {
    ...THREE, rows: [2, 220], height: 310,
    nodes: [
      { id: 'jira', at: [0, 0], title: 'Jira', sub: ['uncovered stories in the sprint'] },
      { id: 'val', at: [1, 0], title: 'Validate the story', sub: ['title, criteria, description'] },
      { id: 'llm', at: [2, 0], title: 'LLM', sub: ['sets targets, writes test cases'], main: true },
      { id: 'chk', at: [2, 1], title: 'Check against the targets', sub: ['number of cases and steps'] },
      { id: 'xray', at: [1, 1], title: 'Xray', sub: ['tests linked to the story'] },
    ],
    edges: [
      { from: 'jira', to: 'val', label: ['User stories'] }, { from: 'val', to: 'llm', label: ['Valid stories'] },
      { path: [[900, 90], [900, 220]] },
      { path: [[1000, 220], [1000, 90]], label: ['retry'], labelAt: [1012, 160], anchor: 'start', dashed: true },
      { from: 'chk', to: 'xray', label: ['Passing cases'] },
      { path: [[415, 264], [127, 264], [127, 90]], label: ['Story is covered'], labelAt: [271, 255] },
    ],
  },
};
