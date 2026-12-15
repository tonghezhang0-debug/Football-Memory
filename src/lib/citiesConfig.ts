import type { StaticImageData } from 'next/image'

export interface ICity {
  name: string
  image: StaticImageData
  link: string
  disabled?: boolean
  hideInStats?: boolean
}
