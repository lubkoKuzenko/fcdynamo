export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Завантаження">
      <section className="pt-32 pb-10 md:pt-40 md:pb-14">
        <div className="container-site flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="skeleton h-[clamp(2.25rem,5vw,4.25rem)] w-2/3 max-w-xl rounded-[var(--radius-card)]" />
          <div className="flex w-full max-w-md flex-col gap-3">
            <div className="skeleton h-4 w-1/3 rounded-full" />
            <div className="skeleton h-4 w-full rounded-full" />
            <div className="skeleton h-4 w-4/5 rounded-full" />
          </div>
        </div>
      </section>
      <div className="container-site grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col gap-4">
            <div className="skeleton h-72 rounded-[var(--radius-card)] md:h-[22rem]" />
            <div className="skeleton h-5 w-11/12 rounded-full" />
            <div className="skeleton h-5 w-2/3 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
