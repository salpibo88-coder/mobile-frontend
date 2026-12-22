'use client';
/**
 * Shop Products Manager — stores products in MySQL.
 * Flutter reads GET /api/products to show the shop page.
 * Fields: name, description, price, original_price, category, image, stock, featured, active
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import SidebarLayout from '../../_components/SidebarLayout';

const API = 'http://localhost:8000/api';
const CATEGORIES = ['General','Electronics','Clothing','Food & Drink','Beauty','Sports','Books','Home','Toys'];

interface Product {
  id: number; name: string; description: string|null;
  price: number; original_price: number|null;
  category: string; image_url: string|null;
  stock: number; is_featured: boolean; is_active: boolean; created_at: string;
}
interface Form {
  name: string; description: string; price: string; original_price: string;
  category: string; stock: string; is_featured: boolean; is_active: boolean;
  image: File|null; preview: string|null;
}
const empty: Form = { name:'', description:'', price:'', original_price:'', category:'General', stock:'0', is_featured:false, is_active:true, image:null, preview:null };

export default function ShopManagePage() {
  const [products,   setProducts]   = useState<Product[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [form,       setForm]       = useState<Form>(empty);
  const [editId,     setEditId]     = useState<number|null>(null);
  const [showForm,   setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search,     setSearch]     = useState('');
  const [catFilter,  setCatFilter]  = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search)    params.set('q',search);
      if (catFilter) params.set('category',catFilter);
      const r = await fetch(`${API}/products?${params}`,{headers:{Accept:'application/json'}});
      const j = await r.json();
      setProducts(j.data?.data ?? j.data ?? []);
    } catch { setError('Cannot reach backend.'); } finally { setLoading(false); }
  }
  useEffect(()=>{ load(); },[search,catFilter]); // eslint-disable-line

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      fd.append('name',           form.name);
      fd.append('description',    form.description);
      fd.append('price',          form.price);
      fd.append('original_price', form.original_price);
      fd.append('category',       form.category);
      fd.append('stock',          form.stock);
      fd.append('is_featured',    form.is_featured ? '1' : '0');
      fd.append('is_active',      form.is_active   ? '1' : '0');
      if (form.image) fd.append('image', form.image);
      const url = editId ? `${API}/products/${editId}` : `${API}/products`;
      const res = await fetch(url,{method:'POST',body:fd,headers:{Accept:'application/json'}});
      const j   = await res.json();
      if (!res.ok) { setError(j.errors ? Object.values(j.errors).flat().join(' ') : j.message); return; }
      cancelForm(); load();
    } catch { setError('Network error.');
    } finally { setSubmitting(false); }
  }

  async function del(id: number) {
    if (!confirm('Delete this product?')) return;
    await fetch(`${API}/products/${id}`,{method:'DELETE',headers:{Accept:'application/json'}});
    load();
  }

  function openEdit(p: Product) {
    setEditId(p.id);
    setForm({ name:p.name, description:p.description??'', price:String(p.price), original_price:String(p.original_price??''), category:p.category, stock:String(p.stock), is_featured:p.is_featured, is_active:p.is_active, image:null, preview:p.image_url });
    setShowForm(true); setError('');
  }
  function cancelForm() { setShowForm(false); setEditId(null); setForm(empty); setError(''); }

  const f = (v: keyof Form) => (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [v]: e.target.value }));

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shop Products</h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage products stored in MySQL. Flutter reads <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">GET /api/products</code>.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-2.5 text-center min-w-[64px]">
              <p className="text-2xl font-bold text-orange-500">{products.length}</p>
              <p className="text-xs text-gray-400">Products</p>
            </div>
            <button onClick={()=>{setForm(empty);setEditId(null);setShowForm(true);setError('');}}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-md transition">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
              Add Product
            </button>
          </div>
        </div>

        {error && <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-5 py-3">{error}</div>}

        {/* ── FORM ── */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mb-7 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-5 flex items-center gap-3">
              <div className="bg-white/20 rounded-xl p-2">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/></svg>
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">{editId ? 'Edit Product' : 'Add New Product'}</h2>
                <p className="text-orange-100 text-xs mt-0.5">Stored in MySQL <code className="bg-white/20 px-1 rounded">products</code> table · Flutter shows this in the shop.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-7">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Left col */}
                <div className="flex flex-col gap-4">
                  {/* Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Product Name *</label>
                    <input type="text" placeholder="e.g. Wireless Earbuds Pro" required value={form.name} onChange={f('name')}
                      className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition"/>
                    <span className="text-[11px] text-gray-400">Stored in <code className="bg-gray-100 px-1 rounded">products.name</code></span>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</label>
                    <textarea placeholder="Describe the product features…" value={form.description} onChange={f('description')} rows={3}
                      className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition resize-none"/>
                  </div>

                  {/* Price row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Price ($) *</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">$</span>
                        <input type="number" step="0.01" min="0" placeholder="9.99" required value={form.price} onChange={f('price')}
                          className="w-full border border-gray-200 bg-gray-50 rounded-xl pl-7 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition"/>
                      </div>
                      <span className="text-[11px] text-gray-400"><code className="bg-gray-100 px-1 rounded">products.price</code></span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Original Price</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">$</span>
                        <input type="number" step="0.01" min="0" placeholder="19.99" value={form.original_price} onChange={f('original_price')}
                          className="w-full border border-gray-200 bg-gray-50 rounded-xl pl-7 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition"/>
                      </div>
                      <span className="text-[11px] text-gray-400">Strike-through price</span>
                    </div>
                  </div>

                  {/* Category + Stock */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</label>
                      <select value={form.category} onChange={f('category')}
                        className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition">
                        {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock</label>
                      <input type="number" min="0" value={form.stock} onChange={f('stock')}
                        className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition"/>
                    </div>
                  </div>

                  {/* Featured + Active */}
                  <div className="grid grid-cols-2 gap-3">
                    {[{key:'is_featured',label:'Featured',active:'bg-yellow-50 border-yellow-300 text-yellow-700',dot:'bg-yellow-500'},{key:'is_active',label:'Active on Mobile',active:'bg-green-50 border-green-300 text-green-700',dot:'bg-green-500'}].map(t=>(
                      <div key={t.key} className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{t.label}</label>
                        <button type="button" onClick={()=>setForm(p=>({...p,[t.key]:!p[t.key as 'is_featured'|'is_active']}))}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition ${(form as never)[t.key] ? t.active : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                          <span className={`w-3 h-3 rounded-full ${(form as never)[t.key] ? t.dot : 'bg-gray-300'}`}/>
                          {(form as never)[t.key] ? 'Yes' : 'No'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right col — image */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Product Image</label>
                  <div onClick={()=>fileRef.current?.click()}
                    className="relative flex-1 min-h-[280px] border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-orange-400 transition group bg-gray-50">
                    {form.preview ? (
                      <>
                        <Image src={form.preview} alt="preview" fill className="object-contain p-4" unoptimized/>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center rounded-2xl">
                          <span className="text-white text-sm font-semibold">Click to change</span>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400">
                        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/>
                        </svg>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-600">Click to upload product image</p>
                          <p className="text-xs text-gray-400 mt-1">PNG · JPG · WEBP · max 4 MB</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={e=>{ const file=e.target.files?.[0]; if(file) setForm(p=>({...p,image:file,preview:URL.createObjectURL(file)})); }}/>
                  <span className="text-[11px] text-gray-400">Stored in <code className="bg-gray-100 px-1 rounded">storage/products/</code> · served as <code className="bg-gray-100 px-1 rounded">image_url</code></span>
                </div>
              </div>

              <div className="border-t border-gray-100 mt-6 pt-5 flex gap-3">
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow transition">
                  {submitting ? <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Saving…</> : editId ? 'Update Product' : 'Create Product'}
                </button>
                <button type="button" onClick={cancelForm} className="text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 px-6 py-2.5 rounded-xl transition">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* ── Search + Filter ── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z"/></svg>
            <input type="text" placeholder="Search products…" value={search} onChange={e=>setSearch(e.target.value)}
              className="w-full border border-gray-200 bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 shadow-sm"/>
          </div>
          <select value={catFilter} onChange={e=>setCatFilter(e.target.value)}
            className="border border-gray-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 shadow-sm">
            <option value="">All Categories</option>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </select>
        </div>

        {/* ── TABLE ── */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/></svg>
            <div>
              <h3 className="text-white font-semibold text-sm">products table</h3>
              <p className="text-slate-400 text-xs">MySQL · Flutter reads <code className="text-slate-300">GET /api/products</code></p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-gray-100">
                {['#ID','Image','Name','Price','Category','Stock','Featured','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {loading && <tr><td colSpan={9} className="text-center py-14 text-gray-400">
                  <svg className="w-7 h-7 text-orange-400 animate-spin mx-auto mb-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Loading…
                </td></tr>}
                {!loading && products.length===0 && <tr><td colSpan={9} className="text-center py-14 text-gray-400">No products yet. Click <strong className="text-orange-500">+ Add Product</strong>.</td></tr>}
                {!loading && products.map((p,i)=>(
                  <tr key={p.id} className={`transition-colors hover:bg-orange-50/40 ${i%2===0?'bg-white':'bg-slate-50/40'}`}>
                    <td className="px-4 py-3"><span className="bg-slate-100 text-slate-500 font-mono text-xs px-2 py-1 rounded-lg">#{p.id}</span></td>
                    <td className="px-4 py-3">
                      {p.image_url
                        ? <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-gray-200 shadow-sm"><Image src={p.image_url} alt={p.name} fill className="object-cover" unoptimized/></div>
                        : <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center"><svg className="w-5 h-5 text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"/></svg></div>
                      }
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800 text-sm max-w-[140px] truncate">{p.name}</p>
                      {p.description && <p className="text-gray-400 text-xs mt-0.5 max-w-[140px] truncate">{p.description}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-orange-600">${Number(p.price).toFixed(2)}</p>
                      {p.original_price && <p className="text-gray-400 text-xs line-through">${Number(p.original_price).toFixed(2)}</p>}
                    </td>
                    <td className="px-4 py-3"><span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">{p.category}</span></td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.stock>0?'bg-green-100 text-green-700':'bg-red-100 text-red-600'}`}>{p.stock} left</span>
                    </td>
                    <td className="px-4 py-3 text-center"><span className={`text-lg ${p.is_featured?'text-yellow-500':'text-gray-200'}`}>★</span></td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.is_active?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'}`}>{p.is_active?'Active':'Hidden'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={()=>openEdit(p)} className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">Edit</button>
                        <button onClick={()=>del(p.id)} className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition">Del</button>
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
