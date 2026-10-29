import { useContext, useEffect, useRef } from 'react'
import { RouteChangeContext } from '../lib/routeContext'
import Icon from './Icon'
import Wordmark from './Wordmark'

export function PageTitle({ children, className }) {
  const ref = useRef(null)
  const changes = useContext(RouteChangeContext)

  useEffect(() => {
    if (changes > 0) ref.current?.focus({ preventScroll: true })
  }, [changes])

  return (
    <h1 ref={ref} tabIndex={-1} className={className ? `page-title ${className}` : 'page-title'}>
      {children}
    </h1>
  )
}

export default function Page({ back, variant = 'default', children }) {
  return (
    <div className={`page page--${variant}`}>
      <header className="topbar">
        <div className="topbar__inner">
          {back ? (
            <a className="back-link" href={back.href}>
              <Icon name="back" size={20} />
              {back.label}
            </a>
          ) : (
            <span />
          )}
          <a className="topbar__brand" href="#/" aria-label="CerRAdo, ir para o início">
            <Wordmark />
          </a>
        </div>
      </header>
      <main id="conteudo" className="page__main">
        {children}
      </main>
    </div>
  )
}
