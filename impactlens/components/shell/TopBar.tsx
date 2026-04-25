'use client';

import { Bell, Search, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, { title: string; desc: string }> = {
  '/overview': { title: 'Analytics Command Center', desc: 'Real-time operational overview' },
  '/map': { title: 'Live Map', desc: 'Geospatial incident tracking' },
  '/incidents': { title: 'Incident Data Grid', desc: 'Full incident management' },
  '/dispatch': { title: 'Dispatch Console', desc: 'Volunteer coordination & routing' },
  '/route-test': { title: 'AI Router Test', desc: 'Test backend routing decisions' },
  '/settings': { title: 'Settings', desc: 'Organization configuration' },
};

export function TopBar() {
  const pathname = usePathname();
  const page = PAGE_TITLES[pathname] ?? { title: 'ImpactLens', desc: '' };

  return (
    <header className="h-14 border-b border-[#1f1f1f] bg-[#0a0a0a] flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <h1 className="text-white font-semibold text-sm">{page.title}</h1>
        {page.desc && <p className="text-[#555] text-xs">{page.desc}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-3 py-1.5 text-[#555] text-xs">
          <Search className="w-3.5 h-3.5" />
          <span>Search...</span>
          <kbd className="ml-2 text-[10px] bg-[#252525] px-1.5 py-0.5 rounded">⌘K</kbd>
        </div>
        <button className="relative p-2 rounded-lg hover:bg-white/5 text-[#888] transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/5 rounded-lg px-2 py-1.5 transition-colors">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">V</div>
          <div className="hidden sm:block">
            <p className="text-white text-xs font-medium leading-tight">Vijay Kumar</p>
            <p className="text-[#555] text-[10px]">Super Admin</p>
          </div>
          <ChevronDown className="w-3 h-3 text-[#555]" />
        </div>
      </div>
    </header>
  );
}
