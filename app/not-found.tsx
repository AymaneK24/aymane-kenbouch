import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Page not found</h1>
      <p className="lede">This address doesn’t exist, or the page has moved.</p>
      <p><Link href="/">Go to the home page</Link></p>
    </div>
  );
}
