'use client';

import { MOCK_VOLUNTEERS } from '@/lib/mock-data';
import { Shield, Users, Bell, Save } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      {/* Org Settings */}
      <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-600/10 rounded-lg"><Shield className="w-4 h-4 text-blue-400" /></div>
          <div><h3 className="text-white font-semibold">Organization Settings</h3><p className="text-[#555] text-xs">Super Admin only</p></div>
        </div>
        {[['Organization Name', 'ImpactLens NGO', 'text'], ['Org Slug', 'impactlens-ngo', 'text'], ['Contact Email', 'admin@impactlens.in', 'email']].map(([label, value, type]) => (
          <div key={label as string}>
            <label className="text-[#888] text-xs block mb-1.5">{label}</label>
            <input defaultValue={value as string} type={type as string} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-600/50 transition-colors" />
          </div>
        ))}
        <div>
          <label className="text-[#888] text-xs block mb-1.5">Plan</label>
          <select className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white outline-none w-full">
            <option value="pro">Pro</option><option value="free">Free</option><option value="enterprise">Enterprise</option>
          </select>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg transition-colors">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      {/* Notifications */}
      <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-yellow-500/10 rounded-lg"><Bell className="w-4 h-4 text-yellow-400" /></div>
          <h3 className="text-white font-semibold">Notifications</h3>
        </div>
        {['Critical incidents (U4–U5)', 'New volunteer assignments', 'Daily summary reports', 'System health alerts'].map(label => (
          <div key={label} className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0">
            <span className="text-[#888] text-sm">{label}</span>
            <div className="w-9 h-5 bg-blue-600 rounded-full relative cursor-pointer">
              <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Team */}
      <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600/10 rounded-lg"><Users className="w-4 h-4 text-purple-400" /></div>
            <h3 className="text-white font-semibold">Team Members</h3>
          </div>
          <button className="text-xs px-3 py-1.5 border border-blue-600/30 text-blue-400 rounded-lg hover:bg-blue-600/10 transition-colors">+ Invite</button>
        </div>
        <div className="space-y-2">
          {[{ name:'Vijay Kumar', email:'vijay@impactlens.in', role:'super_admin' }, ...MOCK_VOLUNTEERS].map((m, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/2 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">{m.name.charAt(0)}</div>
              <div className="flex-1">
                <p className="text-white text-sm font-medium">{m.name}</p>
                <p className="text-[#555] text-xs">{'email' in m ? m.email : `${m.location} area`}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                ('role' in m && m.role === 'super_admin') ? 'bg-blue-500/10 text-blue-400' :
                ('role' in m && m.role === 'dispatcher') ? 'bg-purple-500/10 text-purple-400' :
                'bg-green-500/10 text-green-400'
              }`}>
                {('role' in m ? m.role : 'volunteer').replace('_',' ')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
