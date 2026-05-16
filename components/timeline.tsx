"use client"

import type React from "react"

import { useRef, useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { TrendingDown, TrendingUp, ShoppingCart, ArrowUp } from "lucide-react"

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

interface TimelineProps {
  maxMonths: number
  initialAge: number
  j1CutMonth: number
  j2CutMonth: number
  milestones: Array<{ age: number; month: number; amount: number }>
  onJ1CutChange: (month: number) => void
  onJ2CutChange: (month: number) => void
  costChangeEvents: CostChangeEvent[]
  purchaseEvents: PurchaseEvent[]
  onCostChangeEventMove: (id: string, month: number) => void
  onPurchaseEventMove: (id: string, month: number) => void
}

export default function Timeline({
  maxMonths,
  initialAge,
  j1CutMonth,
  j2CutMonth,
  milestones,
  onJ1CutChange,
  onJ2CutChange,
  costChangeEvents,
  purchaseEvents,
  onCostChangeEventMove,
  onPurchaseEventMove,
}: TimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<{ type: string; id?: string } | null>(null)

  const monthToPercent = (month: number) => (month / maxMonths) * 100

  const handleMouseDown = (type: string, id?: string) => {
    setDragging({ type, id })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragging || !timelineRef.current) return

    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const month = Math.round((percent / 100) * maxMonths)

    if (dragging.type === "j1") onJ1CutChange(month)
    else if (dragging.type === "j2") onJ2CutChange(month)
    else if (dragging.type === "cost" && dragging.id) onCostChangeEventMove(dragging.id, month)
    else if (dragging.type === "purchase" && dragging.id) onPurchaseEventMove(dragging.id, month)
  }

  const handleMouseUp = () => {
    setDragging(null)
  }

  useEffect(() => {
    if (dragging) {
      document.addEventListener("mouseup", handleMouseUp)
      return () => document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [dragging])

  const formatAge = (month: number) => {
    const years = Math.floor(month / 12)
    const months = month % 12
    const age = initialAge + years
    if (months > 0) {
      return `Age ${age}, ${months}mo`
    }
    return `Age ${age}`
  }

  const formatMilestone = (value: number) => {
    return `${value / 1000000}M`
  }

  return (
    <div className="space-y-4">
      <div
        ref={timelineRef}
        className="relative h-48 cursor-crosshair rounded-lg border-2 border-border bg-muted/30"
        onMouseMove={handleMouseMove}
      >
        {/* Timeline Base Line */}
        <div className="absolute bottom-20 left-4 right-4 h-1 rounded-full bg-border">
          {/* Age Markers */}
          {[0, 10, 20, 30, 40, 50].map((years) => {
            const month = years * 12
            if (month > maxMonths) return null
            return (
              <div
                key={years}
                className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-muted-foreground"
                style={{ left: `${monthToPercent(month)}%` }}
              >
                <span className="absolute top-full mt-1 -translate-x-1/2 text-xs text-muted-foreground">+{years}y</span>
              </div>
            )
          })}
        </div>

        {/* Milestone Markers */}
        {milestones.map((milestone) => (
          <div
            key={milestone.amount}
            className="absolute top-2 -translate-x-1/2"
            style={{ left: `${monthToPercent(milestone.month)}%` }}
          >
            <div className="group relative">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-primary shadow-lg">
                <TrendingUp className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="absolute top-full mt-2 -translate-x-1/2 left-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {formatMilestone(milestone.amount)} at {formatAge(milestone.month)}
              </div>
            </div>
          </div>
        ))}

        {/* J1 Cut Event */}
        <div className="absolute bottom-20 -translate-x-1/2" style={{ left: `${monthToPercent(j1CutMonth)}%` }}>
          <div className="group relative cursor-grab active:cursor-grabbing" onMouseDown={() => handleMouseDown("j1")}>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-destructive bg-background shadow-lg transition-transform group-hover:scale-110">
              <TrendingDown className="h-4 w-4 text-destructive" />
            </div>
            <div className="absolute bottom-full mb-2 -translate-x-1/2 left-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              J1 Ends: {formatAge(j1CutMonth)}
            </div>
          </div>
        </div>

        {/* J2 Cut Event */}
        <div className="absolute bottom-20 -translate-x-1/2" style={{ left: `${monthToPercent(j2CutMonth)}%` }}>
          <div className="group relative cursor-grab active:cursor-grabbing" onMouseDown={() => handleMouseDown("j2")}>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-destructive bg-background shadow-lg transition-transform group-hover:scale-110">
              <TrendingDown className="h-4 w-4 text-destructive" />
            </div>
            <div className="absolute bottom-full mb-2 -translate-x-1/2 left-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              J2 Ends: {formatAge(j2CutMonth)}
            </div>
          </div>
        </div>

        {purchaseEvents.map((event) => (
          <div
            key={event.id}
            className="absolute bottom-20 -translate-x-1/2"
            style={{ left: `${monthToPercent(event.month)}%` }}
          >
            <div
              className="group relative cursor-grab active:cursor-grabbing"
              onMouseDown={() => handleMouseDown("purchase", event.id)}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-accent bg-background shadow-lg transition-transform group-hover:scale-110">
                <ShoppingCart className="h-4 w-4 text-accent" />
              </div>
              <div className="absolute bottom-full mb-2 -translate-x-1/2 left-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {event.name}: {formatAge(event.month)}
              </div>
            </div>
          </div>
        ))}

        {costChangeEvents.map((event) => (
          <div
            key={event.id}
            className="absolute bottom-8 -translate-x-1/2"
            style={{ left: `${monthToPercent(event.month)}%` }}
          >
            <div
              className="group relative cursor-grab active:cursor-grabbing"
              onMouseDown={() => handleMouseDown("cost", event.id)}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-warning bg-background shadow-lg transition-transform group-hover:scale-110">
                <ArrowUp className="h-4 w-4 text-warning" />
              </div>
              <div className="absolute top-full mt-2 -translate-x-1/2 left-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {event.name}: {formatAge(event.month)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-primary">
            <TrendingUp className="h-3 w-3 text-primary-foreground" />
          </div>
          <span className="text-muted-foreground">Milestone</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-destructive bg-background">
            <TrendingDown className="h-3 w-3 text-destructive" />
          </div>
          <span className="text-muted-foreground">Income Ends</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-accent bg-background">
            <ShoppingCart className="h-3 w-3 text-accent" />
          </div>
          <span className="text-muted-foreground">Major Purchase</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-warning bg-background">
            <ArrowUp className="h-3 w-3 text-warning" />
          </div>
          <span className="text-muted-foreground">Cost Change</span>
        </div>
        <Badge variant="outline" className="text-xs">
          Drag markers to adjust timeline
        </Badge>
      </div>
    </div>
  )
}
