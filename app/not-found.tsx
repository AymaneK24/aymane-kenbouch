import Link from 'next/link';
import PageHead from '@/components/PageHead';

export default function NotFound() {
  return (
    <>
      <PageHead title="Page not found" lede="That page doesn’t exist." />
      <div className="wrap"><Link className="ob" href="/">Back to home</Link></div>
    </>
  );
}
