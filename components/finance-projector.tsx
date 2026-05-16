"use client"

import { useState, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import Timeline from "@/components/timeline"
import { DollarSign, TrendingUp, Calendar, BarChart3, Download, Upload, Plus, X } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface CostChangeEvent {
  id: string
  name: string
  month: number
  newCost: number
}

interface PurchaseEvent {
  id: string
  name: string
  month: number
  amount: number
}

interface FinanceInputs {
  principal: number
  interestRate: number
  j1: number
  j2: number
  monthlyCosts: number
  initialAge: number
  j1CutMonth: number
  j2CutMonth: number
  limitAge: number
  costChangeEvents: CostChangeEvent[]
  purchaseEvents: PurchaseEvent[]
}

interface Milestone {
  age: number
  month: number
  amount: number
}

export default function FinanceProjector() {
  const [inputs, setInputs] = useState<FinanceInputs>({
    principal: 500000,
    interestRate: 8,
    j1: 40000,
    j2: 25000,
    monthlyCosts: 20000,
    initialAge: 29,
    j1CutMonth: 132,
    j2CutMonth: 9,
    limitAge: 60,
    costChangeEvents: [
      { id: "1", name: "First Kid", month: 60, newCost: 30000 },
      { id: "2", name: "Second Kid", month: 120, newCost: 40000 },
    ],
    purchaseEvents: [{ id: "1", name: "House Purchase", month: 36, amount: 1500000 }],
  })

  const updateInput = useCallback((field: keyof FinanceInputs, value: number) => {
    setInputs((prev) => ({ ...prev, [field]: value }))
  }, [])

  const addCostChangeEvent = useCallback(() => {
    setInputs((prev) => ({
      ...prev,
      costChangeEvents: [
        ...prev.costChangeEvents,
        {
          id: Date.now().toString(),
          name: `Cost Change ${prev.costChangeEvents.length + 1}`,
          month: 12,
          newCost: prev.monthlyCosts,
        },
      ],
    }))
  }, [])

  const removeCostChangeEvent = useCallback((id: string) => {
    setInputs((prev) => ({
      ...prev,
      costChangeEvents: prev.costChangeEvents.filter((e) => e.id !== id),
    }))
  }, [])

  const updateCostChangeEvent = useCallback((id: string, field: keyof CostChangeEvent, value: string | number) => {
    setInputs((prev) => ({
      ...prev,
      costChangeEvents: prev.costChangeEvents.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }))
  }, [])

  const addPurchaseEvent = useCallback(() => {
    setInputs((prev) => ({
      ...prev,
      purchaseEvents: [
        ...prev.purchaseEvents,
        {
          id: Date.now().toString(),
          name: `Purchase ${prev.purchaseEvents.length + 1}`,
          month: 12,
          amount: 100000,
        },
      ],
    }))
  }, [])

  const removePurchaseEvent = useCallback((id: string) => {
    setInputs((prev) => ({
      ...prev,
      purchaseEvents: prev.purchaseEvents.filter((e) => e.id !== id),
    }))
  }, [])

  const updatePurchaseEvent = useCallback((id: string, field: keyof PurchaseEvent, value: string | number) => {
    setInputs((prev) => ({
      ...prev,
      purchaseEvents: prev.purchaseEvents.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }))
  }, [])

  const exportParameters = useCallback(() => {
    const dataStr = JSON.stringify(inputs, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `finance-projection-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [inputs])

  const importParameters = useCallback(() => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          try {
            const importedData = JSON.parse(event.target?.result as string)
            setInputs(importedData)
          } catch (error) {
            console.error("Error parsing JSON:", error)
            alert("Invalid JSON file. Please select a valid finance projection file.")
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }, [])

  const maxMonths = useMemo(() => {
    return Math.max(12, (inputs.limitAge - inputs.initialAge) * 12)
  }, [inputs.limitAge, inputs.initialAge])

  const getCurrentCost = useCallback(
    (month: number) => {
      const sortedEvents = [...inputs.costChangeEvents].sort((a, b) => a.month - b.month)
      let currentCost = inputs.monthlyCosts

      for (const event of sortedEvents) {
        if (month >= event.month) {
          currentCost = event.newCost
        } else {
          break
        }
      }

      return currentCost
    },
    [inputs.costChangeEvents, inputs.monthlyCosts],
  )

  const milestones = useMemo(() => {
    const results: Milestone[] = []
    let invested = inputs.principal
    const monthlyRate = inputs.interestRate / 100 / 12

    for (let month = 1; month <= maxMonths; month++) {
      invested = invested * (1 + monthlyRate)

      const j1Income = month < inputs.j1CutMonth ? inputs.j1 : 0
      const j2Income = month < inputs.j2CutMonth ? inputs.j2 : 0

      const currentCosts = getCurrentCost(month)

      const netMonthly = j1Income + j2Income - currentCosts
      invested += netMonthly

      for (const purchase of inputs.purchaseEvents) {
        if (month === purchase.month) {
          invested -= purchase.amount
        }
      }

      if (invested >= 3000000 && !results.find((m) => m.amount === 3000000)) {
        results.push({
          amount: 3000000,
          month,
          age: inputs.initialAge + Math.floor(month / 12),
        })
      }
      if (invested >= 5000000 && !results.find((m) => m.amount === 5000000)) {
        results.push({
          amount: 5000000,
          month,
          age: inputs.initialAge + Math.floor(month / 12),
        })
      }
      if (invested >= 10000000 && !results.find((m) => m.amount === 10000000)) {
        results.push({
          amount: 10000000,
          month,
          age: inputs.initialAge + Math.floor(month / 12),
        })
      }

      if (results.length === 3) break
    }

    return results
  }, [inputs, maxMonths, getCurrentCost])

  const yearlyPrincipalData = useMemo(() => {
    const data: Array<{ year: number; principal: number; age: number }> = []
    let invested = inputs.principal
    const monthlyRate = inputs.interestRate / 100 / 12

    for (let month = 1; month <= maxMonths; month++) {
      invested = invested * (1 + monthlyRate)

      const j1Income = month < inputs.j1CutMonth ? inputs.j1 : 0
      const j2Income = month < inputs.j2CutMonth ? inputs.j2 : 0

      const currentCosts = getCurrentCost(month)

      const netMonthly = j1Income + j2Income - currentCosts
      invested += netMonthly

      for (const purchase of inputs.purchaseEvents) {
        if (month === purchase.month) {
          invested -= purchase.amount
        }
      }

      if (month % 12 === 0) {
        data.push({
          year: month / 12,
          principal: Math.max(0, invested),
          age: inputs.initialAge + month / 12,
        })
      }
    }

    return data
  }, [inputs, maxMonths, getCurrentCost])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatCurrencyShort = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value.toFixed(0)}`
  }

  const formatMilestone = (value: number) => {
    if (value >= 1000000) {
      return `${value / 1000000}M`
    }
    return formatCurrency(value)
  }

  return (
    <div className="space-y-8">
      {/* Export/Import Buttons */}
      <Card className="border-2">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <Button onClick={exportParameters} variant="outline" className="flex items-center gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Export Parameters
            </Button>
            <Button onClick={importParameters} variant="outline" className="flex items-center gap-2 bg-transparent">
              <Upload className="h-4 w-4" />
              Import Parameters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Life Events Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Timeline
            maxMonths={maxMonths}
            initialAge={inputs.initialAge}
            j1CutMonth={inputs.j1CutMonth}
            j2CutMonth={inputs.j2CutMonth}
            milestones={milestones}
            onJ1CutChange={(month) => updateInput("j1CutMonth", month)}
            onJ2CutChange={(month) => updateInput("j2CutMonth", month)}
            costChangeEvents={inputs.costChangeEvents}
            purchaseEvents={inputs.purchaseEvents}
            onCostChangeEventMove={(id, month) => updateCostChangeEvent(id, "month", month)}
            onPurchaseEventMove={(id, month) => updatePurchaseEvent(id, "month", month)}
          />
        </CardContent>
      </Card>

      {/* Principal Growth Over Time */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Principal Growth Over Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              principal: {
                label: "Principal",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-[400px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyPrincipalData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="age"
                  label={{ value: "Age", position: "insideBottom", offset: -10 }}
                  className="text-xs"
                />
                <YAxis
                  tickFormatter={formatCurrencyShort}
                  label={{ value: "Principal", angle: -90, position: "insideLeft" }}
                  className="text-xs"
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatCurrency(value as number)}
                      labelFormatter={(label) => `Age ${label}`}
                    />
                  }
                />
                <Bar dataKey="principal" fill="var(--color-principal)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Milestones Display */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[3000000, 5000000, 10000000].map((target) => {
          const milestone = milestones.find((m) => m.amount === target)
          return (
            <Card key={target} className="border-2 bg-gradient-to-br from-card to-accent/5">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="mb-2 flex items-center justify-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <span className="text-2xl font-bold text-primary">{formatMilestone(target)}</span>
                  </div>
                  {milestone ? (
                    <div className="space-y-1">
                      <p className="text-3xl font-bold text-foreground">Age {milestone.age}</p>
                      <p className="text-sm text-muted-foreground">
                        {Math.floor(milestone.month / 12)} years, {milestone.month % 12} months
                      </p>
                    </div>
                  ) : (
                    <p className="text-lg text-muted-foreground">Not reached</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Input Controls */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Financial Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4 text-primary" />
              Initial Investment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="principal">Principal Amount</Label>
              <Input
                id="principal"
                type="number"
                value={inputs.principal}
                onChange={(e) => updateInput("principal", Number(e.target.value))}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interestRate">Interest Rate (%)</Label>
              <Input
                id="interestRate"
                type="number"
                step="0.1"
                value={inputs.interestRate}
                onChange={(e) => updateInput("interestRate", Number(e.target.value))}
                className="font-mono"
              />
            </div>
          </CardContent>
        </Card>

        {/* Income Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Monthly Income
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="j1">Job 1 (J1)</Label>
              <Input
                id="j1"
                type="number"
                value={inputs.j1}
                onChange={(e) => updateInput("j1", Number(e.target.value))}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="j2">Job 2 (J2)</Label>
              <Input
                id="j2"
                type="number"
                value={inputs.j2}
                onChange={(e) => updateInput("j2", Number(e.target.value))}
                className="font-mono"
              />
            </div>
          </CardContent>
        </Card>

        {/* Costs & Age */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4 text-primary" />
              Basic Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="monthlyCosts">Initial Monthly Costs</Label>
              <Input
                id="monthlyCosts"
                type="number"
                value={inputs.monthlyCosts}
                onChange={(e) => updateInput("monthlyCosts", Number(e.target.value))}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="initialAge">Current Age</Label>
              <Input
                id="initialAge"
                type="number"
                value={inputs.initialAge}
                onChange={(e) => updateInput("initialAge", Number(e.target.value))}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="limitAge">Projection Until Age</Label>
              <Input
                id="limitAge"
                type="number"
                value={inputs.limitAge}
                onChange={(e) => updateInput("limitAge", Number(e.target.value))}
                className="font-mono"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-warning" />
                Cost Changes
              </CardTitle>
              <Button onClick={addCostChangeEvent} size="sm" variant="outline" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Cost Change
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {inputs.costChangeEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No cost changes. Click "Add Cost Change" to create one.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {inputs.costChangeEvents.map((event) => (
                  <div key={event.id} className="relative rounded-lg border-2 border-warning/20 bg-warning/5 p-4">
                    <Button
                      onClick={() => removeCostChangeEvent(event.id)}
                      size="icon"
                      variant="ghost"
                      className="absolute right-2 top-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor={`cost-name-${event.id}`} className="text-xs">
                          Event Name
                        </Label>
                        <Input
                          id={`cost-name-${event.id}`}
                          value={event.name}
                          onChange={(e) => updateCostChangeEvent(event.id, "name", e.target.value)}
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`cost-value-${event.id}`} className="text-xs">
                          New Monthly Cost
                        </Label>
                        <Input
                          id={`cost-value-${event.id}`}
                          type="number"
                          value={event.newCost}
                          onChange={(e) => updateCostChangeEvent(event.id, "newCost", Number(e.target.value))}
                          className="h-8 font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4 text-destructive" />
                Major Purchases
              </CardTitle>
              <Button onClick={addPurchaseEvent} size="sm" variant="outline" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Purchase
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {inputs.purchaseEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No purchases. Click "Add Purchase" to create one.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {inputs.purchaseEvents.map((event) => (
                  <div key={event.id} className="relative rounded-lg border-2 border-accent/20 bg-accent/5 p-4">
                    <Button
                      onClick={() => removePurchaseEvent(event.id)}
                      size="icon"
                      variant="ghost"
                      className="absolute right-2 top-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor={`purchase-name-${event.id}`} className="text-xs">
                          Purchase Name
                        </Label>
                        <Input
                          id={`purchase-name-${event.id}`}
                          value={event.name}
                          onChange={(e) => updatePurchaseEvent(event.id, "name", e.target.value)}
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`purchase-amount-${event.id}`} className="text-xs">
                          Purchase Amount
                        </Label>
                        <Input
                          id={`purchase-amount-${event.id}`}
                          type="number"
                          value={event.amount}
                          onChange={(e) => updatePurchaseEvent(event.id, "amount", Number(e.target.value))}
                          className="h-8 font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
