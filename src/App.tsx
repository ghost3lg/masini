import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, supabaseConfigured, ADMIN_PASSWORD, type CarListing, type NewListing } from './lib/supabase';
import { Car, Phone, Eye, EyeOff, X, Plus, Trash2, LogOut, Search, Fuel, Gauge, Calendar, Cog, MapPin, ShieldCheck } from 'lucide-react';

const HERO_IMAGE = 'https://images.pexels.com/photos/12700837/pexels-photo-12700837.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

type View = 'list' | 'admin';

interface ListingForm {
  title: string;
  brand: string;
  model: string;
  year: string;
  price: string;
  mileage: string;
  fuel: string;
  gearbox: string;
  description: string;
  phone: string;
  image_url: string;
}

const emptyForm: ListingForm = {
  title: '', brand: '', model: '', year: '', price: '', mileage: '',
  fuel: 'Benzina', gearbox: 'Manuala', description: '', phone: '', image_url: '',
};

const FUELS = ['Benzina', 'Motorina', 'Hibrid', 'Electric', 'GPL'];
const GEARBOXES = ['Manuala', 'Automata'];

function formatPrice(price: number): string {
  return new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 }).format(price) + ' €';
}

function formatMileage(mileage: number | null): string {
  if (!mileage) return '';
  return new Intl.NumberFormat('ro-RO').format(mileage) + ' km';
}

function ListingCard({ listing, onContact }: { listing: CarListing; onContact: (listing: CarListing) => void }) {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col">
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <Car className="w-14 h-14 text-slate-300" />
          </div>
        )}
        <span className="absolute top-3 left-3 bg-blue-950/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
          {listing.year || '—'}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2">{listing.title}</h3>

        <div className="mt-2 text-2xl font-extrabold text-blue-700">{formatPrice(listing.price)}</div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
          {listing.fuel && (
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
              <Fuel className="w-3.5 h-3.5 text-slate-400" /> {listing.fuel}
            </span>
          )}
          {listing.gearbox && (
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
              <Cog className="w-3.5 h-3.5 text-slate-400" /> {listing.gearbox}
            </span>
          )}
          {listing.mileage ? (
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
              <Gauge className="w-3.5 h-3.5 text-slate-400" /> {formatMileage(listing.mileage)}
            </span>
          ) : null}
          {listing.year ? (
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> {listing.year}
            </span>
          ) : null}
        </div>

        {listing.description && (
          <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-2">{listing.description}</p>
        )}

        <button
          onClick={() => onContact(listing)}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all duration-200"
        >
          <Phone className="w-4 h-4" />
          Contacteaza
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>('list');
  const [listings, setListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ListingForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Admin password gate
  const [pwModal, setPwModal] = useState(false);
  const [pw, setPw] = useState('');
  const [pwError, setPwError] = useState(false);

  // Alt+G+4 sequence detection
  const altPressedRef = useRef(false);
  const seqRef = useRef<{ g: boolean; four: boolean }>({ g: false, four: false });

  const openAdmin = useCallback(() => {
    setPwModal(true);
    setPw('');
    setPwError(false);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.altKey && !altPressedRef.current) {
        altPressedRef.current = true;
        seqRef.current = { g: false, four: false };
      }
      if (e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'g' || e.code === 'KeyG') seqRef.current.g = true;
        if (key === '4' || e.code === 'Digit4' || e.code === 'Numpad4') {
          if (seqRef.current.g) {
            seqRef.current.four = true;
            e.preventDefault();
            openAdmin();
          }
        }
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        altPressedRef.current = false;
        // reset if 4 was not the last key pressed
        setTimeout(() => { seqRef.current = { g: false, four: false }; }, 50);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [openAdmin]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!supabaseConfigured) {
      setError('Conexiunea la baza de date nu este configurata. Verifica variabilele VITE_SUPABASE_URL si VITE_SUPABASE_ANON_KEY.');
      setListings([]);
      setLoading(false);
      return;
    }
    const { data, error: err } = await supabase
      .from('car_listings')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError('Nu am putut incarca anunturile. Incearca din nou.');
      setListings([]);
    } else {
      setListings((data as CarListing[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleContact = (listing: CarListing) => {
    const cleanPhone = listing.phone.replace(/[^+\d]/g, '');
    window.location.href = `tel:${cleanPhone}`;
  };

  const submitPassword = () => {
    if (pw === ADMIN_PASSWORD) {
      setPwModal(false);
      setView('admin');
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const handleSave = async () => {
    setFormError(null);
    if (!form.title.trim() || !form.phone.trim() || !form.price) {
      setFormError('Completeaza macar titlul, pretul si telefonul.');
      return;
    }
    setSaving(true);
    const payload: NewListing = {
      title: form.title.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: form.year ? parseInt(form.year, 10) : null,
      price: parseFloat(form.price) || 0,
      mileage: form.mileage ? parseInt(form.mileage, 10) : null,
      fuel: form.fuel,
      gearbox: form.gearbox,
      description: form.description.trim(),
      phone: form.phone.trim(),
      image_url: form.image_url.trim() || null,
    };
    const { error: err } = await supabase.from('car_listings').insert(payload);
    setSaving(false);
    if (err) {
      setFormError('A aparut o eroare. Incearca din nou.');
      return;
    }
    setForm(emptyForm);
    setShowForm(false);
    fetchListings();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('car_listings').delete().eq('id', id);
    fetchListings();
  };

  const filtered = listings.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.title.toLowerCase().includes(q) ||
      l.brand.toLowerCase().includes(q) ||
      (l.model || '').toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q)
    );
  });

  // ============ PUBLIC VIEW ============
  if (view === 'list') {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-blue-950/95 backdrop-blur border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-white font-extrabold text-lg leading-tight">Masini Hunedoara</h1>
                <p className="text-blue-200 text-xs">Anunturi auto • Judetul Hunedoara</p>
              </div>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative">
          <div className="absolute inset-0">
            <img src={HERO_IMAGE} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/80 to-blue-900/60" />
          </div>
          <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28">
            <span className="inline-flex items-center gap-2 bg-white/10 text-blue-100 text-xs font-medium px-3 py-1.5 rounded-full border border-white/20">
              <MapPin className="w-3.5 h-3.5" /> Hunedoara, Romania
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold text-white leading-tight max-w-2xl">
              Gaseste masina ta <span className="text-blue-400">perfecta</span>
            </h2>
            <p className="mt-4 text-blue-100 text-lg max-w-xl">
              Anunturi verificate de la vanzatori locali. Suna direct, fara intermediari.
            </p>
            <div className="mt-6 flex items-center gap-2 text-blue-200 text-sm">
              <ShieldCheck className="w-4 h-4" />
              {listings.length} anunturi active
            </div>
          </div>
        </section>

        {/* Search */}
        <section className="max-w-6xl mx-auto px-4 -mt-6 relative z-10">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-3 flex items-center gap-2">
            <Search className="w-5 h-5 text-slate-400 ml-2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cauta dupa marca, model sau titlu..."
              className="flex-1 py-3 outline-none text-slate-800 placeholder:text-slate-400"
            />
          </div>
        </section>

        {/* Listings */}
        <main className="max-w-6xl mx-auto px-4 py-10">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-100">
                  <div className="aspect-[16/10] bg-slate-100 animate-pulse" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-slate-100 rounded animate-pulse" />
                    <div className="h-6 w-1/2 bg-slate-100 rounded animate-pulse" />
                    <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-600 font-medium">{error}</p>
              <button onClick={fetchListings} className="mt-4 text-blue-700 font-semibold hover:underline">
                Incearca din nou
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Car className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">
                {search ? 'Niciun anunt gasit pentru cautarea ta.' : 'Inca nu sunt anunturi publicate.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((l) => (
                <ListingCard key={l.id} listing={l} onContact={handleContact} />
              ))}
            </div>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-8 text-center text-sm text-slate-500">
            <span className="font-bold text-slate-700">Masini Hunedoara</span> — Anunturi auto in judetul Hunedoara
          </div>
        </footer>

        {/* Password modal */}
        {pwModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Acces administrator</h3>
                <button onClick={() => setPwModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Parola</label>
              <div className="relative">
                <input
                  type="password"
                  value={pw}
                  autoFocus
                  onChange={(e) => { setPw(e.target.value); setPwError(false); }}
                  onKeyDown={(e) => e.key === 'Enter' && submitPassword()}
                  className={`w-full border rounded-xl px-4 py-3 pr-10 outline-none transition-colors ${pwError ? 'border-red-400' : 'border-slate-200 focus:border-blue-500'}`}
                  placeholder="Introdu parola"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {pwError ? <EyeOff className="w-4 h-4 text-red-400" /> : <Eye className="w-4 h-4" />}
                </span>
              </div>
              {pwError && <p className="mt-2 text-sm text-red-600">Parola gresita. Incearca din nou.</p>}
              <button
                onClick={submitPassword}
                className="mt-4 w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Intra in panou
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============ ADMIN VIEW ============
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 bg-blue-950 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-extrabold text-lg leading-tight">Panou administrator</h1>
              <p className="text-blue-200 text-xs">Masini Hunedoara</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" /> Adauga anunt
            </button>
            <button
              onClick={() => setView('list')}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2.5 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Iesire
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Anunturile tale ({listings.length})</h2>
        {loading ? (
          <p className="text-slate-500">Se incarca...</p>
        ) : listings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
            <Car className="w-14 h-14 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500">Nu ai adaugat niciun anunt inca. Apasa "Adauga anunt" pentru inceput.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map((l) => (
              <div key={l.id} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-24 h-16 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                  {l.image_url ? (
                    <img src={l.image_url} alt={l.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Car className="w-6 h-6 text-slate-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{l.title}</p>
                  <p className="text-sm text-slate-500">
                    {formatPrice(l.price)} • {l.phone} • {new Date(l.created_at).toLocaleDateString('ro-RO')}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(l.id)}
                  className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
                  title="Sterge anunt"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add listing modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-900 text-lg">Anunt nou</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Titlu anunt *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Dacia Duster 1.5 dCi 4x4"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Marca</label>
                  <input
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="Dacia"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
                  <input
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="Duster"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">An</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2019"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pret (EUR) *</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="12500"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Km</label>
                  <input
                    type="number"
                    value={form.mileage}
                    onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                    placeholder="120000"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Combustibil</label>
                  <select
                    value={form.fuel}
                    onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500 bg-white"
                  >
                    {FUELS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cutie</label>
                  <select
                    value={form.gearbox}
                    onChange={(e) => setForm({ ...form, gearbox: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500 bg-white"
                  >
                    {GEARBOXES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telefon *</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0740123456"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Link foto (URL)</label>
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://exemplu.com/foto.jpg"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descriere</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  placeholder="Descrie masina: stare, dotari, istoric service..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500 resize-none"
                />
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                {saving ? 'Se salveaza...' : 'Publica anuntul'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
