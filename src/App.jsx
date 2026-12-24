import { useEffect, useRef, useState } from 'react'
import bannerImage from './assets/banner.png'
import suitmediaLogo from './assets/suitmedia_logo.png'
import IdeasList from './IdeasList.jsx'
import './App.css'

const menuLinks = [
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Ideas', href: '/ideas' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

const bannerContent = {
  image: bannerImage,
  title: 'Ideas',
  subtitle: 'Where all our great things begin',
}

function App() {
  const [headerHidden, setHeaderHidden] = useState(false)
  const [headerTransparent, setHeaderTransparent] = useState(false)
  const lastScroll = useRef(0)
  const bannerRef = useRef(null)
  const bannerImageRef = useRef(null)
  const bannerTextRef = useRef(null)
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

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let frameId

    function moveBanner() {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(() => {
        if (!bannerRef.current || !bannerImageRef.current || !bannerTextRef.current) {
          return
        }

        const bannerTop = bannerRef.current.getBoundingClientRect().top
        const scrollAmount = Math.min(
          Math.max(-bannerTop, 0),
          bannerRef.current.offsetHeight,
        )

        bannerImageRef.current.style.transform =
          `translate3d(0, ${scrollAmount * 0.2}px, 0) scale(1.12)`
        bannerTextRef.current.style.transform =
          `translate3d(0, ${scrollAmount * 0.08}px, 0)`
      })
    }

    window.addEventListener('scroll', moveBanner, { passive: true })
    moveBanner()

    return () => {
      window.removeEventListener('scroll', moveBanner)
      cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <>
      <header
        className={`site-header${headerHidden ? ' is-hidden' : ''}${headerTransparent ? ' is-transparent' : ''}`}
      >
        <div className="header-inner">
          <a className="brand" href="/" aria-label="Suitmedia - beranda">
            <img className="brand-logo" src={suitmediaLogo} alt="Suitmedia" />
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

      <main className="ideas-main">
        <section
          className="ideas-banner"
          ref={bannerRef}
          aria-labelledby="banner-title"
        >
          <img
            className="banner-image"
            src={bannerContent.image}
            alt=""
            aria-hidden="true"
            ref={bannerImageRef}
          />
          <div className="banner-copy" ref={bannerTextRef}>
            <h1 id="banner-title">{bannerContent.title}</h1>
            <p>{bannerContent.subtitle}</p>
          </div>
        </section>
        <IdeasList />
      </main>
    </>
  )
}

export default App
