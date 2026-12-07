export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col sm:mb-7 gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] font-bold leading-tight text-heading sm:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3 [&>*]:flex-1 sm:[&>*]:flex-none">{children}</div>}
    </div>
  );
}
