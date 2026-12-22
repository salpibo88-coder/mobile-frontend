'use client';
/**
 * Home Slides Manager — stores homepage banner slides in MySQL.
 * Flutter reads GET /api/home-slides to show a carousel.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import SidebarLayout from '../../_components/SidebarLayout';

const API = 'http://localhost:8000/api';

interface Slide {
  id: number; title: string; subtitle: string | null;
  button_text: string | null; bg_color: string;
  sort_order: number; is_active: boolean;
  image_url: string | null; created_at: string;
}
interface Form {
  title: string; subtitle: string; button_text: string;
  bg_color: string; sort_order: string; is_active: boolean;
  image: File | null; preview: string | null;
}
const empty: Form = { title:'', subtitle:'', button_text:'', bg_color:'#1e40af', sort_order:'0', is_active:true, image:null, preview:null };

const BG_PRESETS = ['#1e40af','#7c3aed','#047857','#b91c1c','#0369a1','#92400e','#1f2937'];

export default function HomeManagePage() {
  const [slides,     setSlides]     = useState<Slide[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [form,       setForm]       = useState<Form>(empty);
  const [editId,     setEditId]     = useState<number|null>(null);
  const [showForm,   setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try { const r = await fetch(`${API}/home-slides`,{headers:{Accept:'application/json'}}); const j = await r.json(); setSlides(j.data??[]); }
    catch { setError('Cannot reach backend.'); } finally { setLoading(false); }
  }
  useEffect(()=>{ load(); },[]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      fd.append('title',      form.title);
      fd.append('subtitle',   form.subtitle);
      fd.append('button_text',form.button_text);
      fd.append('bg_color',   form.bg_color);
      fd.append('sort_order', form.sort_order);
      fd.append('is_active',  form.is_active ? '1' : '0');
      if (form.image) fd.append('image', form.image);
      const url = editId ? `${API}/home-slides/${editId}` : `${API}/home-slides`;
      const res = await fetch(url, { method:'POST', body:fd, headers:{Accept:'application/json'} });
      const j   = await res.json();
      if (!res.ok) { setError(j.errors ? Object.values(j.errors).flat().join(' ') : j.message); return; }
      cancelForm(); load();
    } catch { setError('Network error.');
    } finally { setSubmitting(false); }
  }

  async function del(id: number) {
    if (!confirm('Delete this slide?')) return;
    await fetch(`${API}/home-slides/${id}`,{method:'DELETE',headers:{Accept:'application/json'}});
    load();
  }

  function openEdit(s: Slide) {
    setEditId(s.id);
    setForm({ title:s.title, subtitle:s.subtitle??'', button_text:s.button_text??'', bg_color:s.bg_color, sort_order:String(s.sort_order), is_active:s.is_active, image:null, preview:s.image_url });
    setShowForm(true); setError('');
  }
  function cancelForm() { setShowForm(false); setEditId(null); setForm(empty); setError(''); }

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Home Slides</h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage homepage banner slides. Flutter reads <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">GET /api/home-slides</code> to show a carousel.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-2.5 text-center min-w-[64px]">
              <p className="text-2xl font-bold text-blue-600">{slides.length}</p>
              <p className="text-xs text-gray-400">Slides</p>
            </div>
            <button onClick={()=>{setForm(empty);setEditId(null);setShowForm(true);setError('');}}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-md transition">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
              Add Slide
            </button>
          </div>
        </div>

        {error && <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-5 py-3">{error}</div>}

        {/* ── FORM ── */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mb-7 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-5 flex items-center gap-3">
              <div className="bg-white/20 rounded-xl p-2">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"/></svg>
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">{editId ? 'Edit Slide' : 'Add New Slide'}</h2>
                <p className="text-blue-100 text-xs mt-0.5">This slide will appear in the Flutter mobile homepage carousel.</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="px-8 py-7">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left */}
                <div className="flex flex-col gap-4">
                  {[{label:'Title *',key:'title',ph:'e.g. Summer Sale',req:true},{label:'Subtitle',key:'subtitle',ph:'e.g. Up to 50% off'},{label:'Button Text',key:'button_text',ph:'e.g. Shop Now'}].map(f=>(
                    <div key={f.key} className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{f.label}</label>
                      <input type="text" placeholder={f.ph} required={!!f.req} value={(form as never)[f.key] as string}
                        onChange={e=>setForm(prev=>({...prev,[f.key]:e.target.value}))}
                        className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition"/>
                    </div>
                  ))}
                  {/* Background color */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Background Colour</label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {BG_PRESETS.map(c=>(
                        <button key={c} type="button" onClick={()=>setForm(f=>({...f,bg_color:c}))}
                          style={{background:c}}
                          className={`w-8 h-8 rounded-lg transition-all ${form.bg_color===c ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : 'hover:scale-105'}`}/>
                      ))}
                      <input type="color" value={form.bg_color} onChange={e=>setForm(f=>({...f,bg_color:e.target.value}))}
                        className="w-8 h-8 rounded-lg border border-gray-200 cursor-pointer"/>
                    </div>
                  </div>
                  {/* Sort + Active */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Sort Order</label>
                      <input type="number" min={0} value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))}
                        className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"/>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Active</label>
                      <button type="button" onClick={()=>setForm(f=>({...f,is_active:!f.is_active}))}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition ${form.is_active ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                        <span className={`w-3 h-3 rounded-full ${form.is_active ? 'bg-green-500' : 'bg-gray-300'}`}/>
                        {form.is_active ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right — image + preview */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Banner Image</label>
                  <div onClick={()=>fileRef.current?.click()}
                    style={{background: form.preview ? undefined : form.bg_color+'33'}}
                    className="relative flex-1 min-h-[200px] border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-400 transition group">
                    {form.preview ? (
                      <>
                        <Image src={form.preview} alt="preview" fill className="object-cover" unoptimized/>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">Click to change</span>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                        {/* Fake slide preview */}
                        <div className="rounded-xl px-6 py-4 text-center" style={{background:form.bg_color}}>
                          <p className="text-white font-bold text-sm">{form.title||'Slide Title'}</p>
                          {form.subtitle && <p className="text-white/70 text-xs mt-1">{form.subtitle}</p>}
                          {form.button_text && <span className="mt-2 inline-block bg-white/20 text-white text-xs px-3 py-1 rounded-full">{form.button_text}</span>}
                        </div>
                        <p className="text-gray-400 text-xs mt-2">Click to upload banner image</p>
                      </div>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={e=>{ const f=e.target.files?.[0]; if(f) setForm(prev=>({...prev,image:f,preview:URL.createObjectURL(f)})); }}/>
                  <span className="text-[11px] text-gray-400">PNG/JPG/WEBP · max 4 MB · stored in <code className="bg-gray-100 px-1 rounded">storage/slides/</code></span>
                </div>
              </div>

              <div className="border-t border-gray-100 mt-6 pt-5 flex gap-3">
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow transition">
                  {submitting ? <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Saving…</> : editId ? 'Update Slide' : 'Create Slide'}
                </button>
                <button type="button" onClick={cancelForm} className="text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 px-6 py-2.5 rounded-xl transition">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* ── TABLE ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"/></svg>
            <div>
              <h3 className="text-white font-semibold text-sm">home_slides table</h3>
              <p className="text-slate-400 text-xs">MySQL · Flutter reads <code className="text-slate-300">GET /api/home-slides</code></p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-gray-100">
                {['#ID','Preview','Title','Subtitle','Button','Colour','Order','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {loading && <tr><td colSpan={9} className="text-center py-14 text-gray-400">
                  <svg className="w-7 h-7 text-blue-400 animate-spin mx-auto mb-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Loading…
                </td></tr>}
                {!loading && slides.length===0 && <tr><td colSpan={9} className="text-center py-14 text-gray-400">No slides yet. Click <strong className="text-blue-600">+ Add Slide</strong>.</td></tr>}
                {!loading && slides.map((s,i)=>(
                  <tr key={s.id} className={`transition-colors hover:bg-blue-50/50 ${i%2===0?'bg-white':'bg-slate-50/40'}`}>
                    <td className="px-4 py-3"><span className="bg-slate-100 text-slate-500 font-mono text-xs px-2 py-1 rounded-lg">#{s.id}</span></td>
                    <td className="px-4 py-3">
                      {s.image_url
                        ? <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-gray-200"><Image src={s.image_url} alt={s.title} fill className="object-cover" unoptimized/></div>
                        : <div className="w-16 h-10 rounded-lg flex items-center justify-center text-white text-[10px] font-bold" style={{background:s.bg_color}}>{s.title.slice(0,3)}</div>
                      }
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800 max-w-[120px] truncate">{s.title}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-[120px] truncate">{s.subtitle||'—'}</td>
                    <td className="px-4 py-3"><span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{s.button_text||'—'}</span></td>
                    <td className="px-4 py-3"><div className="flex items-center gap-1.5"><div className="w-5 h-5 rounded-md border border-gray-200" style={{background:s.bg_color}}/><span className="text-xs font-mono text-gray-500">{s.bg_color}</span></div></td>
                    <td className="px-4 py-3 text-center text-gray-600 font-mono text-xs">{s.sort_order}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{s.is_active?'Active':'Hidden'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={()=>openEdit(s)} className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</button>
                        <button onClick={()=>del(s.id)} className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
