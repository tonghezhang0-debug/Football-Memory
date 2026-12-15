'use client'

import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import Image from 'next/image'
import classNames from 'classnames'
import { useConfig } from '@/lib/configContext'

const ProgressBars = ({
  foundStationsPerLine,
  stationsPerLine,
  minimized = false,
}: {
  foundStationsPerLine: Record<string, number>
  stationsPerLine: Record<string, number>
  minimized?: boolean
}) => {
  const { LINES, GAUGE_COLORS, LOCALE } = useConfig()
  return (
    <div
      className={classNames('@container grid gap-2', {
        'grid-cols-[repeat(8,min-content)]': minimized,
        'grid-cols-2': !minimized,
      })}
    >
      {Object.keys(LINES).map((line) => {
        const icon = LINES[line].icon
        const title = `${LINES[line].name} - ${
          foundStationsPerLine[line] || 0
        }/${stationsPerLine[line]}`
        return (
          <div key={line} className="flex items-center gap-2">
            <div
              title={title}
              className="relative flex h-8 w-8 shrink-0 items-center justify-center"
            >
              <div className="absolute h-full w-full rounded-full shadow">
                <CircularProgressbar
                  background
                  backgroundPadding={2}
                  styles={buildStyles({
                    backgroundColor:
                      icon || GAUGE_COLORS === 'inverted'
                        ? 'white'
                        : LINES[line].color,
                    pathColor:
                      icon || GAUGE_COLORS === 'inverted'
                        ? LINES[line].color
                        : LINES[line].textColor,
                    trailColor: icon ? '#e4e4e7' : 'transparent',
                  })}
                  value={
                    (100 * (foundStationsPerLine[line] || 0)) /
                    stationsPerLine[line]
                  }
                />
              </div>
              <Image
                alt={LOCALE === 'football' ? title : line}
                unoptimized={!!icon}
                src={icon ?? `/images/${line}.svg`}
                width={64}
                height={64}
                className={
                  icon
                    ? 'z-20 h-5 w-5 object-contain'
                    : 'z-20 h-6 w-6 rounded-full object-cover'
                }
              />
            </div>
            {!minimized && (
              <p
                className={
                  LOCALE === 'football'
                    ? '@md:text-sm text-xs leading-tight'
                    : 'truncate whitespace-nowrap text-sm'
                }
              >
                {title}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default ProgressBars
