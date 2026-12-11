import { BackLink, Page, StatusMessage } from '../components/ui'

type NotFoundPageProps = {
  title?: string
}

export function NotFoundPage({ title = 'Сторінку не знайдено' }: NotFoundPageProps) {
  return (
    <Page>
      <title>{`${title} — Вакансії`}</title>
      <StatusMessage
        title={title}
        headingLevel={1}
        description="Можливо, посилання застаріло або містить помилку."
        action={<BackLink to="/">До списку вакансій</BackLink>}
      />
    </Page>
  )
}
