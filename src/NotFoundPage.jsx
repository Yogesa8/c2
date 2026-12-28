import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'

export default function NotFoundPage() {
  return (
    <PageShell h1="This page wandered off" intro={['The address may have a small typing mistake, or the page has moved. The moulds are all still here.']} trail={[{ path: '/', label: 'Home' }, { label: 'Page not found' }]}>
      <PaintReveal id="ufo" progress={1} eager decorative className="mt-10 w-64" />
      <OrderButtons label="Go to the home page" href="/" />
    </PageShell>
  )
}
