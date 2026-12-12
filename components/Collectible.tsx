type Item = 'kese' | 'sandik' | 'kupa' | 'atki' | 'pusula' | 'nazar'

export default function Collectible({ name, size }: { name: Item; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/resimler/esya/${name}.webp`} alt="" width={size ?? 36} height={size ?? 36} className="aspect-square max-w-full shrink-0 rounded-lg" />
}
