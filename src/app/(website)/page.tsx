import Link from 'next/link'

import { Container } from '@/components/Container'
import { GitHubIcon } from '@/components/SocialIcons'

import SearcheableCitiesList from '@/components/SearcheableCitiesList'

function SocialLink({
  icon: Icon,
  ...props
}: React.ComponentPropsWithoutRef<typeof Link> & {
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Link className="group -m-1 p-1" {...props}>
      <Icon className="h-6 w-6 fill-zinc-500 transition group-hover:fill-zinc-600 dark:fill-zinc-400 dark:group-hover:fill-zinc-300" />
    </Link>
  )
}

export default async function Home() {
  return (
    <>
      <Container className="mt-9">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl">
            Football Memory
          </h1>
          <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">
            Challenge yourself to remember the football clubs in your country.
            <br />
            How well do you know your leagues?
          </p>
          <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">
            The goal is simple. Type as many of the clubs as you can remember,
            and see their crests rise on the map. No time limit.
          </p>
        </div>
        <SearcheableCitiesList />

        <p className="mt-6"></p>
        <div className="mt-6 flex gap-6">
          <SocialLink
            href="https://github.com/tonghezhang0-debug"
            aria-label="Follow on GitHub"
            icon={GitHubIcon}
          />
        </div>
      </Container>
    </>
  )
}
