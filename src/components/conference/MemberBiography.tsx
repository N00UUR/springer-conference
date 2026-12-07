import { useId, useRef } from 'react'
import { X } from 'lucide-react'

type Props = Readonly<{ name: string; text: string }>

export default function MemberBiography({ name, text }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const pressedBackdrop = useRef(false)
  const titleId = useId()

  function openBiography() {
    dialog.current?.showModal()
    if (body.current) body.current.scrollTop = 0
  }

  return (
    <>
      <button className="member-card__more" type="button" onClick={openBiography}
        aria-haspopup="dialog" aria-label={`Full biography of ${name}`}>
        Full biography
      </button>
      <dialog className="member-bio" ref={dialog} aria-labelledby={titleId}
        onPointerDown={event => { pressedBackdrop.current = event.target === event.currentTarget }}
        onClick={event => {
          if (pressedBackdrop.current && event.target === event.currentTarget) dialog.current?.close()
          pressedBackdrop.current = false
        }}>
        <div className="member-bio__panel">
          <header className="member-bio__header">
            <h4 id={titleId}>{name}</h4>
            <button className="member-bio__close" type="button" aria-label="Close biography"
              onClick={() => dialog.current?.close()} autoFocus>
              <X aria-hidden="true" size={22} />
            </button>
          </header>
          <div className="member-bio__body" ref={body} tabIndex={0} role="region" aria-label="Full biography">
            {text.trim().split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </div>
      </dialog>
    </>
  )
}
