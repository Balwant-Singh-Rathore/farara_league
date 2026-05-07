import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-[#0D1635] mt-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="FCL" className="h-10 w-10 object-contain" />
              <div>
                <div className="text-base font-extrabold text-white">FCL</div>
                <div className="text-[10px] text-[#8899CC] font-medium">Farara Cricket League</div>
              </div>
            </div>
            <p className="text-[#8899CC] text-sm mb-2">Official portal of the Farara Cricket League</p>
            <p className="text-[#5566AA] text-xs italic">&quot;Village Cricket, Champions Made&quot;</p>
            <div className="flex gap-2 mt-5">
              <div className="h-1 w-8 rounded-full bg-[#1B2B6B]" />
              <div className="h-1 w-4 rounded-full bg-[#F59E0B]" />
              <div className="h-1 w-2 rounded-full bg-[#2D4AB0]" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/matches',   label: 'Matches' },
                { href: '/teams',     label: 'Teams' },
                { href: '/standings', label: 'Points Table' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#8899CC] hover:text-white text-sm transition-colors hover:translate-x-0.5 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">More</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/sponsors',    label: 'Sponsors' },
                { href: '/auth/login',  label: 'Admin Login' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#8899CC] hover:text-white text-sm transition-colors hover:translate-x-0.5 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[#5566AA] text-xs">&copy; {new Date().getFullYear()} Farara Cricket League. All rights reserved.</p>
          <p className="text-[#3D4D7A] text-xs">Built with ❤️ for the village of Farara</p>
        </div>
      </div>
    </footer>
  )
}
