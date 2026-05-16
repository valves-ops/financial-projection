import FinanceProjector from "@/components/finance-projector"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Personal Finance Projector</h1>
          <p className="mt-3 text-lg text-muted-foreground">Visualize your path to financial milestones</p>
        </div>
        <FinanceProjector />
      </div>
    </main>
  )
}
