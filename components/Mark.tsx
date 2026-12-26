// The logo: a bird in flight on yellow. app/icon.svg (browser tab) and app/apple-icon.png (phones) use the same drawing.
export default function Mark() {
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#ffc83c" />
      <path transform="translate(3.6 5.6) scale(1.75)" d="M2 16.4C4.4 12 8.2 10.8 11.4 12.4C13.4 13.4 14.8 15.4 15.8 17.8C17.4 13.2 20.6 9.4 25 8.4C27 8 28.8 8.4 30.4 9.6C28.6 9.4 26.6 9.8 24.8 10.8C21.2 12.8 18.6 16.4 17 20.8C16.6 22 15.2 22.1 14.7 21C13.6 18.2 12.2 15.8 10.2 14.6C7.8 13.2 4.6 14 2 16.4Z" fill="#121212" stroke="#121212" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}
