import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'maison-cafe-data-v1'
const initialProducts = [
  { id: 'espresso', name: 'Espresso', category: 'Cafés', price: 1800, stock: 35, icon: 'espresso' },
  { id: 'cappuccino', name: 'Cappuccino', category: 'Cafés', price: 2800, stock: 24, icon: 'cappuccino' },
  { id: 'latte', name: 'Café latte', category: 'Cafés', price: 3200, stock: 18, icon: 'latte' },
  { id: 'croissant', name: 'Croissant', category: 'Pâtisseries', price: 2200, stock: 8, icon: 'croissant' },
  { id: 'cookie', name: 'Cookie chocolat', category: 'Pâtisseries', price: 2000, stock: 12, icon: 'cookie' },
  { id: 'matcha', name: 'Matcha latte', category: 'Thés', price: 3500, stock: 6, icon: 'matcha' },
]
const emptyData = () => ({ products: initialProducts, orders: [] })
const money = (cents) => `${(cents / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DH`
const dateTime = (date) => new Date(date).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const uid = () => crypto.randomUUID()

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return { data: emptyData(), error: '', writable: true }
    const data = JSON.parse(saved)
    if (!Array.isArray(data.products) || !Array.isArray(data.orders)) throw new Error('Données invalides')
    return { data, error: '', writable: true }
  } catch {
    return { data: emptyData(), error: 'Impossible de lire les données locales. Vérifiez le stockage de votre navigateur avant de continuer.', writable: false }
  }
}

const paths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  products: <><path d="M4 7h16l-1 13H5L4 7Z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></>,
  orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  cup: <><path d="M4 8h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5V8ZM17 9h1a3 3 0 0 1 0 6h-1M7 3v2M12 3v2" /></>,
  box: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7ZM3 7l9 4 9-4M12 11v10" /></>,
  trend: <><path d="m3 16 6-6 4 4 7-7M15 7h5v5" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  minus: <><path d="M5 12h14" /></>,
}

function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function ProductArt({ type, small = false }) {
  return <div className={`product-art art-${type} ${small ? 'art-small' : ''}`} aria-hidden="true">
    {type === 'croissant' ? '🥐' : type === 'cookie' ? '🍪' : <span className="coffee-cup"><span /></span>}
  </div>
}

function App() {
  const [stored, setStored] = useState(readData)
  const [now, setNow] = useState(() => new Date())
  const [page, setPage] = useState('dashboard')
  const [cart, setCart] = useState({})
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ name: '', category: 'Cafés', price: '', stock: '' })
  const [editing, setEditing] = useState(null)
  const { products, orders } = stored.data
  const todaysOrders = orders.filter((order) => new Date(order.createdAt).toDateString() === now.toDateString())
  const revenue = todaysOrders.reduce((total, order) => total + order.total, 0)
  const lowStock = products.filter((product) => product.stock <= 8)
  const cartItems = products.filter((product) => cart[product.id] > 0)
  const cartTotal = cartItems.reduce((total, product) => total + product.price * cart[product.id], 0)
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [])

  function save(data, message) {
    if (!stored.writable) return false
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      setStored({ data, error: '', writable: true })
      setNotice(message)
      return true
    } catch {
      setNotice('Enregistrement impossible. Vérifiez l’espace disponible et les paramètres de votre navigateur.')
      return false
    }
  }

  function changePage(nextPage) {
    setPage(nextPage)
    setNotice('')
  }

  function changeQuantity(product, change) {
    const next = (cart[product.id] || 0) + change
    if (next > product.stock) {
      setNotice('La quantité demandée dépasse le stock disponible.')
      return
    }
    setNotice('')
    setCart((current) => ({ ...current, [product.id]: Math.max(0, next) }))
  }

  function submitOrder() {
    if (!cartItems.length) {
      setNotice('Ajoutez au moins un produit à la commande.')
      return
    }
    if (cartItems.some((product) => cart[product.id] > product.stock)) {
      setNotice('Le stock a changé. Vérifiez les quantités de votre commande.')
      return
    }
    const order = {
      id: uid(), createdAt: new Date().toISOString(), total: cartTotal,
      items: cartItems.map((product) => ({ name: product.name, quantity: cart[product.id], price: product.price })),
    }
    const updatedProducts = products.map((product) => ({ ...product, stock: product.stock - (cart[product.id] || 0) }))
    if (save({ products: updatedProducts, orders: [order, ...orders] }, 'Commande enregistrée avec succès.')) setCart({})
  }

  function submitProduct(event) {
    event.preventDefault()
    const price = Number(form.price)
    const stock = Number(form.stock)
    if (!form.name.trim() || !Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(stock) || stock < 0 || form.stock === '' || !Number.isSafeInteger(Math.round(price * 100))) {
      setNotice('Renseignez un nom, un prix positif et un stock entier positif ou nul.')
      return
    }
    const product = { id: editing || uid(), name: form.name.trim(), category: form.category, price: Math.round(price * 100), stock, icon: editing ? products.find((item) => item.id === editing).icon : 'latte' }
    const updatedProducts = editing ? products.map((item) => item.id === editing ? product : item) : [...products, product]
    if (save({ products: updatedProducts, orders }, editing ? 'Produit mis à jour.' : 'Produit ajouté au catalogue.')) {
      setForm({ name: '', category: 'Cafés', price: '', stock: '' })
      setEditing(null)
    }
  }

  function editProduct(product) {
    setEditing(product.id)
    setForm({ name: product.name, category: product.category, price: String(product.price / 100), stock: String(product.stock) })
    setNotice('')
    document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const pageTitles = {
    dashboard: ['Vue d’ensemble', 'Un petit aperçu de votre activité aujourd’hui.'],
    products: ['Vos produits', 'Gérez votre carte et gardez un œil sur vos stocks.'],
    orders: ['Les commandes', 'Préparez une nouvelle commande en quelques clics.'],
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Icon name="cup" size={23} /></div><div><strong>maison café</strong><span>ESPACE DE GESTION</span></div></div>
      <div className="nav-label">MENU PRINCIPAL</div>
      <nav className="navigation" aria-label="Navigation principale">
        {[['dashboard', 'Vue d’ensemble'], ['products', 'Produits & stock'], ['orders', 'Commandes']].map(([key, label]) =>
          <button key={key} className={`nav-item ${page === key ? 'active' : ''}`} onClick={() => changePage(key)}><Icon name={key} size={19} />{label}{page === key && <span className="nav-dot" />}</button>
        )}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-illustration"><Icon name="cup" size={28} /></div>
        <strong>Fait avec amour,<br />servi avec le sourire.</strong>
        <p>Un café à la fois, chaque jour.</p>
        <div className="sidebar-footer"><span className="avatar">MC</span><span><b>Maison Café</b><small>Votre espace</small></span><span className="online-dot" /></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumb">ESPACE DE GESTION <span>/</span> <b>{pageTitles[page][0].toUpperCase()}</b></div><div className="topbar-right"><span className="date-label">{now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span><span className="top-avatar">MC</span></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow"><span /> VOTRE COFFEE SHOP AU QUOTIDIEN</div><h1>{pageTitles[page][0]}<span className="heading-dot">.</span></h1><p>{pageTitles[page][1]}</p></div><button className="button primary" onClick={() => changePage('orders')}><Icon name="plus" size={18} /> Nouvelle commande</button></div>
        {(stored.error || notice) && <div className={`notice ${stored.error || notice.includes('impossible') || notice.includes('stock') || notice.includes('Renseignez') || notice.includes('Ajoutez') ? 'notice-error' : ''}`} role="status">{stored.error || notice}</div>}

        {page === 'dashboard' && <>
          <section className="hero"><div className="hero-copy"><span className="hero-tag"><span /> HEUREUX DE VOUS REVOIR</span><h2>De belles choses se<br />préparent ici<span>.</span></h2><p>Un bon café, une belle journée. Retrouvez tout ce qui compte pour votre établissement en un coup d’œil.</p><button className="hero-button" onClick={() => changePage('orders')}>Créer une commande <Icon name="arrow" size={17} /></button></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-bean bean-one">✦</div><div className="hero-bean bean-two">✳</div><div className="hero-coffee"><div className="coffee-top"><div className="coffee-foam">♥</div></div><div className="hero-handle" /></div><span className="hero-caption">GOOD COFFEE, GOOD MOOD</span></div></section>
          <div className="section-heading"><div><span className="section-kicker">EN UN COUP D’ŒIL</span><h2>Votre journée</h2></div><span className="subtle">Mis à jour en temps réel <span className="live-dot" /></span></div>
          <section className="stats-grid" aria-label="Statistiques du jour">
            {[['trend', 'Chiffre du jour', money(revenue), 'Ventes enregistrées aujourd’hui', 'sage'], ['orders', 'Commandes', todaysOrders.length, 'Commandes aujourd’hui', 'peach'], ['products', 'Produits à la carte', products.length, 'Dans votre catalogue', 'cream'], ['box', 'Stock à surveiller', lowStock.length, 'Produits à 8 unités ou moins', 'rose']].map(([icon, label, value, detail, color]) => <div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon name={icon} /></div><span className="stat-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>)}
          </section>
          <div className="dashboard-grid">
            <section className="panel recent-panel"><div className="panel-heading"><div><span className="section-kicker">DERNIÈRE ACTIVITÉ</span><h2>Commandes récentes</h2></div><button className="text-button" onClick={() => changePage('orders')}>Tout voir <Icon name="arrow" size={15} /></button></div><OrderList orders={orders.slice(0, 4)} /></section>
            <section className="panel stock-panel"><div className="panel-heading"><div><span className="section-kicker">À GARDER À L’ŒIL</span><h2>Stock bientôt épuisé</h2></div><div className="mini-icon"><Icon name="box" size={18} /></div></div>{lowStock.length ? lowStock.slice(0, 4).map((product) => <div className="stock-row" key={product.id}><ProductArt type={product.icon} small /><div className="row-main"><strong>{product.name}</strong><small>{product.category}</small></div><span className="stock-badge">{product.stock} restants</span></div>) : <div className="empty-state">Tout va bien, aucun stock bas.</div>}<button className="outline-button" onClick={() => changePage('products')}>Voir tous les produits <Icon name="arrow" size={16} /></button></section>
          </div>
        </>}

        {page === 'products' && <div className="management-grid"><section className="panel"><div className="panel-heading"><div><span className="section-kicker">VOTRE CARTE</span><h2>Catalogue des produits</h2></div><span className="count-pill">{products.length} produits</span></div><div className="product-list">{products.map((product) => <div className="product-row" key={product.id}><ProductArt type={product.icon} small /><div className="row-main"><strong>{product.name}</strong><small>{product.category} · {money(product.price)}</small></div><span className={`stock-badge ${product.stock > 8 ? 'stock-good' : ''}`}>{product.stock} en stock</span><button className="edit-button" onClick={() => editProduct(product)}>Modifier</button></div>)}</div></section><section className="panel form-panel" id="product-form"><span className="section-kicker">VOTRE CATALOGUE</span><h2>{editing ? 'Modifier le produit' : 'Ajouter un produit'}</h2><p>Les petites choses qui font toute la différence.</p><form onSubmit={submitProduct}><label>Nom du produit<input required maxLength={60} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ex. : Chocolat chaud" /></label><label>Catégorie<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Cafés</option><option>Thés</option><option>Pâtisseries</option><option>Autres</option></select></label><div className="form-grid"><label>Prix (DH)<input required type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="0,00" /></label><label>Stock<input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="0" /></label></div><button className="button primary full-width" type="submit" disabled={!stored.writable}><Icon name={editing ? 'check' : 'plus'} size={18} />{editing ? 'Enregistrer' : 'Ajouter le produit'}</button>{editing && <button className="cancel-button" type="button" onClick={() => { setEditing(null); setForm({ name: '', category: 'Cafés', price: '', stock: '' }) }}>Annuler la modification</button>}</form></section></div>}

        {page === 'orders' && <><div className="management-grid order-grid"><section className="panel"><div className="panel-heading"><div><span className="section-kicker">FAITES VOTRE CHOIX</span><h2>À la carte</h2></div><span className="count-pill">{products.length} produits</span></div><div className="menu-grid">{products.map((product) => <div className="menu-card" key={product.id}><ProductArt type={product.icon} /><div className="menu-card-content"><span>{product.category}</span><strong>{product.name}</strong><div><b>{money(product.price)}</b><button aria-label={`Ajouter ${product.name}`} disabled={product.stock === 0 || (cart[product.id] || 0) >= product.stock} onClick={() => changeQuantity(product, 1)}><Icon name="plus" size={17} /></button></div><small>{product.stock === 0 ? 'Épuisé' : `${product.stock} disponibles`}</small></div></div>)}</div></section><section className="panel cart-panel"><div className="panel-heading"><div><span className="section-kicker">SUR LE COMPTOIR</span><h2>Commande en cours</h2></div><span className="count-pill">{cartCount}</span></div>{cartItems.length ? <div className="cart-items">{cartItems.map((product) => <div className="cart-row" key={product.id}><div className="row-main"><strong>{product.name}</strong><small>{money(product.price)} / unité</small></div><div className="quantity"><button aria-label={`Retirer un ${product.name}`} onClick={() => changeQuantity(product, -1)}><Icon name="minus" size={14} /></button><span>{cart[product.id]}</span><button aria-label={`Ajouter un ${product.name}`} disabled={cart[product.id] >= product.stock} onClick={() => changeQuantity(product, 1)}><Icon name="plus" size={14} /></button></div></div>)}</div> : <div className="cart-empty"><div><Icon name="cup" size={29} /></div><strong>Une petite pause café ?</strong><p>Ajoutez des produits pour commencer votre commande.</p></div>}<div className="cart-total"><span>Total</span><strong>{money(cartTotal)}</strong></div><button className="button primary full-width" disabled={!stored.writable || !cartItems.length} onClick={submitOrder}><Icon name="check" size={18} /> Enregistrer la commande</button><small className="cart-note">Le stock est mis à jour à la validation.</small></section></div><section className="panel history-panel"><div className="panel-heading"><div><span className="section-kicker">TOUTES VOS VENTES</span><h2>Historique des commandes</h2></div><span className="count-pill">{orders.length} commandes</span></div><OrderList orders={orders} /></section></>}
        <footer>MAISON CAFÉ <span>✦</span> FAIT POUR LES JOURS BIEN REMPLIS</footer>
      </div>
    </main>
  </div>
}

function OrderList({ orders }) {
  if (!orders.length) return <div className="empty-state"><div className="empty-icon"><Icon name="orders" size={23} /></div><strong>Pas encore de commande</strong><p>Vos prochaines ventes apparaîtront ici.</p></div>
  return <div className="order-list">{orders.map((order) => <div className="order-row" key={order.id}><div className="order-icon"><Icon name="cup" size={19} /></div><div className="row-main"><strong>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</strong><small>{dateTime(order.createdAt)}</small></div><div className="order-value"><strong>{money(order.total)}</strong><small>Enregistrée</small></div></div>)}</div>
}

export default App
