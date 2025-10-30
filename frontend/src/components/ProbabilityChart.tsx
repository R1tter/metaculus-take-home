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
    if (initial && initial.length) {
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

  function setPointFromEvent(evt: any) {
    const chart = evt.chart as ChartJS
    const area = chart.chartArea
    if (!area) return
    const xScale = chart.scales.x
    const yScale = chart.scales.y
    const x = Math.round(xScale.getValueForPixel(evt.x))
    const yValue = yScale.getValueForPixel(evt.y)
    const y = clamp(Number(yValue), 0, 1)
    const xi = clamp(x, 0, DEFAULT_X_POINTS - 1)
    setPoints((prev) => {
      const next = prev.slice()
      next[xi] = y
      return next
    })
  }

  const data = {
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

  const options: any = {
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
        ticks: { callback: (v: number) => `${Math.round(v * 100)}%` },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    onClick: (_: any, __: any, evt: any) => {
      setPointFromEvent(evt.native)
    },
    onHover: (_: any, __: any, evt: any) => {
      if (isMouseDown.current) setPointFromEvent(evt.native)
    },
    events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
  }

  return (
    <div
      className="h-64 select-none"
      onMouseDown={() => (isMouseDown.current = true)}
      onMouseUp={() => (isMouseDown.current = false)}
      onMouseLeave={() => (isMouseDown.current = false)}
    >
      <Line data={data as any} options={options} />
      <div className="text-xs text-gray-500 mt-2">Click or drag to draw. Y-axis is probability (0-100%).</div>
    </div>
  )
}
