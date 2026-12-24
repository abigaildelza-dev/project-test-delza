import { useEffect, useRef, useState } from 'react'
import './App.css'

const menuLinks = [
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Ideas', href: '/ideas' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

function App() {
  const [headerHidden, setHeaderHidden] = useState(false)
  const [headerTransparent, setHeaderTransparent] = useState(false)
  const lastScroll = useRef(0)
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'

  useEffect(() => {
    function checkScroll() {
      const scrollTop = window.scrollY

      if (scrollTop < 20) {
        setHeaderHidden(false)
        setHeaderTransparent(false)
      } else if (scrollTop > lastScroll.current && scrollTop > 80) {
        setHeaderHidden(true)
      } else if (scrollTop < lastScroll.current) {
        setHeaderHidden(false)
        setHeaderTransparent(true)
      }

      lastScroll.current = scrollTop
    }

    window.addEventListener('scroll', checkScroll, { passive: true })

    return () => window.removeEventListener('scroll', checkScroll)
  }, [])

  return (
    <header
      className={`site-header${headerHidden ? ' is-hidden' : ''}${headerTransparent ? ' is-transparent' : ''}`}
    >
      <div className="header-inner">
        <a className="brand" href="/" aria-label="Suitmedia - beranda">
          <img className="brand-logo" src="/suitmedia_logo.png" alt="Suitmedia" />
        </a>

        <nav className="main-nav" aria-label="Menu utama">
          {menuLinks.map((item) => {
            const pagePath = item.href === '/ideas' ? ['/ideas', '/'] : [item.href]
            const isActive = pagePath.includes(currentPath)

            return (
              <a
                className={`nav-link${isActive ? ' active' : ''}`}
                href={item.href}
                key={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default App
