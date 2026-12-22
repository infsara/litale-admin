'use client'
import dynamic from 'next/dynamic'

const SalesLineChart = dynamic(() => import('./SalesLineChart'), { ssr: false })
const CountryDonut = dynamic(() => import('./CountryDonut'), { ssr: false })

export function LineChartBox({ data }: { data: any[] }) {
  return <SalesLineChart data={data} />
}
export function DonutBox({ data }: { data: any[] }) {
  return <CountryDonut data={data} />
}