export default function PageHead({ title, lede, crumbs }: { title: string; lede?: string; crumbs?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div className="wrap">
        {crumbs ? <p className="crumbs">{crumbs}</p> : null}
        <h1>{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
      </div>
    </div>
  );
}
