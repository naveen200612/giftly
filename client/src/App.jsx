import { useEffect, useMemo, useState } from "react";
import { Gift, Search, ShoppingBag, Heart, Plus, Minus, Trash2, X, ArrowRight, Sparkles, Menu } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("giftly-cart") || "[]"));
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "", address: "", city: "", pincode: "" });

  useEffect(() => { localStorage.setItem("giftly-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    Promise.all([
      fetch(`${API}/products`).then(r => r.json()),
      fetch(`${API}/products/categories`).then(r => r.json())
    ]).then(([p, c]) => { setProducts(Array.isArray(p) ? p : []); setCategories(Array.isArray(c) ? c : ["All"]); })
      .catch(() => setNotice("Could not connect to the store. Please start the backend server."))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => products.filter(p =>
    (category === "All" || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  ), [products, category, search]);
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const total = cart.reduce((n, item) => n + item.price * item.quantity, 0);

  function add(product) {
    setCart(current => {
      const found = current.find(i => i._id === product._id);
      return found ? current.map(i => i._id === product._id ? { ...i, quantity: Math.min(i.quantity + 1, 20) } : i)
        : [...current, { ...product, quantity: 1 }];
    });
    setNotice(`${product.name} added to your bag`);
    setCartOpen(true);
  }
  function changeQty(id, delta) {
    setCart(current => current.map(i => i._id === id ? { ...i, quantity: i.quantity + delta } : i).filter(i => i.quantity > 0));
  }
  const payload = () => ({
    customer,
    items: cart.map(i => ({ productId: i._id, quantity: i.quantity }))
  });

  async function placeCOD(e) {
    e.preventDefault(); setBusy(true);
    try {
      const response = await fetch(`${API}/orders/cod`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not place order.");
      setCart([]); setCheckoutOpen(false); setCartOpen(false); setNotice(`Order placed! Your order ID is ${data.orderId}`);
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  function loadRazorpay() {
    return new Promise(resolve => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true); script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function payOnline() {
    setBusy(true);
    try {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!key) throw new Error("Online payment is not configured. Add VITE_RAZORPAY_KEY_ID to client/.env.");
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Unable to load the payment window. Check your internet connection.");
      const response = await fetch(`${API}/orders/razorpay/create`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not start payment.");
      const options = {
        key: data.key, amount: data.amount, currency: data.currency, name: "Giftly",
        description: "Your lovely gifts are almost there", order_id: data.razorpayOrderId,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        theme: { color: "#d77f91" },
        handler: async result => {
          const verify = await fetch(`${API}/orders/razorpay/verify`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...result, giftlyOrderId: data.giftlyOrderId })
          });
          const verified = await verify.json();
          if (!verify.ok) { setNotice(verified.message || "Payment verification failed."); return; }
          setCart([]); setCheckoutOpen(false); setCartOpen(false); setNotice(`Payment successful! Order ID: ${verified.orderId}`);
        },
        modal: { ondismiss: () => setNotice("Payment window closed. Your cart is still saved.") }
      };
      new window.Razorpay(options).open();
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  return <div className="app">
    <div className="announcement"><Sparkles size={14}/> A little joy, delivered to your door <span>✦</span> Free delivery on orders above ₹999</div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-icon"><Gift size={21}/></span> giftly<span className="brand-dot">.</span></a>
      <nav><a href="#home">Home</a><a href="#shop">Shop gifts</a><a href="#about">Our story</a></nav>
      <div className="header-actions">
        <label className="searchbox"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find something lovely..." /></label>
        <button className="icon-btn bag-btn" onClick={() => setCartOpen(true)} aria-label="Open shopping bag"><ShoppingBag size={20}/><span>{count}</span></button>
      </div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span></span> THOUGHTFUL GIFTS, HAPPY HEARTS</div>
          <h1>Make their day<br/>a little more <em>lovely.</em></h1>
          <p>Find the little something that says a whole lot. Curated gifts for your favourite people and every lovely moment.</p>
          <a className="primary-btn" href="#shop">Explore gifts <ArrowRight size={17}/></a>
          <div className="hero-note"><div className="avatar-stack"><b>☺</b><b>♡</b><b>✿</b></div><span>Loved by gift-givers everywhere</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-blob"></div>
          <img src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1100" alt="Beautiful wrapped gifts with ribbons"/>
          <div className="floating-card"><span>♡</span><div><strong>Made with love</strong><small>For moments that matter</small></div></div>
          <div className="sparkle s1">✦</div><div className="sparkle s2">✧</div>
        </div>
      </section>

      <section className="trust-row">
        <div><span>♡</span><p><b>Thoughtfully picked</b><small>Gifts with a personal touch</small></p></div>
        <div><span>♧</span><p><b>Lovely packaging</b><small>Ready to make someone smile</small></p></div>
        <div><span>↗</span><p><b>Delivered with care</b><small>Across India</small></p></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</div><h2>Find your kind of <em>happy.</em></h2></div><p>Because the best gifts aren't always big.<br/>They're the ones that feel just right.</p></div>
        <div className="category-row">{categories.map(c => <button key={c} className={category === c ? "category active" : "category"} onClick={() => setCategory(c)}>{c}</button>)}</div>
        {loading ? <div className="empty">Getting the lovely things ready...</div> : visible.length === 0 ? <div className="empty">No gifts found. Try another search or category.</div> :
          <div className="product-grid">{visible.map((p, index) => <article className="product-card" key={p._id}>
            <div className="product-image"><img src={p.image} alt={p.name} loading="lazy"/>{p.featured && <span className="tag">BEST LOVED</span>}<button className="heart-btn" aria-label="Save product"><Heart size={17}/></button></div>
            <div className="product-info"><div className="product-meta"><span>{p.category}</span><span>✦ ✦ ✦ ✦ ✦</span></div><h3>{p.name}</h3><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={() => add(p)} className="add-btn"><Plus size={16}/> Add</button></div></div>
          </article>)}</div>}
      </section>

      <section className="gift-banner" id="about"><div className="banner-flower">✿</div><div><span>THE GIFT OF GIVING</span><h2>It's not just a gift.<br/><em>It's a feeling.</em></h2><p>Make ordinary days feel a little more special with Giftly.</p></div><a href="#shop" className="banner-link">Find their favourite <ArrowRight size={17}/></a></section>
    </main>

    <footer><a className="brand" href="#"><span className="brand-icon"><Gift size={20}/></span> giftly<span className="brand-dot">.</span></a><p>Little things, lovely feelings. ♡</p><small>© {new Date().getFullYear()} Giftly. Made for moments that matter.</small></footer>

    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}

    {cartOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCartOpen(false)}><aside className="drawer">
      <div className="drawer-head"><div><span className="eyebrow">YOUR LITTLE TREASURES</span><h2>Shopping bag <span>({count})</span></h2></div><button className="icon-btn" onClick={() => setCartOpen(false)}><X/></button></div>
      {cart.length === 0 ? <div className="empty-cart"><div>♡</div><h3>Your bag is waiting</h3><p>Add something lovely to get started.</p><button className="primary-btn" onClick={() => setCartOpen(false)}>Explore gifts</button></div> :
        <><div className="cart-items">{cart.map(i => <div className="cart-item" key={i._id}><img src={i.image} alt={i.name}/><div className="cart-item-info"><b>{i.name}</b><strong>{money(i.price)}</strong><div className="qty"><button onClick={() => changeQty(i._id, -1)}><Minus size={13}/></button><span>{i.quantity}</span><button onClick={() => changeQty(i._id, 1)}><Plus size={13}/></button></div></div><button className="remove" onClick={() => setCart(c => c.filter(x => x._id !== i._id))}><Trash2 size={16}/></button></div>)}</div>
        <div className="cart-footer"><div className="subtotal"><span>Subtotal</span><b>{money(total)}</b></div><small>Delivery charges, if any, are calculated at checkout.</small><button className="primary-btn full" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17}/></button></div></>}
    </aside></div>}

    {checkoutOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCheckoutOpen(false)}><section className="checkout-modal">
      <div className="drawer-head"><div><span className="eyebrow">ALMOST YOURS</span><h2>Delivery details</h2></div><button className="icon-btn" onClick={() => setCheckoutOpen(false)}><X/></button></div>
      <form onSubmit={placeCOD}>
        <div className="form-grid">{[["name","Full name"],["email","Email address"],["phone","Phone number"],["pincode","PIN code"],["city","City"]].map(([key,label]) => <label key={key} className={key === "name" || key === "address" ? "wide" : ""}>{label}<input required value={customer[key]} onChange={e => setCustomer({ ...customer, [key]: e.target.value })} type={key === "email" ? "email" : "text"} /></label>)}<label className="wide">Full delivery address<textarea required rows="3" value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })}/></label></div>
        <div className="checkout-total"><span>Order total</span><b>{money(total)}</b></div>
        <button className="primary-btn full" type="submit" disabled={busy}>{busy ? "Please wait..." : "Place order — Cash on Delivery"}</button>
        <button className="online-btn" type="button" onClick={payOnline} disabled={busy}>{busy ? "Please wait..." : "Pay online securely"}</button>
        <small className="secure-note">♡ Your details are used only to process this order.</small>
      </form>
    </section></div>}
  </div>;
}

export default App;
