import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { BarChart3, ImagePlus, LogOut, PackagePlus, Pencil, Save, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/data/products';
import { formatSoles } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Product, ProductCategory } from '@/types';

interface OrderItem {
  id: string;
  name: string;
  unit_price: number;
  quantity: number;
}

interface OrderRow {
  id: string;
  items: OrderItem[];
  total_soles: number;
  created_at: string;
}

type Period = 'days' | 'weeks' | 'months' | 'years';

const OWNER_LOGIN_DOMAIN = '@cuenta.artesaniasrosatasilla.com';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EMPTY_PRODUCT: Product = {
  id: '',
  name: '',
  description: '',
  story: '',
  price: 0,
  category: 'Tejidos a Mano',
  image: '/img/tejidito01.jpm.jpg',
  status: 'Hecho a mano',
};

export default function AdminPage() {
  const [sessionUsername, setSessionUsername] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSessionUsername(getUsername(data.session?.user.email));
      setChecking(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSessionUsername(getUsername(nextSession?.user.email));
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setMessage('');

    const username = normalizeUsername(email);
    if (!username) {
      setAuthError('Escribe un nombre de usuario válido.');
      return;
    }
    const loginEmail = username + OWNER_LOGIN_DOMAIN;
    const result = authMode === 'login'
      ? await supabase.auth.signInWithPassword({ email: loginEmail, password })
      : await supabase.auth.signUp({ email: loginEmail, password });

    if (result.error) {
      setAuthError('No pudimos validar esos datos. Revisa el nombre y la contraseña.');
      return;
    }

    if (!result.data.session) {
      setMessage('La cuenta necesita confirmación antes de ingresar.');
      return;
    }

    const { error: claimError } = await supabase.rpc('claim_admin_access');
    if (claimError) {
      await supabase.auth.signOut({ scope: 'local' });
      setAuthError('Esta cuenta no tiene acceso al panel de la dueña.');
      return;
    }

    setSessionUsername(username);
  }

  if (checking) return <AdminShell><p className="text-ink-700">Comprobando acceso...</p></AdminShell>;
  if (!sessionUsername) {
    return (
      <AdminShell>
        <div className="mx-auto max-w-md rounded-3xl border border-linen-200 bg-white p-8 shadow-xl shadow-ink-900/5 sm:p-10">
          <ShieldCheck className="h-8 w-8 text-clay-600" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Área privada</p>
          <h1 className="mt-3 text-4xl">Panel de la dueña</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-700">Ingresa con la cuenta administradora para gestionar tu catálogo y revisar tus ventas.</p>
          <form onSubmit={handleAuth} className="mt-8 space-y-4">
            <AdminInput label="Nombre de usuario" value={email} onChange={setEmail} />
            <AdminInput label="Contraseña" type="password" value={password} onChange={setPassword} minLength={5} />
            {authError && <p className="text-sm text-red-700">{authError}</p>}
            {message && <p className="text-sm text-clay-700">{message}</p>}
            <button className="w-full rounded-full bg-clay-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-clay-600">
              {authMode === 'login' ? 'Ingresar al panel' : 'Crear cuenta de dueña'}
            </button>
          </form>
          <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="mt-5 text-sm font-medium text-ink-700 underline decoration-linen-300 underline-offset-4 hover:text-clay-600">
            {authMode === 'login' ? 'Registrar cuenta administradora' : 'Ya tengo una cuenta'}
          </button>
        </div>
      </AdminShell>
    );
  }

  return <AdminDashboard username={sessionUsername} onSignOut={() => void supabase?.auth.signOut({ scope: 'local' })} />;
}

function AdminDashboard({ username, onSignOut }: { username: string; onSignOut: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [period, setPeriod] = useState<Period>('months');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    if (!supabase) return;
    setLoading(true);
    const [productResult, orderResult] = await Promise.all([
      supabase.from('products').select('id, name, description, story, price, category, image, status, active, has3d_model').order('created_at'),
      supabase.from('orders').select('id, items, total_soles, created_at').order('created_at', { ascending: false }),
    ]);
    if (productResult.error || orderResult.error) setError('No pudimos cargar todos los datos del panel.');
    if (productResult.data) setProducts(productResult.data.map((row) => mapProductRow(row as Record<string, unknown>)));
    if (orderResult.data) setOrders(orderResult.data.map((row) => mapOrderRow(row as Record<string, unknown>)));
    setLoading(false);
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    if (period === 'days') start.setDate(now.getDate() - 6);
    if (period === 'weeks') start.setDate(now.getDate() - 27);
    if (period === 'months') start.setMonth(now.getMonth() - 11);
    if (period === 'years') start.setFullYear(now.getFullYear() - 4);
    return orders.filter((order) => new Date(order.created_at) >= start);
  }, [orders, period]);

  const stats = useMemo(() => ({
    count: filteredOrders.length,
    total: filteredOrders.reduce((sum, order) => sum + Number(order.total_soles), 0),
  }), [filteredOrders]);

  async function saveProduct(product: Product, imageFile: File | null) {
    if (!supabase) return;
    setError('');
    let image = product.image;

    if (imageFile) {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setError('Tu sesión terminó. Ingresa nuevamente al panel.');
        return;
      }
      const extension = imageFile.type === 'image/png' ? 'png' : imageFile.type === 'image/webp' ? 'webp' : 'jpg';
      const path = userData.user.id + '/' + product.id + '-' + crypto.randomUUID() + '.' + extension;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('product-images').upload(path, imageFile, {
        cacheControl: '3600',
        contentType: imageFile.type,
        upsert: false,
      });
      if (uploadError || !uploadData) {
        setError('No pudimos subir la imagen. Usa una imagen JPG, PNG o WebP de hasta 5 MB.');
        return;
      }
      image = supabase.storage.from('product-images').getPublicUrl(uploadData.path).data.publicUrl;
    }

    const payload = {
      id: product.id,
      name: product.name,
      description: product.description,
      story: product.story,
      price: Number(product.price),
      category: product.category,
      image,
      status: product.status,
      active: true,
      has3d_model: Boolean(product.has3DModel),
    };
    const { data, error: saveError } = await supabase.from('products').upsert(payload).select('id, name, description, story, price, category, image, status, active, has3d_model').maybeSingle();
    if (saveError || !data) {
      setError('No pudimos guardar el producto. Revisa los datos e intenta nuevamente.');
      return;
    }
    const savedProduct = mapProductRow(data as Record<string, unknown>);
    setProducts((current) => current.some((item) => item.id === savedProduct.id)
      ? current.map((item) => item.id === savedProduct.id ? savedProduct : item)
      : [...current, savedProduct]);
    setEditing(null);
  }

  async function deleteProduct(product: Product) {
    if (!supabase || !window.confirm('¿Quieres eliminar definitivamente este producto del catálogo?')) return;
    setError('');
    const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id);
    if (deleteError) {
      setError('No pudimos eliminar el producto.');
      return;
    }
    setProducts((current) => current.filter((item) => item.id !== product.id));
    if (editing?.id === product.id) setEditing(null);
  }

  return (
    <AdminShell>
      <div className="flex flex-col gap-5 border-b border-linen-300 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Administración</p>
          <h1 className="mt-3 text-5xl">Tu negocio, en orden</h1>
          <p className="mt-3 text-sm text-ink-700">Sesión activa: {username}</p>
        </div>
        <button onClick={onSignOut} className="inline-flex items-center gap-2 self-start rounded-full border border-linen-300 px-4 py-2 text-sm font-semibold text-ink-700 hover:border-clay-500 hover:text-clay-600 sm:self-auto"><LogOut className="h-4 w-4" /> Salir</button>
      </div>

      {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <p className="mt-10 text-ink-700">Cargando tu panel...</p> : (
        <>
          <section className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-ink-900 p-6 text-white"><BarChart3 className="h-5 w-5 text-clay-100" /><p className="mt-6 text-sm text-linen-300">Ventas en el periodo</p><p className="mt-1 font-display text-4xl">{formatSoles(stats.total)}</p></div>
            <div className="rounded-2xl border border-linen-200 bg-white p-6"><p className="text-sm text-ink-700">Pedidos registrados</p><p className="mt-5 font-display text-4xl text-clay-600">{stats.count}</p></div>
          </section>

          <section className="mt-12 rounded-3xl border border-linen-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-3xl">Ventas</h2><p className="mt-1 text-sm text-ink-700">Consulta tus resultados por días, semanas, meses o años.</p></div><div className="flex flex-wrap gap-2">{(['days', 'weeks', 'months', 'years'] as Period[]).map((value) => <button key={value} onClick={() => setPeriod(value)} className={'rounded-full px-4 py-2 text-xs font-semibold ' + (period === value ? 'bg-ink-900 text-white' : 'border border-linen-300 text-ink-700')}>{value === 'days' ? 'Días' : value === 'weeks' ? 'Semanas' : value === 'months' ? 'Meses' : 'Años'}</button>)}</div></div>
            <div className="mt-8 space-y-3">{orders.length === 0 ? <p className="text-sm text-ink-700">Aún no hay pedidos registrados.</p> : orders.slice(0, 8).map((order) => <div key={order.id} className="flex items-center justify-between border-b border-linen-200 py-3 text-sm"><span>{new Date(order.created_at).toLocaleDateString('es-PE')}</span><span className="font-semibold">{formatSoles(Number(order.total_soles))}</span></div>)}</div>
          </section>

          <SalesCharts orders={filteredOrders} />

          <AdminUsersSection />

          <section className="mt-12 rounded-3xl border border-linen-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-3xl">Productos</h2><p className="mt-1 text-sm text-ink-700">Agrega, edita o elimina piezas de tu catálogo.</p></div><button onClick={() => setEditing({ ...EMPTY_PRODUCT, id: 'producto-' + Date.now() })} className="inline-flex items-center gap-2 rounded-full bg-clay-500 px-5 py-3 text-sm font-semibold text-white hover:bg-clay-600"><PackagePlus className="h-4 w-4" /> Nuevo producto</button></div>
            {editing && <ProductEditor key={editing.id} product={editing} onChange={setEditing} onSave={(product, imageFile) => saveProduct(product, imageFile)} onCancel={() => setEditing(null)} />}
            <div className="mt-8 divide-y divide-linen-200">{products.map((product) => <div key={product.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-4"><img src={product.image} alt="" className="h-16 w-16 rounded-xl bg-linen-100 object-cover" /><div><p className="font-semibold">{product.name}</p><p className="text-sm text-ink-700">{product.category} · {formatSoles(Number(product.price))}</p></div></div><div className="flex gap-2"><button onClick={() => setEditing(product)} className="inline-flex items-center gap-2 rounded-full border border-linen-300 px-4 py-2 text-sm font-semibold hover:border-clay-500"><Pencil className="h-4 w-4" /> Editar</button><button onClick={() => void deleteProduct(product)} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Eliminar</button></div></div>)}</div>
          </section>
        </>
      )}
    </AdminShell>
  );
}


function SalesCharts({ orders }: { orders: OrderRow[] }) {
  const productSales = useMemo(() => {
    const totals = new Map<string, { name: string; total: number }>();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const total = Number(item.unit_price) * Number(item.quantity);
        if (!item.id || !item.name || !Number.isFinite(total) || total <= 0) return;
        const current = totals.get(item.id);
        totals.set(item.id, { name: item.name, total: (current?.total ?? 0) + total });
      });
    });
    const sorted = Array.from(totals.values()).sort((a, b) => b.total - a.total);
    const top = sorted.slice(0, 6);
    const otherTotal = sorted.slice(6).reduce((sum, item) => sum + item.total, 0);
    return otherTotal > 0 ? [...top, { name: 'Otros productos', total: otherTotal }] : top;
  }, [orders]);

  const weekdaySales = useMemo(() => {
    const totals = [0, 0, 0, 0, 0, 0, 0];
    orders.forEach((order) => {
      const day = new Date(order.created_at).getDay();
      const total = Number(order.total_soles);
      if (Number.isFinite(total) && total > 0) totals[day] += total;
    });
    return [
      { label: 'Lun', total: totals[1] },
      { label: 'Mar', total: totals[2] },
      { label: 'Mié', total: totals[3] },
      { label: 'Jue', total: totals[4] },
      { label: 'Vie', total: totals[5] },
      { label: 'Sáb', total: totals[6] },
      { label: 'Dom', total: totals[0] },
    ];
  }, [orders]);

  const productTotal = productSales.reduce((sum, item) => sum + item.total, 0);
  const maxWeekday = Math.max(...weekdaySales.map((day) => day.total), 0);
  const bestDay = weekdaySales.find((day) => day.total === maxWeekday && maxWeekday > 0);
  let cursor = 0;
  const pieGradient = productSales.length > 0
    ? productSales.map((item, index) => {
        const start = cursor;
        cursor += (item.total / productTotal) * 100;
        return CHART_COLORS[index % CHART_COLORS.length] + ' ' + start + '% ' + cursor + '%';
      }).join(', ')
    : '#e8ddd0 0% 100%';

  return (
    <section className="mt-12 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <article className="rounded-3xl border border-linen-200 bg-white p-6 sm:p-8">
        <div><p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">Distribución</p><h2 className="mt-3 text-3xl">Ventas por producto</h2><p className="mt-2 text-sm text-ink-700">Participación de cada producto en el periodo seleccionado.</p></div>
        {productSales.length === 0 ? <p className="mt-10 rounded-2xl bg-linen-50 p-6 text-sm text-ink-700">Todavía no hay ventas para mostrar.</p> : <div className="mt-8 flex flex-col items-center gap-8 sm:flex-row sm:items-center"><div role="img" aria-label="Gráfico circular de ventas por producto" className="relative h-52 w-52 flex-none rounded-full" style={{ background: 'conic-gradient(' + pieGradient + ')' }}><div className="absolute inset-10 flex flex-col items-center justify-center rounded-full bg-white text-center"><span className="text-xs text-ink-700">Total vendido</span><span className="mt-1 font-display text-xl font-semibold text-ink-900">{formatSoles(productTotal)}</span></div></div><ul className="w-full space-y-3">{productSales.map((item, index) => <li key={item.name} className="flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} /><span className="truncate text-ink-700">{item.name}</span></span><span className="font-semibold tabular-nums">{formatSoles(item.total)}</span></li>)}</ul></div>}
      </article>

      <article className="rounded-3xl border border-linen-200 bg-white p-6 sm:p-8">
        <div><p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">Ritmo semanal</p><h2 className="mt-3 text-3xl">Ventas por día</h2><p className="mt-2 text-sm text-ink-700">Compara cuánto se vendió cada día en el periodo seleccionado.</p></div>
        <div className="mt-6 flex min-h-8 items-center rounded-xl bg-clay-50 px-4 py-3 text-sm text-ink-700">{bestDay ? <span>Tu día más fuerte es <strong className="text-ink-900">{bestDay.label}</strong>, con {formatSoles(bestDay.total)}.</span> : <span>Todavía no hay ventas para comparar.</span>}</div>
        <div className="mt-8 flex h-56 items-end gap-2 rounded-2xl bg-linen-50 px-3 pb-3 pt-6 sm:gap-4 sm:px-5">{weekdaySales.map((day) => { const height = day.total > 0 && maxWeekday > 0 ? Math.max((day.total / maxWeekday) * 100, 8) : 0; const isBest = day.total === maxWeekday && maxWeekday > 0; return <div key={day.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end justify-center"><div role="img" aria-label={day.label + ': ' + formatSoles(day.total)} className={'w-full max-w-12 rounded-t-xl transition-all ' + (isBest ? 'bg-clay-500' : 'bg-ink-900')} style={{ height: height + '%' }} /></div><span className={'text-xs font-semibold ' + (isBest ? 'text-clay-600' : 'text-ink-700')}>{day.label}</span></div>; })}</div>
        <div className="mt-4 flex justify-between text-xs text-ink-500"><span>Menos ventas</span><span>Más ventas</span></div>
      </article>
    </section>
  );
}

const CHART_COLORS = ['#b8634c', '#244238', '#d4a373', '#6f8d7a', '#8e5a4c', '#c48b4b', '#6b665c'];

interface AdminUserRow {
  user_id: string;
  username: string;
  created_at: string;
}

function AdminUsersSection() {
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadAdmins() {
    if (!supabase) return;
    setLoading(true);
    const { data, error: listError } = await supabase.rpc('list_admin_users');
    if (listError) {
      setError('No pudimos cargar la lista de administradoras.');
    } else {
      const rows = Array.isArray(data) ? (data as unknown[]) : [];
      setAdmins(rows.map((row) => {
        const value = row as Record<string, unknown>;
        return {
          user_id: String(value.user_id),
          username: String(value.username),
          created_at: String(value.created_at),
        };
      }));
      setError('');
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadAdmins();
  }, []);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setError('');
    setMessage('');
    const { data, error: addError } = await supabase.rpc('add_admin_user', { target_username: newUsername });
    if (addError) {
      setError(addError.message === 'Invalid username'
        ? 'El nombre debe tener entre 3 y 40 caracteres (letras, números, punto, guion o guion bajo).'
        : addError.message);
      return;
    }
    setNewUsername('');
    setMessage('Acceso concedido a ' + String(data) + '.');
    await loadAdmins();
  }

  async function handleRemove(admin: AdminUserRow) {
    if (!supabase || !window.confirm('¿Quieres quitar el acceso al panel de ' + admin.username + '?')) return;
    setError('');
    setMessage('');
    const { error: removeError } = await supabase.rpc('remove_admin_user', { target_user_id: admin.user_id });
    if (removeError) {
      setError(removeError.message);
      return;
    }
    setMessage('Acceso retirado a ' + admin.username + '.');
    await loadAdmins();
  }

  return (
    <section className="mt-12 rounded-3xl border border-linen-200 bg-white p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <Users className="mt-1 h-6 w-6 flex-none text-clay-600" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">Accesos</p>
          <h2 className="mt-3 text-3xl">Administradoras</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">Personas autorizadas a entrar al panel. Cada una debe crear primero su cuenta con "Registrar cuenta administradora" y luego la agregas aquí con su nombre de usuario.</p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          value={newUsername}
          onChange={(event) => setNewUsername(event.target.value)}
          placeholder="Nombre de usuario (ej. rosa)"
          required
          className="w-full rounded-xl border border-linen-300 bg-white px-4 py-3 text-sm outline-none focus:border-clay-500 sm:max-w-xs"
        />
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-clay-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-clay-600">
          <UserPlus className="h-4 w-4" /> Conceder acceso
        </button>
      </form>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-xl bg-clay-50 p-4 text-sm text-clay-700">{message}</p>}

      {loading ? (
        <p className="mt-8 text-sm text-ink-700">Cargando administradoras...</p>
      ) : (
        <div className="mt-8 divide-y divide-linen-200">
          {admins.map((admin) => (
            <div key={admin.user_id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{admin.username}</p>
                <p className="text-sm text-ink-700">Con acceso desde {new Date(admin.created_at).toLocaleDateString('es-PE')}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleRemove(admin)}
                className="inline-flex items-center gap-2 self-start rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 sm:self-auto"
              >
                <Trash2 className="h-4 w-4" /> Quitar acceso
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ProductEditor({ product, onChange, onSave, onCancel }: { product: Product; onChange: (product: Product) => void; onSave: (product: Product, imageFile: File | null) => Promise<void>; onCancel: () => void }) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(product.image);
  const [imageError, setImageError] = useState('');
  const update = <K extends keyof Product>(key: K, value: Product[K]) => onChange({ ...product, [key]: value });

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setImageError('Selecciona una imagen JPG, PNG o WebP.');
      event.currentTarget.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('La imagen debe pesar como máximo 5 MB.');
      event.currentTarget.value = '';
      return;
    }
    setImageError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSave() {
    if (product.id.startsWith('producto-') && !imageFile) {
      setImageError('Selecciona una imagen para el nuevo producto.');
      return;
    }
    void onSave(product, imageFile);
  }

  return <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
    <section className="rounded-2xl bg-linen-50 p-5 sm:p-6">
      <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">Información</p><h3 className="mt-2 text-2xl">Datos del producto</h3><p className="mt-1 text-sm text-ink-700">Completa los datos que verán tus clientes.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminInput label="Nombre" value={product.name} onChange={(value) => update('name', value)} />
        <AdminInput label="Precio en soles" type="number" value={String(product.price)} onChange={(value) => update('price', Number(value))} />
        <AdminInput label="Estado" value={product.status} onChange={(value) => update('status', value)} />
        <label className="text-sm font-medium text-ink-900">Colección<select value={product.category} onChange={(event) => update('category', event.target.value as ProductCategory)} className="mt-2 w-full rounded-xl border border-linen-300 bg-white px-4 py-3 font-normal">{PRODUCT_CATEGORIES.filter((category) => category !== 'Todas').map((category) => <option key={category}>{category}</option>)}</select></label>
        <AdminInput label="Descripción" value={product.description} onChange={(value) => update('description', value)} />
        <label className="text-sm font-medium text-ink-900 sm:col-span-2">Historia<textarea value={product.story} onChange={(event) => update('story', event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-linen-300 bg-white px-4 py-3 font-normal" required /></label>
      </div>
    </section>

    <section className="rounded-2xl border border-linen-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3"><ImagePlus className="mt-1 h-5 w-5 flex-none text-clay-600" /><div><p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">Presentación</p><h3 className="mt-2 text-2xl">Imagen del producto</h3><p className="mt-1 text-sm leading-relaxed text-ink-700">Sube una imagen JPG, PNG o WebP de hasta 5 MB.</p></div></div>
      <div className="mt-5 overflow-hidden rounded-2xl bg-linen-100"><img src={imagePreview} alt="Vista previa del producto" className="aspect-square w-full object-cover" /></div>
      <label className="mt-5 block cursor-pointer rounded-xl border border-dashed border-clay-300 bg-clay-50 px-4 py-4 text-center text-sm font-semibold text-clay-700 transition hover:border-clay-500"><span>Elegir imagen</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="sr-only" /></label>
      {imageError && <p className="mt-3 text-sm text-red-700">{imageError}</p>}
    </section>

    <div className="flex gap-3 lg:col-span-2"><button type="button" onClick={handleSave} className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white"><Save className="h-4 w-4" /> Guardar producto</button><button type="button" onClick={onCancel} className="rounded-full border border-linen-300 px-5 py-3 text-sm font-semibold">Cancelar</button></div>
  </div>;
}

function AdminInput({ label, type = 'text', value, onChange, minLength }: { label: string; type?: string; value: string; onChange: (value: string) => void; minLength?: number }) {
  return <label className="text-sm font-medium text-ink-900">{label}<input type={type} value={value} minLength={minLength} onChange={(event) => onChange(event.target.value)} required className="mt-2 w-full rounded-xl border border-linen-300 bg-white px-4 py-3 font-normal outline-none focus:border-clay-500" /></label>;
}

function mapOrderRow(row: Record<string, unknown>): OrderRow {
  const rawItems = Array.isArray(row.items) ? row.items : [];
  const items = rawItems.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const value = item as Record<string, unknown>;
    const id = typeof value.id === 'string' ? value.id : '';
    const name = typeof value.name === 'string' ? value.name : '';
    const unitPrice = Number(value.unit_price);
    const quantity = Number(value.quantity);
    if (!id || !name || !Number.isFinite(unitPrice) || !Number.isFinite(quantity) || quantity <= 0) return [];
    return [{ id, name, unit_price: unitPrice, quantity }];
  });
  return {
    id: String(row.id),
    items,
    total_soles: Number(row.total_soles),
    created_at: String(row.created_at),
  };
}

function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description),
    story: String(row.story),
    price: Number(row.price),
    category: row.category as ProductCategory,
    image: String(row.image),
    status: String(row.status),
    has3DModel: Boolean(row.has3d_model),
  };
}

function normalizeUsername(value: string) {
  const username = value.trim().toLowerCase().replace(/\s+/g, '');
  return /^[a-z0-9._-]{3,40}$/.test(username) ? username : '';
}

function getUsername(email: string | undefined) {
  if (!email) return null;
  return email.endsWith(OWNER_LOGIN_DOMAIN) ? email.slice(0, -OWNER_LOGIN_DOMAIN.length) : email;
}

function AdminShell({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-linen-50 px-6 pb-24 pt-32 md:px-10"><div className="mx-auto max-w-7xl">{children}</div></main>;
}
