import './ActionLink.css'
import type { MouseEvent, ReactNode } from 'react'

type ActionLinkProps = Readonly<{
  label: string
  href?: string
  openInNewTab?: boolean
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void
  variant?: 'primary' | 'text' | 'outline'
  className?: string
  leadingIcon?: ReactNode
  arrow?: boolean
  onClick?: () => void
  buttonType?: 'button' | 'submit'
  disabled?: boolean
  arrowClassName?: string
}>

export default function ActionLink({
  label,
  href,
  openInNewTab,
  variant = 'primary',
  className,
  onNavigate,
  leadingIcon,
  arrow,
  arrowClassName,
  onClick,
  buttonType = 'button',
  disabled,
}: ActionLinkProps) {
  const classes = ['action-link', `action-link--${variant}`, className].filter(Boolean).join(' ')
  const content = (
    <>
      {leadingIcon}
      {label}
      {arrow && (
        <span
          className={arrowClassName ? `action-arrow ${arrowClassName}` : 'action-arrow'}
          aria-hidden="true"
        />
      )}
    </>
  )

  return href
    ? (
      <a
        href={href}
        className={classes}
        onClick={onNavigate}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
      >
        {content}
      </a>
    )
    : <button type={buttonType} onClick={onClick} disabled={disabled ?? (buttonType !== 'submit' && !onClick)} className={classes}>{content}</button>
}
