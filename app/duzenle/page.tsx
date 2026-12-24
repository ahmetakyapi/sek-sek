import Editor from '@/components/Editor'
import { pageMeta } from '@/lib/pageMeta'

export const metadata = pageMeta({
  title: 'Bölüm Düzenleyici · Sek-Sek',
  description: 'Kendi Sek-Sek bölümünü çiz, çözücüyle bitirilebilir mi diye sına ve bağlantıyla paylaş.',
  path: '/duzenle',
})

export default function Duzenle() {
  return <Editor />
}
