import { useMemo, useState } from "react";
import { Coffee, ShoppingBag, ArrowRight, Plus, Minus, Search, Clock3, Leaf, Sparkles, ChefHat, LayoutDashboard, ReceiptText, QrCode, Package, TrendingUp, Bell, CheckCircle2, CircleDot, Utensils, X, Menu, ChevronRight, ChartNoAxesCombined } from "lucide-react";

const CATEGORIES = ["Semua", "Signature", "Kopi", "Non-Kopi"];
const PRODUCTS = [
  { id: "btr", name: "Butterscotch", category: "Signature", price: 15000, desc: "Espresso lembut dengan sentuhan butterscotch", tag: "Favorit", tone: "latte", art: "☕" },
  { id: "hbr", name: "Honey Berry", category: "Signature", price: 23000, desc: "Perpaduan manis madu dan berry yang segar", tag: "Best seller", tone: "berry", art: "🍓" },
  { id: "amr", name: "Americano", category: "Kopi", price: 13000, desc: "Espresso dan air, sederhana dan bold", tone: "coffee", art: "🧊" },
  { id: "lya", name: "Lychee Americano", category: "Kopi", price: 20000, desc: "Americano dengan aroma leci yang segar", tone: "berry", art: "🍒" },
  { id: "kar", name: "Karamel", category: "Kopi", price: 15000, desc: "Kopi susu dengan karamel creamy", tone: "latte", art: "🥤" },
  { id: "haz", name: "Hazelnut", category: "Kopi", price: 15000, desc: "Kopi susu dengan aroma hazelnut", tone: "latte", art: "🌰" },
  { id: "van", name: "Vanilla", category: "Kopi", price: 15000, desc: "Kopi susu vanilla yang smooth", tone: "cream", art: "🥛" },
  { id: "aren", name: "Gula Aren", category: "Kopi", price: 15000, desc: "Kopi susu dengan gula aren khas", tone: "coffee", art: "🧋" },
  { id: "pan", name: "Pandan", category: "Kopi", price: 15000, desc: "Kopi susu dengan aroma pandan", tone: "matcha", art: "🍃" },
  { id: "pis", name: "Pistachio", category: "Kopi", price: 15000, desc: "Kopi creamy dengan pistachio", tone: "matcha", art: "🥜" },
  { id: "blue", name: "Blue Ocean", category: "Non-Kopi", price: 15000, desc: "Minuman soda biru yang menyegarkan", tone: "blue", art: "🫐" },
  { id: "lychee", name: "Lychee Squash", category: "Non-Kopi", price: 15000, desc: "Soda leci dengan sensasi sparkling", tone: "berry", art: "🍹" },
  { id: "mat", name: "Matcha", category: "Non-Kopi", price: 15000, desc: "Matcha creamy dengan rasa earthy", tone: "matcha", art: "🍵" },
  { id: "red", name: "Red Velvet", category: "Non-Kopi", price: 15000, desc: "Minuman red velvet yang lembut", tone: "berry", art: "🍰" },
  { id: "taro", name: "Taro", category: "Non-Kopi", price: 15000, desc: "Taro milk dengan rasa manis lembut", tone: "cream", art: "🥤" },
  { id: "melon", name: "Melon Squash", category: "Non-Kopi", price: 15000, desc: "Squash melon segar dan ringan", tone: "matcha", art: "🍈" },
  { id: "choc", name: "Coklat", category: "Non-Kopi", price: 15000, desc: "Coklat creamy untuk segala suasana", tone: "coffee", art: "🍫" }
];
const money = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const tableParam = new URLSearchParams(window.location.search).get("table");

function Brand({ small = false }) {
  return <div className={`brand ${small ? "brand-small" : ""}`}><span className="brand-mark"><Coffee size={small ? 18 : 21}/></span><span>TETA<span className="brand-light">COFFEE</span></span></div>;
}
function Header({ cartCount, onCart, onPortal }) {
  return <header className="topbar"><Brand/><div className="top-actions"><button className="icon-btn portal-btn" onClick={onPortal}><LayoutDashboard size={17}/><span>Dashboard</span></button><button className="cart-btn" onClick={onCart}><ShoppingBag size={17}/><span>Keranjang</span>{cartCount > 0 && <b>{cartCount}</b>}</button></div></header>;
}
function ProductCard({ product, add }) {
  return <article className="product-card">
    <div className={`product-art ${product.tone}`}><span className="art-orbit"/><span className="drink-emoji">{product.art}</span>{product.tag && <span className="product-tag">{product.tag}</span>}</div>
    <div className="product-info"><div><p className="eyebrow">{product.category}</p><h3>{product.name}</h3><p className="product-desc">{product.desc}</p></div><div className="product-bottom"><strong>{money(product.price)}</strong><button className="add-btn" onClick={() => add(product)} aria-label={`Tambah ${product.name}`}><Plus size={18}/></button></div></div>
  </article>;
}
function CartDrawer({ cart, setCart, close, checkout }) {
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const count = cart.reduce((a, x) => a + x.qty, 0);
  const total = cart.reduce((a, x) => a + x.price * x.qty, 0);
  const change = (id, d) => setCart(old => old.map(x => x.id === id ? { ...x, qty: x.qty + d } : x).filter(x => x.qty > 0));
  return <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}><aside className="drawer">
    <div className="drawer-head"><div><p className="eyebrow">PESANAN KAMU</p><h2>Keranjang <span>({count})</span></h2></div><button className="icon-btn" onClick={close}><X/></button></div>
    {cart.length === 0 ? <div className="empty-state"><ShoppingBag size={35}/><h3>Belum ada pesanan</h3><p>Yuk pilih minuman favoritmu.</p></div> : <>
      <div className="cart-items">{cart.map(x => <div className="cart-row" key={x.id}><div className={`mini-art ${x.tone}`}>{x.art}</div><div className="cart-detail"><b>{x.name}</b><span>{money(x.price)}</span><div className="qty-control"><button onClick={() => change(x.id, -1)}><Minus size={13}/></button><span>{x.qty}</span><button onClick={() => change(x.id, 1)}><Plus size={13}/></button></div></div><strong>{money(x.price * x.qty)}</strong></div>)}</div>
      <label className="field-label">Catatan untuk barista <span>(opsional)</span></label><textarea className="note-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Contoh: less sugar, no ice..." rows="3"/>
      <div className="bill"><div><span>Subtotal</span><b>{money(total)}</b></div><div><span>Pembayaran</span><b>Tunai di meja</b></div></div>
      <button className="primary-btn full-btn" onClick={() => { checkout(note); setSent(true); }} disabled={sent}>{sent ? "Pesanan dikirim ✓" : <>Buat pesanan <ArrowRight size={17}/></>}</button>
      <p className="tiny-note">Pembayaran dilakukan setelah pesanan diantar ke mejamu.</p>
    </>}
  </aside></div>;
}
function Welcome({ onStart }) {
  return <section className="welcome">
    <div className="welcome-copy"><span className="welcome-kicker"><Sparkles size={14}/> YOUR DAILY COFFEE MOMENT</span><h1>Good coffee.<br/><em>Good mood.</em></h1><p>Temukan rasa favoritmu, nikmati setiap tegukan, dan biarkan harimu terasa lebih hangat.</p><button className="primary-btn" onClick={onStart}>Lihat menu <ArrowRight size={17}/></button><div className="welcome-meta"><span><Leaf size={15}/> Freshly made</span><span><Clock3 size={15}/> Made with care</span></div></div>
    <div className="hero-visual"><div className="hero-sun"/><div className="hero-sticker">SIP<br/>SLOWLY</div><div className="hero-cup"><div className="cup-lid"/><div className="cup-body"><span>TETA</span><small>COFFEE</small></div><div className="cup-shadow"/></div><div className="hero-bean bean-one"/><div className="hero-bean bean-two"/></div>
  </section>;
}
function Dashboard({ mode, setMode }) {
  const isOwner = mode === "owner";
  const stats = isOwner ? [["Penjualan hari ini","Rp 0","TrendingUp"],["Pesanan masuk","0","ReceiptText"],["Menu tersedia","17","Coffee"],["Meja aktif","0","QrCode"]] : [["Pesanan baru","0","Bell"],["Sedang dibuat","0","ChefHat"],["Siap diantar","0","CheckCircle2"],["Selesai hari ini","0","Utensils"]];
  const [tab, setTab] = useState(isOwner ? "Ringkasan" : "Pesanan");
  const ownerTabs = [["Ringkasan",LayoutDashboard],["Produk",Coffee],["Pesanan",ReceiptText],["Meja & QR",QrCode],["Laporan",ChartNoAxesCombined]];
  const baristaTabs = [["Pesanan",ReceiptText],["Riwayat",Clock3]];
  const tabs = isOwner ? ownerTabs : baristaTabs;
  return <main className="dashboard">
    <div className="dash-head"><div><p className="eyebrow">TETA MANAGEMENT</p><h1>{isOwner ? "Owner dashboard" : "Barista station"}</h1><p>{isOwner ? "Pantau kedai dan kelola operasionalmu." : "Kelola pesanan yang masuk secara real-time."}</p></div><button className="outline-btn" onClick={() => setMode("customer")}>Kembali ke menu</button></div>
    <div className="dash-tabs">{tabs.map(([name, Icon]) => <button key={name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}><Icon size={16}/>{name}</button>)}</div>
    {tab === (isOwner ? "Ringkasan" : "Pesanan") ? <>
      <div className="stat-grid">{stats.map(([label, value, icon]) => <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small><span className="stat-dot"/> Data akan tampil setelah database terhubung</small></div>)}</div>
      <div className="dash-panel"><div className="panel-head"><div><h3>{isOwner ? "Aktivitas penjualan" : "Antrean pesanan"}</h3><p>{isOwner ? "Ringkasan transaksi kedai" : "Pesanan pelanggan berdasarkan waktu masuk"}</p></div><span className="live-pill"><i/> LIVE</span></div><div className="dash-empty"><div className="empty-icon">{isOwner ? <TrendingUp/> : <ChefHat/>}</div><b>Belum ada data</b><span>{isOwner ? "Grafik dan laporan akan muncul saat transaksi pertama tercatat." : "Pesanan baru akan muncul di sini."}</span></div></div>
    </> : <div className="dash-panel"><div className="panel-head"><div><h3>{tab}</h3><p>Kelola {tab.toLowerCase()} TETA COFFEE.</p></div></div><div className="dash-empty"><div className="empty-icon"><Package/></div><b>Modul {tab} disiapkan</b><span>Fitur ini akan dihubungkan ke database pada tahap integrasi.</span></div></div>}
  </main>;
}
export default function App() {
  const [page, setPage] = useState("welcome");
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mode, setMode] = useState("customer");
  const [order, setOrder] = useState(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const visible = useMemo(() => PRODUCTS.filter(p => (category === "Semua" || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase())), [category, search]);
  const count = cart.reduce((a, x) => a + x.qty, 0);
  const add = product => setCart(old => old.some(x => x.id === product.id) ? old.map(x => x.id === product.id ? { ...x, qty: x.qty + 1 } : x) : [...old, { ...product, qty: 1 }]);
  const checkout = note => { const code = `TT-${String(Date.now()).slice(-6)}`; setOrder({ code, note, items: cart, total: cart.reduce((a,x) => a + x.price*x.qty, 0) }); setCart([]); setCartOpen(false); setPage("tracking"); };
  if (mode !== "customer") return <><Header cartCount={0} onCart={() => {}} onPortal={() => setMode("customer")}/><Dashboard mode={mode} setMode={setMode}/></>;
  return <div className="app-shell">
    <Header cartCount={count} onCart={() => setCartOpen(true)} onPortal={() => setPortalOpen(true)}/>
    <main>
      {page === "welcome" && <Welcome onStart={() => setPage("menu")}/>}
      {page === "menu" && <section className="menu-section">
        <div className="section-heading"><div><p className="eyebrow">MADE FRESH FOR YOU</p><h1>Menu <em>favorit.</em></h1><p>Pilih minuman, kami siapkan dengan sepenuh hati.</p></div><div className="table-chip"><Utensils size={15}/>{tableParam ? `Meja ${tableParam}` : "Pilih dari meja"}</div></div>
        <div className="menu-tools"><div className="category-tabs">{CATEGORIES.map(c => <button key={c} className={category === c ? "selected" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input placeholder="Cari menu..." value={search} onChange={e => setSearch(e.target.value)}/></label></div>
        <div className="popular-banner"><div><span className="popular-icon"><Sparkles size={17}/></span><div><b>Yang paling disukai</b><span>Menu favorit pelanggan TETA</span></div></div><strong>Honey Berry <span>↗</span></strong></div>
        <div className="product-grid">{visible.map(p => <ProductCard key={p.id} product={p} add={add}/>)}</div>
        <div className="menu-foot"><span>Freshly brewed, just for you.</span><Brand small/></div>
      </section>}
      {page === "tracking" && <section className="tracking-page"><div className="success-mark"><CheckCircle2 size={34}/></div><p className="eyebrow">ORDER RECEIVED</p><h1>Pesananmu <em>terkirim!</em></h1><p>Barista akan segera menyiapkan pesananmu.</p><div className="tracking-card"><span>Nomor pesanan</span><strong>{order?.code}</strong><div className="track-step active"><i/><div><b>Menunggu konfirmasi</b><span>Pesanan diterima oleh sistem</span></div></div><div className="track-step"><i/><div><b>Sedang dibuat</b><span>Barista menyiapkan pesanan</span></div></div><div className="track-step"><i/><div><b>Siap diantar</b><span>Pesanan menuju mejamu</span></div></div><div className="track-total"><span>Total · Tunai di meja</span><b>{money(order?.total || 0)}</b></div></div><button className="primary-btn" onClick={() => setPage("menu")}>Pesan lagi <ArrowRight size={17}/></button></section>}
    </main>
    {cartOpen && <CartDrawer cart={cart} setCart={setCart} close={() => setCartOpen(false)} checkout={checkout}/>}
    {portalOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setPortalOpen(false)}><div className="portal-modal"><button className="icon-btn modal-close" onClick={() => setPortalOpen(false)}><X/></button><p className="eyebrow">STAFF ACCESS</p><h2>Masuk ke dashboard</h2><p className="modal-copy">Pilih area kerja untuk melanjutkan.</p><button className="portal-option" onClick={() => { setMode("owner"); setPortalOpen(false); }}><span><LayoutDashboard/></span><div><b>Owner dashboard</b><small>Kelola kedai, menu, meja, dan laporan.</small></div><ChevronRight/></button><button className="portal-option" onClick={() => { setMode("barista"); setPortalOpen(false); }}><span><ChefHat/></span><div><b>Barista station</b><small>Terima dan proses pesanan pelanggan.</small></div><ChevronRight/></button><p className="tiny-note">Akses login dan pembatasan role akan diaktifkan pada tahap autentikasi.</p></div></div>}
    <footer className="site-footer"><Brand small/><span>Made with care · TETA COFFEE</span></footer>
  </div>;
}