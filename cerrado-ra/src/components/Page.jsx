import { useContext, useEffect, useRef } from 'react'
import { RouteContext } from '../lib/routeContext'
import Icon from './Icon'
import ThemeToggle from './ThemeToggle'
import Wordmark from './Wordmark'

const PRIMARY = [
  { route: 'inicio', href: '#/', label: 'Início', icon: 'home', also: ['ficha'] },
  { route: 'album', href: '#/album', label: 'Álbum', icon: 'album', also: ['explorar'] },
  { route: 'camera', href: '#/camera', label: 'Câmera', icon: 'camera' },
  { route: 'quiz', href: '#/quiz', label: 'Desafios', icon: 'quiz', also: ['desafio'] },
]

const SECONDARY = [
  { route: 'como-usar', href: '#/como-usar', label: 'Como usar', also: ['imprimir'] },
  { route: 'preferencias', href: '#/preferencias', label: 'Preferências' },
  { route: 'creditos', href: '#/creditos', label: 'Créditos' },
]

function isCurrent(item, route) {
  return item.route === route || item.also?.includes(route)
}

export function PageTitle({ children, className }) {
  const ref = useRef(null)
  const { changes } = useContext(RouteContext)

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
  const { route } = useContext(RouteContext)

  return (
    <div className={`page page--${variant}`}>
      <header className="masthead">
        <div className="masthead__inner">
          <a className="masthead__brand" href="#/" aria-label="CerRAdo, ir para o início">
            <Wordmark />
          </a>
          <div className="masthead__end">
            <nav className="primary-nav" aria-label="Principal">
              <ul>
                {PRIMARY.map((item) => {
                  const current = isCurrent(item, route)
                  return (
                    <li key={item.route}>
                      <a
                        href={item.href}
                        className="primary-nav__link"
                        aria-current={current ? 'page' : undefined}
                      >
                        <Icon name={item.icon} />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="conteudo" className="page__main">
        {back && (
          <a className="back-link" href={back.href}>
            <Icon name="back" size={20} />
            {back.label}
          </a>
        )}
        {children}
      </main>

      <footer className="colophon">
        <div className="colophon__inner">
          <nav aria-label="Mais do guia">
            <ul className="colophon__links">
              {SECONDARY.map((item) => (
                <li key={item.route}>
                  <a href={item.href} aria-current={isCurrent(item, route) ? 'page' : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="colophon__note">
            CerRAdo · Projeto Aplicado V · Universidade do Distrito Federal, 2026
          </p>
        </div>
      </footer>
    </div>
  )
}
