import { Button, Page, StatusMessage } from '../components/ui'

export function ErrorPage() {
  return (
    <Page>
      <title>Помилка — Вакансії</title>
      <StatusMessage
        title="Щось пішло не так"
        description="Оновіть сторінку. Якщо помилка повториться, спробуйте пізніше."
        headingLevel={1}
        action={<Button onClick={() => window.location.reload()}>Оновити сторінку</Button>}
      />
    </Page>
  )
}
