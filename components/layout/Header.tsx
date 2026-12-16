'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu'
import {
  Moon,
  Sun,
  Menu,
  X,
  BookOpen,
  Calendar,
  Library,
  GraduationCap,
  Crown,
  Flame,
  User,
  LogOut,
  ShieldCheck,
  Users,
  Languages,
  Landmark,
  ShoppingBag,
  Shirt,
  HeartHandshake,
  Sparkles,
  Hash,
  Video,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { SiteLogo } from '@/components/layout/SiteLogo'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { AdminColacaoBanner } from '@/components/admin/AdminColacaoBanner'
import { HeaderDonationPix } from '@/components/layout/HeaderDonationPix'
import { useProfile } from '@/hooks/useProfile'
import type { SessionDisplay } from '@/lib/session-display'
import { createClient, supabaseConfigured } from '@/lib/supabase'

type NavItem = {
  href: string
  label: string
  icon: typeof BookOpen
  accent?: 'gold' | 'shop' | 'merch'
  chip?: string
}

const mainNavLinks: NavItem[] = [
  { href: '/sobre', label: 'Quem somos', icon: Landmark, chip: 'bg-[#5B21B6]' },
  { href: '/comunidade', label: 'Comunidade', icon: HeartHandshake, chip: 'bg-[#BE185D]' },
  { href: '/calendar', label: 'Calendário', icon: Calendar, chip: 'bg-[#0F766E]' },
  { href: '/parashot', label: 'Parashot', icon: BookOpen, chip: 'bg-[#1D4ED8]' },
  { href: '/chagim', label: 'Chagim', icon: Flame, chip: 'bg-[#C2410C]' },
  { href: '/imersoes', label: 'Imersões', icon: Sparkles, chip: 'bg-[#7E22CE]' },
  { href: '/studies', label: 'Estudos', icon: GraduationCap, chip: 'bg-[#047857]' },
  { href: '/beit-midrash', label: 'Beit Midrash', icon: Video, chip: 'bg-[#DC2626]' },
  { href: '/library', label: 'Biblioteca', icon: Library, chip: 'bg-[#92400E]' },
  { href: '/tanach', label: 'Tanach', icon: Languages, chip: 'bg-[#A16207]' },
  { href: '/gematria', label: 'Gematria', icon: Hash, chip: 'bg-[#3730A3]' },
  { href: '/lideres/painel', label: 'Portal de Líderes', icon: Users, chip: 'bg-[#3F6212]' },
]

/** Sempre visíveis no desktop, ao lado da conta — não ficam cortados pelo menu central. */
const featuredNavLinks: NavItem[] = [
  { href: '/loja-bim', label: 'Loja BIM', icon: Shirt, accent: 'merch' },
  { href: '/loja', label: 'Acqua Rios', icon: ShoppingBag, accent: 'shop' },
  { href: '/premium', label: 'Premium', icon: Crown, accent: 'gold' },
]

const mobileNavLinks: NavItem[] = [...featuredNavLinks, ...mainNavLinks]

function NavGlyph({
  icon: Icon,
  chip,
  box,
  glyph,
}: {
  icon: NavItem['icon']
  chip?: string
  box: string
  glyph: string
}) {
  if (!chip) {
    return <Icon className={cn(glyph, 'shrink-0 opacity-90')} aria-hidden="true" />
  }
  return (
    <span
      className={cn('inline-flex items-center justify-center rounded-md text-white shrink-0 shadow-sm', chip, box)}
      aria-hidden="true"
    >
      <Icon className={glyph} />
    </span>
  )
}

function navLinkClass(accent: NavItem['accent'], isActive: boolean) {
  if (accent === 'gold') {
    return 'text-gold-600 dark:text-gold-400 hover:text-gold-700 dark:hover:text-gold-300 font-medium'
  }
  if (accent === 'shop') {
    return 'text-cyan-700 dark:text-cyan-400 hover:text-cyan-800 dark:hover:text-cyan-300 font-medium'
  }
  if (accent === 'merch') {
    return 'text-petroleum-800 dark:text-gold-400 hover:text-gold-700 dark:hover:text-gold-300 font-medium'
  }
  if (isActive) {
    return 'text-petroleum-800 dark:text-parchment-100 font-semibold'
  }
  return 'text-warmgray-500 dark:text-warmgray-400 hover:text-foreground dark:hover:text-parchment-100'
}

function RoleBadge({ role, isLeader }: { role: string; isLeader?: boolean }) {
  if (role === 'admin')
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-inter font-semibold px-1.5 py-0.5 rounded-full bg-petroleum-800 text-gold-400">
        <ShieldCheck className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        Admin
      </span>
    )
  if (isLeader)
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-inter font-semibold px-1.5 py-0.5 rounded-full bg-petroleum-800/15 text-petroleum-800 dark:text-gold-400">
        <Users className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        Líder
      </span>
    )
  if (role === 'premium')
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-inter font-semibold px-1.5 py-0.5 rounded-full bg-gold-500/20 text-gold-600 dark:text-gold-400">
        <Crown className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        Premium
      </span>
    )
  return (
    <span className="inline-flex items-center text-[10px] font-inter font-medium px-1.5 py-0.5 rounded-full bg-muted text-warmgray-500 dark:text-warmgray-400">
      Membro
    </span>
  )
}

function AvatarCircle({ initials, className }: { initials: string; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-full bg-petroleum-gradient flex items-center justify-center shrink-0',
        className,
      )}
      aria-hidden="true"
    >
      <span className="font-cinzel font-semibold text-gold-400">{initials}</span>
    </div>
  )
}

function AccountTriggerContent({ session, isLeader }: { session: SessionDisplay; isLeader?: boolean }) {
  return (
    <>
      <AvatarCircle initials={session.initials} className="h-8 w-8 text-[11px]" />
      <div className="flex flex-col items-start leading-none gap-0.5 min-w-0">
        <span className="text-xs font-inter font-medium text-foreground max-w-[120px] truncate">
          {session.firstName}
        </span>
        <RoleBadge role={session.role} isLeader={isLeader} />
      </div>
    </>
  )
}

export function Header() {
  const { resolvedTheme, setTheme } = useTheme()
  const { loading, sessionDisplay, isLeader, isMestre, isShopOwner } = useProfile()
  const canOpenLeaderPanel = isLeader || isMestre
  const showSession = Boolean(sessionDisplay)
  const showAuthLoading = loading && !showSession
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  async function handleSignOut() {
    if (!supabaseConfigured) return
    const supabase = createClient()
    await supabase.auth.signOut()
    setMobileOpen(false)
    router.refresh()
    router.push('/')
  }

  const authLoadingSlot = <div className="h-9 w-9 rounded-full bg-muted animate-pulse shrink-0" aria-hidden="true" />
  const isDark = mounted && resolvedTheme === 'dark'

  const isAdmin = sessionDisplay?.role === 'admin'

  return (
    <>
    <AdminColacaoBanner isAdmin={isAdmin} />
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm relative">
      <div
        className="absolute bottom-0 inset-x-0 h-px pointer-events-none"
        style={{
          background:
            'linear-gradient(to right, transparent 0%, rgba(201,168,76,0.18) 30%, rgba(201,168,76,0.18) 70%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center gap-3 group shrink-0" aria-label="Sinagoga Brit Im Mashiach - Início">
            <SiteLogo />
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="font-cinzel text-sm md:text-base font-semibold text-petroleum-800 dark:text-parchment-100 tracking-widest">
                BRIT IM MASHIACH
              </span>
              <span className="text-[10px] md:text-xs font-hebrew text-warmgray-500 tracking-widest" dir="rtl" lang="he">
                ברית עם המשיח
              </span>
            </div>
          </Link>

          {/* QR PIX: área entre marca e links (desktop), quase na borda da barra */}
          <div className="hidden md:flex flex-1 items-center justify-end self-stretch min-w-0 min-h-0 px-2 lg:px-4 py-1">
            <HeaderDonationPix showInlineQr />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <nav
              className="hidden md:flex items-center gap-0.5 sm:gap-1 pr-1 border-r border-border/40 mr-0.5"
              aria-label="Doação, lojas e Premium"
            >
              <HeaderDonationPix />
              {featuredNavLinks.map(({ href, label, icon: Icon, accent, chip }) => {
                const isActive = pathname === href || pathname.startsWith(href + '/')
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'whitespace-nowrap shrink-0 py-2 text-[13px] font-inter transition-colors duration-150 inline-flex items-center gap-1 px-2 lg:px-2.5 rounded-lg',
                      navLinkClass(accent, isActive),
                      accent === 'shop' && 'hover:bg-cyan-500/10',
                      accent === 'merch' && 'hover:bg-gold-500/10',
                      accent === 'gold' && 'hover:bg-gold-500/10',
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <NavGlyph icon={Icon} chip={chip} box="h-5 w-5" glyph="w-3 h-3" />
                    {label}
                  </Link>
                )
              })}
            </nav>
            {mounted && (
              <button
                type="button"
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="p-2 rounded-lg hover:bg-muted transition-colors text-warmgray-500 hover:text-foreground"
                aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              >
                {isDark ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}

            <NotificationBell hasSession={showSession} />

            {/* Desktop: logado = dropdown Radix; deslogado = Entrar */}
            {showAuthLoading ? (
              <div className="hidden md:block">{authLoadingSlot}</div>
            ) : showSession && sessionDisplay ? (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      'hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg',
                      'border border-transparent hover:border-border/60 hover:bg-muted/80 transition-colors',
                      'outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40',
                    )}
                    aria-label="Menu da conta"
                  >
                    <AccountTriggerContent session={sessionDisplay} isLeader={isLeader} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    className={cn(
                      'z-[100] min-w-[11rem] overflow-hidden rounded-xl border border-border/60 bg-background p-1 shadow-lg',
                      'animate-fade-in data-[state=open]:animate-in data-[state=closed]:animate-out',
                    )}
                  >
                    <DropdownMenuItem asChild className="cursor-pointer rounded-lg p-0 focus:bg-muted">
                      <Link
                        href="/profile"
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm font-inter text-foreground"
                      >
                        <User className="h-3.5 w-3.5 text-warmgray-400 shrink-0" aria-hidden="true" />
                        Meu Perfil
                      </Link>
                    </DropdownMenuItem>
                    {canOpenLeaderPanel && (
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg p-0 focus:bg-muted">
                        <Link
                          href="/lideres/painel"
                          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-inter text-foreground"
                        >
                          <Users className="h-3.5 w-3.5 text-warmgray-400 shrink-0" aria-hidden="true" />
                          Portal de Líderes
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isShopOwner && (
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg p-0 focus:bg-muted">
                        <Link
                          href="/loja/painel"
                          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-inter text-foreground"
                        >
                          <ShoppingBag className="h-3.5 w-3.5 text-warmgray-400 shrink-0" aria-hidden="true" />
                          Minha loja
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {sessionDisplay.role === 'admin' && (
                      <DropdownMenuItem asChild className="cursor-pointer rounded-lg p-0 focus:bg-muted">
                        <Link
                          href="/admin"
                          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-inter text-foreground"
                        >
                          <Users className="h-3.5 w-3.5 text-warmgray-400 shrink-0" aria-hidden="true" />
                          Manutenção
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="my-0.5 h-px bg-border/60" />
                    <DropdownMenuItem
                      className="cursor-pointer rounded-lg px-3 py-2 text-sm font-inter text-warmgray-600 focus:text-foreground dark:text-warmgray-400"
                      onSelect={(e) => {
                        e.preventDefault()
                        void handleSignOut()
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Sair
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenu>
            ) : (
              <Link
                href="/auth"
                className="hidden md:inline-flex items-center gap-2 text-sm font-inter font-medium text-warmgray-600 dark:text-warmgray-400 hover:text-petroleum-800 dark:hover:text-parchment-100 border border-border/50 hover:border-gold-500/30 transition-colors px-3 py-2 rounded-lg"
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                Entrar
              </Link>
            )}

            {/* Mobile: barra superior — avatar (abre menu) ou Entrar */}
            {showAuthLoading ? (
              <div className="md:hidden flex items-center">{authLoadingSlot}</div>
            ) : showSession && sessionDisplay ? (
              <button
                type="button"
                className="md:hidden flex h-9 w-9 items-center justify-center shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40 rounded-full"
                aria-label="Abrir menu — sua conta"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <AvatarCircle initials={sessionDisplay.initials} className="h-9 w-9 text-[11px]" />
              </button>
            ) : (
              <Link
                href="/auth"
                className="md:hidden inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/50 px-2.5 text-xs sm:text-sm font-inter font-medium text-warmgray-600 dark:text-warmgray-400 hover:border-gold-500/30 hover:text-petroleum-800 dark:hover:text-parchment-100 transition-colors shrink-0"
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                Entrar
              </Link>
            )}

            <button
              type="button"
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors shrink-0"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label="Menu de navegação"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          className="hidden lg:flex items-center justify-center flex-wrap gap-x-1 border-t border-border/40 py-1.5"
          aria-label="Navegação principal"
        >
          {mainNavLinks.map(({ href, label, icon: Icon, accent, chip }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'whitespace-nowrap shrink-0 py-2 text-[13px] xl:text-sm font-inter transition-colors duration-150 relative inline-flex items-center gap-1 px-2 lg:px-2.5 xl:px-3',
                  navLinkClass(accent, isActive),
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <NavGlyph icon={Icon} chip={chip} box="h-5 w-5" glyph="w-3 h-3" />
                {label}
                {isActive && !accent && (
                  <span
                    className="absolute bottom-0.5 left-2 right-2 xl:left-3 xl:right-3 h-px bg-gold-500/50 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </Link>
            )
          })}
        </nav>

            {mobileOpen && (
          <nav
            id="mobile-nav"
            className="md:hidden border-t border-border/40 py-3 pb-4 space-y-0.5 animate-fade-in"
            aria-label="Navegação mobile"
          >
            <div className="px-1 pb-2 mb-1 border-b border-border/40">
              <HeaderDonationPix />
            </div>
            {mobileNavLinks.map(({ href, label, icon: Icon, accent, chip }) => {
              const isActive = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-inter transition-colors w-full',
                    accent
                      ? navLinkClass(accent, isActive)
                      : isActive
                        ? 'text-petroleum-800 dark:text-parchment-100 bg-muted font-semibold'
                        : 'text-foreground/70 hover:text-foreground hover:bg-muted',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <NavGlyph icon={Icon} chip={chip} box="h-6 w-6" glyph="w-3.5 h-3.5" />
                  {label}
                </Link>
              )
            })}
            <div className="pt-2.5 border-t border-border/40 mt-2 px-1 space-y-1">
              {showSession && sessionDisplay ? (
                <>
                  <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-muted/40">
                    <AvatarCircle initials={sessionDisplay.initials} className="h-10 w-10 text-xs" />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-inter font-medium text-foreground truncate">
                        {sessionDisplay.firstName}
                      </span>
                      <RoleBadge role={sessionDisplay.role} isLeader={isLeader} />
                      <span className="text-[10px] font-inter text-warmgray-500 truncate">{sessionDisplay.email}</span>
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter text-foreground hover:bg-muted w-full"
                  >
                    <User className="w-4 h-4 text-warmgray-400 shrink-0" aria-hidden="true" />
                    Meu Perfil
                  </Link>
                  {canOpenLeaderPanel && (
                    <Link
                      href="/lideres/painel"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter text-foreground hover:bg-muted w-full"
                    >
                      <Users className="w-4 h-4 text-warmgray-400 shrink-0" aria-hidden="true" />
                      Portal de Líderes
                    </Link>
                  )}
                  {isShopOwner && (
                    <Link
                      href="/loja/painel"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter text-foreground hover:bg-muted w-full"
                    >
                      <ShoppingBag className="w-4 h-4 text-warmgray-400 shrink-0" aria-hidden="true" />
                      Minha loja
                    </Link>
                  )}
                  {sessionDisplay.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter text-foreground hover:bg-muted w-full"
                    >
                      <Users className="w-4 h-4 text-warmgray-400 shrink-0" aria-hidden="true" />
                      Manutenção do site
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter text-warmgray-600 hover:text-foreground hover:bg-muted w-full text-left"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Sair
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full justify-center text-center text-sm flex items-center gap-2 py-2.5"
                >
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Entrar na plataforma
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
    </>
  )
}
