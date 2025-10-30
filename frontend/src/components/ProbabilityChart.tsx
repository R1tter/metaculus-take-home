import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Chart as ChartJS,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
  CategoryScale,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import type { DistributionPoint } from '@/types'
import type { Chart as ChartInstance, ChartEvent, ChartData, ChartOptions } from 'chart.js'

ChartJS.register(LineController, LineElement, PointElement, LinearScale, Title, Tooltip, Legend, Filler, CategoryScale)

const DEFAULT_X_POINTS = 101

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

type Props = {
  initial?: DistributionPoint[]
  onChange?: (points: DistributionPoint[]) => void
}

export default function ProbabilityChart({ initial, onChange }: Props) {
  // Build domain 0..100 for simplicity
  const labels = useMemo(() => Array.from({ length: DEFAULT_X_POINTS }, (_, i) => i), [])
  const [points, setPoints] = useState<number[]>(() => {
    if (initial?.length) {
      const arr = new Array(DEFAULT_X_POINTS).fill(0)
      initial.forEach(({ x, y }) => {
        const xi = clamp(Math.round(x), 0, DEFAULT_X_POINTS - 1)
        arr[xi] = clamp(y, 0, 1)
      })
      return arr
    }
    return new Array(DEFAULT_X_POINTS).fill(0)
  })

  useEffect(() => {
    onChange?.(points.map((y, x) => ({ x, y })))
  }, [points, onChange])

  const isMouseDown = useRef(false)

  function setPointFromEvent(chart: ChartInstance, event: ChartEvent) {
    const area = chart.chartArea
    if (!area) return

    const xScale = chart.scales.x
    const yScale = chart.scales.y

    // Try to get pixel coordinates from ChartEvent; fallback to native event offsets
    const ev = event as unknown as { x?: number; y?: number; native?: MouseEvent | TouchEvent }
    let xPixel = typeof ev.x === 'number' ? ev.x : undefined
    let yPixel = typeof ev.y === 'number' ? ev.y : undefined

    if ((xPixel === undefined || yPixel === undefined) && ev.native instanceof MouseEvent) {
      xPixel = ev.native.offsetX
      yPixel = ev.native.offsetY
    }

    if (xPixel === undefined || yPixel === undefined) return

    const xVal = xScale.getValueForPixel(xPixel)
    const yVal = yScale.getValueForPixel(yPixel)

    if (typeof xVal !== 'number' || typeof yVal !== 'number') return

    const x = Math.round(xVal)
    const y = clamp(yVal, 0, 1)
    const xi = clamp(x, 0, DEFAULT_X_POINTS - 1)

    setPoints((prev) => {
      const next = prev.slice()
      next[xi] = y
      return next
    })
  }

  const data: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Probability',
        data: points,
        borderColor: 'rgb(37, 99, 235)',
        backgroundColor: 'rgba(37, 99, 235, 0.2)',
        fill: true,
        pointRadius: 0,
        tension: 0.25,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: DEFAULT_X_POINTS - 1,
        ticks: { stepSize: 10 },
        grid: { display: false },
      },
      y: {
        min: 0,
        max: 1,
        ticks: {
          callback: (tickValue: string | number) => `${Math.round(Number(tickValue) * 100)}%`,
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    onClick: (event, _elements, chart) => {
      setPointFromEvent(chart, event)
    },
    onHover: (event, _elements, chart) => {
      if (isMouseDown.current) setPointFromEvent(chart, event)
    },
    events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
  }

  return (
    <div
      className="h-64 select-none"
      role="application"
      aria-label="Probability drawing area"
      onMouseDown={() => { isMouseDown.current = true }}
      onMouseUp={() => { isMouseDown.current = false }}
      onMouseLeave={() => { isMouseDown.current = false }}
    >
      <Line data={data} options={options} />
      <div className="text-xs text-gray-500 mt-2">Click or drag to draw. Y-axis is probability (0-100%).</div>
    </div>
  )
}
