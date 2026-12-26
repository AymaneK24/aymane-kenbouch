import type { Metadata } from 'next';
import ProjectList from '@/components/ProjectList';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects' };

export default function Projects() {
  return (
    <div className="wrap page">
      <h1>Projects</h1>
      <p className="lede">Each case study covers the problem, how I built the solution, and what I would change next.</p>
      <ProjectList projects={getProjects()} />
    </div>
  );
}
