import { useState } from 'react'
import { UserRound } from 'lucide-react'

type PersonPortraitProps = Readonly<{
  imageUrl?: string
  className: string
  placeholderClassName: string
  width: number
  height: number
  iconSize: number
  fallbackText?: string
}>

export default function PersonPortrait({
  imageUrl, className, placeholderClassName, width, height, iconSize, fallbackText,
}: PersonPortraitProps) {
  const [failedImage, setFailedImage] = useState<string>()
  const src = imageUrl?.startsWith('images/people/')
    ? import.meta.env.BASE_URL + imageUrl.split('/').map(encodeURIComponent).join('/')
    : imageUrl

  if (src && failedImage !== src) {
    return <img className={className} src={src} alt="" width={width} height={height} loading="lazy" onError={() => setFailedImage(src)} />
  }

  return (
    <span className={`${className} ${placeholderClassName}`} aria-hidden="true">
      {fallbackText || <UserRound size={iconSize} />}
    </span>
  )
}
