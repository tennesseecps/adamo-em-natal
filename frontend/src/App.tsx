export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <section className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-sm">
        <p className="text-sm tracking-widest text-teal-700">
          VERAO 2026 / 2027
        </p>
        <h1 className="mt-4 text-4xl font-bold">
          Adamo em Natal
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Nove dias para descobrir o Rio Grande do Norte.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-teal-50 p-4">
            <strong className="text-3xl">182</strong>
            <p>Experiencias</p>
          </div>
          <div className="rounded-xl bg-teal-50 p-4">
            <strong className="text-3xl">15</strong>
            <p>Categorias</p>
          </div>
        </div>
        <p className="mt-8 text-sm text-slate-500">
          Guia em desenvolvimento.
        </p>
      </section>
    </main>
  )
}
