'use client';

import SidebarLayout from '../../_components/SidebarLayout';

export default function SettingsPage() {
  return (
    <SidebarLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-500 text-sm mb-8">Configure your application settings.</p>

        <div className="flex flex-col gap-5">
          {[
            { label: 'API Base URL',      value: 'http://localhost:8000/api', desc: 'Laravel backend endpoint' },
            { label: 'Database',          value: 'MySQL via XAMPP',           desc: 'my_backend_db' },
            { label: 'Flutter API URL',   value: 'GET /api/contents',         desc: 'Mobile app reads this' },
            { label: 'Image Storage',     value: 'storage/app/public/',       desc: 'Served via /storage/...' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-700">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
              </div>
              <code className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg font-mono">{s.value}</code>
            </div>
          ))}
        </div>
      </div>
    </SidebarLayout>
  );
}
