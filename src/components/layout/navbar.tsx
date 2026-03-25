"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Search,
  Globe,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Shield,
  Heart,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/lib/i18n/context'
import { useCart } from '@/lib/cart-context'
import { useAuth } from '@/lib/auth-context'

export function Navbar() {
  const { t, lang, setLang } = useLanguage()
  const { totalItems } = useCart()
  const { user, profile, signOut } = useAuth()
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const dark = document.documentElement.classList.contains('dark')
    setIsDark(dark)
  }, [])

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark')
    setIsDark(!isDark)
  }

  const toggleLang = () => {
    setLang(lang === 'en' ? 'mm' : 'en')
  }

  const isActive = (path: string) => pathname === path

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/products', label: t.nav.products },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Heart className="h-6 w-6 text-rose fill-rose transition-transform group-hover:scale-110" />
            <span className="text-xl font-bold gradient-text">GlowMuse</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive(link.href)
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLang}
              className="hidden sm:inline-flex"
              title={lang === 'en' ? 'Myanmar' : 'English'}
            >
              <Globe className="h-4 w-4" />
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="hidden sm:inline-flex"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Cart */}
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingBag className="h-4 w-4" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px] bg-primary text-primary-foreground">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="hidden md:flex items-center gap-1">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="gap-1.5" title={t.nav.dashboard}>
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="text-xs">{t.nav.dashboard}</span>
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="gap-1.5" title={t.nav.admin}>
                    <Shield className="h-4 w-4" />
                    <span className="text-xs">{t.nav.admin}</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={signOut} title={t.nav.logout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Link href="/auth/login" className="hidden md:inline-flex">
                <Button variant="ghost" size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  {t.nav.login}
                </Button>
              </Link>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger className="md:hidden inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 w-9">
                  <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="right" className="w-72 pt-12">
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`text-lg font-medium py-2 px-4 rounded-lg transition-colors ${
                        isActive(link.href)
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}

                  <div className="border-t pt-4 mt-2">
                    {user ? (
                      <>
                        <Link
                          href="/dashboard"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 py-2 px-4 rounded-lg hover:bg-muted transition-colors"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          {t.nav.dashboard}
                        </Link>
                        <Link
                          href="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 py-2 px-4 rounded-lg hover:bg-muted transition-colors"
                        >
                          <Shield className="h-4 w-4" />
                          {t.nav.admin}
                        </Link>
                        <button
                          onClick={() => {
                            signOut()
                            setMobileOpen(false)
                          }}
                          className="flex items-center gap-3 py-2 px-4 rounded-lg hover:bg-muted transition-colors w-full text-left text-destructive"
                        >
                          <LogOut className="h-4 w-4" />
                          {t.nav.logout}
                        </button>
                      </>
                    ) : (
                      <Link
                        href="/auth/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 py-2 px-4 rounded-lg hover:bg-muted transition-colors"
                      >
                        <User className="h-4 w-4" />
                        {t.nav.login}
                      </Link>
                    )}
                  </div>

                  <div className="border-t pt-4 mt-2 flex items-center gap-2 px-4">
                    <Button variant="outline" size="sm" onClick={toggleLang} className="flex-1">
                      <Globe className="h-4 w-4 mr-2" />
                      {lang === 'en' ? 'Myanmar' : 'English'}
                    </Button>
                    <Button variant="outline" size="icon" onClick={toggleTheme}>
                      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
