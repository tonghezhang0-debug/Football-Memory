import { notFound } from 'next/navigation'
import { countries, Country } from '@/football/game'
import Game from '@/football/GameBoard'
import data from '@/football/clubs.json'
export const generateStaticParams = () =>
  countries.map((country) => ({ country }))
type Props = { params: { country: Country } }
export function generateMetadata({ params }: Props) {
  return { title: data[params.country]?.name + ' · Football Memory' }
}
export default function Play({ params: { country } }: Props) {
  if (!countries.includes(country)) notFound()
  return <Game key={country} country={country} />
}
