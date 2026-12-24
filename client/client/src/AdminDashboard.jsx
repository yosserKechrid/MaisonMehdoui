import { useState, useMemo, useEffect } from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { LayoutDashboard, Package, Plus, Search, Menu, ArrowLeft, X, Trash2 } from "lucide-react";

/* ---------- Configuration ---------- */
const BRAND = "Maison Mehdoui";
const LOGO_SRC = "/logo.png"; // placez votre logo ici (public/logo.png). Sinon un monogramme s'affiche.
const CATEGORIES = ["Sucré", "Salé"];
const PAGE_SIZE = 6;

const SEED = [
  ["Entremets pistache-framboise", "Sucré", 38, 12], ["Éclair au praliné", "Sucré", 6, 40],
  ["Millefeuille vanille", "Sucré", 9, 25], ["Tarte citron meringuée", "Sucré", 28, 8],
  ["Macarons assortis", "Sucré", 32, 0], ["Fraisier", "Sucré", 34, 5],
  ["Paris-Brest", "Sucré", 12, 18], ["Quiche lorraine", "Salé", 14, 20],
  ["Feuilleté au saumon", "Salé", 12, 15], ["Mini croques", "Salé", 30, 9],
  ["Cake olives et feta", "Salé", 18, 14], ["Sablés au fromage", "Salé", 16, 4],
  ["Tarte aux poireaux", "Salé", 15, 11], ["Bouchées apéritives", "Salé", 36, 7],
].map(([libelle, categorie, prix, stock], i) => ({
  id: i + 1, libelle, categorie, prix, stock,
  description: "Préparé à la main chaque jour avec des ingrédients soigneusement choisis.",
}));

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const SALES = MONTHS.map((m, i) => ({ mois: m, ventes: [3.2, 3.6, 4.1, 4.8, 5.2, 4.9, 4.4, 4.7, 5.6, 6.3, 7.4, 9.1][i] }));
const WEEK = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((j, i) => ({ jour: j, commandes: [24, 31, 28, 35, 49, 72, 58][i] }));
const SHARE = [{ name: "Sucré", value: 62 }, { name: "Salé", value: 38 }];
const GOLD = "#A9751B", GOLD_L = "#D9B35E", INK = "#16130F";

const status = (s) => (s === 0 ? ["Rupture", "out"] : s <= 5 ? ["Stock faible", "low"] : ["Disponible", "ok"]);

/* ---------- Composants ---------- */
function Logo({ size = 44 }) {
  const [ko, setKo] = useState(false);
  return ko ? (
    <span className="mono" style={{ width: size, height: size }}>M</span>
  ) : (
    <img src={LOGO_SRC} alt={BRAND} height={size} onError={() => setKo(true)} style={{ mixBlendMode: "multiply" }} />
  );
}

function Sidebar({ route, go, open, close }) {
  const items = [["/", "Tableau de bord", LayoutDashboard], ["/produits", "Produits", Package]];
  return (
    <>
      <aside className={"side" + (open ? " open" : "")}>
        <div className="brand"><Logo /><div><strong>{BRAND}</strong><small>Administration</small></div></div>
        <nav>
          {items.map(([p, label, Icon]) => {
            const on = p === "/" ? route === "/" : route.startsWith(p);
            return (
              <button key={p} className={on ? "on" : ""} onClick={() => { go(p); close(); }}>
                <Icon size={19} /> {label}
              </button>
            );
          })}
        </nav>
      </aside>
      {open && <div className="scrim" onClick={close} />}
    </>
  );
}

function Kpi({ label, value, note }) {
  return <div className="card kpi"><span>{label}</span><b>{value}</b><small>{note}</small></div>;
}

function Dashboard({ products }) {
  return (
    <>
      <h1>Tableau de bord</h1>
      <div className="kpis">
        <Kpi label="Chiffre d'affaires" value="9 100 DT" note="+22 % vs mois dernier" />
        <Kpi label="Commandes" value="297" note="cette semaine" />
        <Kpi label="Produits" value={products.length} note={`${products.filter((p) => p.stock === 0).length} en rupture`} />
        <Kpi label="Panier moyen" value="48 DT" note="+3 DT" />
      </div>
      <div className="charts">
        <div className="card wide">
          <h3>Ventes sur 12 mois (en milliers de DT)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={SALES}>
              <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD_L} stopOpacity={0.6} /><stop offset="1" stopColor={GOLD_L} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#E9DDC6" vertical={false} />
              <XAxis dataKey="mois" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={30} />
              <Tooltip />
              <Area type="monotone" dataKey="ventes" stroke={GOLD} strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Répartition par catégorie (%)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={SHARE} dataKey="value" innerRadius={58} outerRadius={90} paddingAngle={3} label>
                <Cell fill={GOLD_L} /><Cell fill={INK} />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend"><span><i style={{ background: GOLD_L }} />Sucré</span><span><i style={{ background: INK }} />Salé</span></div>
        </div>
        <div className="card wide">
          <h3>Commandes par jour de la semaine</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={WEEK}>
              <CartesianGrid stroke="#E9DDC6" vertical={false} />
              <XAxis dataKey="jour" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={30} />
              <Tooltip cursor={{ fill: "#F0E5D0" }} />
              <Bar dataKey="commandes" fill={GOLD} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

function AddModal({ onClose, onSave }) {
  const [f, setF] = useState({ libelle: "", categorie: CATEGORIES[0], prix: "", stock: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ok = f.libelle.trim() && f.prix !== "" && f.stock !== "";
  return (
    <div className="modal" onClick={onClose}>
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <div className="row between"><h2>Ajouter un produit</h2><button className="icon" onClick={onClose} aria-label="Fermer"><X size={20} /></button></div>
        <label>Libellé<input value={f.libelle} onChange={set("libelle")} autoFocus /></label>
        <label>Catégorie<select value={f.categorie} onChange={set("categorie")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="row">
          <label>Prix (DT)<input type="number" min="0" value={f.prix} onChange={set("prix")} /></label>
          <label>Stock<input type="number" min="0" value={f.stock} onChange={set("stock")} /></label>
        </div>
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>Annuler</button>
          <button className="btn" disabled={!ok} onClick={() => onSave({ ...f, libelle: f.libelle.trim(), prix: +f.prix, stock: +f.stock })}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

function Products({ products, go, onAdd }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toutes");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);

  const list = useMemo(
    () => products.filter((p) => (cat === "Toutes" || p.categorie === cat) && p.libelle.toLowerCase().includes(q.trim().toLowerCase())),
    [products, q, cat]
  );
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);

  return (
    <>
      <div className="row between wrapm">
        <h1>Produits</h1>
        <button className="btn" onClick={() => setAdding(true)}><Plus size={18} /> Ajouter</button>
      </div>
      <div className="card">
        <div className="tools">
          <div className="search"><Search size={18} /><input placeholder="Rechercher par libellé" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <div className="pills">
            {["Toutes", ...CATEGORIES].map((c) => (
              <button key={c} className={cat === c ? "on" : ""} onClick={() => { setCat(c); setPage(1); }}>{c}</button>
            ))}
          </div>
        </div>
        <div className="scroll">
          <table>
            <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th></tr></thead>
            <tbody>
              {rows.map((p) => {
                const [label, cls] = status(p.stock);
                return (
                  <tr key={p.id} onClick={() => go("/produits/" + p.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go("/produits/" + p.id)}>
                    <td><div className="prod"><span className="thumb" />{p.libelle}</div></td>
                    <td>{p.categorie}</td><td>{p.prix} DT</td><td>{p.stock}</td>
                    <td><span className={"badge " + cls}>{label}</span></td>
                  </tr>
                );
              })}
              {!rows.length && <tr><td colSpan={5} className="empty">Aucun produit trouvé.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pager">
          <span>{list.length} produit{list.length > 1 ? "s" : ""}</span>
          <div>
            <button disabled={cur === 1} onClick={() => setPage(cur - 1)}>Précédent</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} className={cur === i + 1 ? "on" : ""} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button disabled={cur === pages} onClick={() => setPage(cur + 1)}>Suivant</button>
          </div>
        </div>
      </div>
      {adding && <AddModal onClose={() => setAdding(false)} onSave={(p) => { onAdd(p); setAdding(false); setPage(1); }} />}
    </>
  );
}

function Detail({ product, go, onDelete }) {
  if (!product) return <><button className="back" onClick={() => go("/produits")}><ArrowLeft size={18} /> Retour</button><p>Produit introuvable.</p></>;
  const [label, cls] = status(product.stock);
  const info = [["Catégorie", product.categorie], ["Prix", product.prix + " DT"], ["Stock", product.stock + " unités"], ["Référence", "MM-" + String(product.id).padStart(4, "0")]];
  return (
    <>
      <button className="back" onClick={() => go("/produits")}><ArrowLeft size={18} /> Retour aux produits</button>
      <div className="card detail">
        <div className="photo"><span>Photo du produit</span></div>
        <div>
          <span className={"badge " + cls}>{label}</span>
          <h1>{product.libelle}</h1>
          <p className="desc">{product.description}</p>
          <dl>{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="btn danger" onClick={() => { onDelete(product.id); go("/produits"); }}><Trash2 size={17} /> Supprimer</button>
        </div>
      </div>
    </>
  );
}

/* ---------- Application ---------- */
export default function App() {
  const initial = () => { try { return location.hash.replace(/^#/, "") || "/"; } catch { return "/"; } };
  const [route, setRoute] = useState(initial);
  const [products, setProducts] = useState(SEED);
  const [menu, setMenu] = useState(false);

  const go = (p) => {
    setRoute(p);
    try { history.replaceState(null, "", "#" + p); } catch {}
    window.scrollTo?.(0, 0);
  };
  useEffect(() => {
    const f = () => setRoute(initial());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const m = route.match(/^\/produits\/(\d+)$/);
  let view;
  if (m) view = <Detail product={products.find((p) => p.id === +m[1])} go={go} onDelete={(id) => setProducts((l) => l.filter((p) => p.id !== id))} />;
  else if (route.startsWith("/produits")) view = <Products products={products} go={go} onAdd={(p) => setProducts((l) => [{ ...p, id: Math.max(0, ...l.map((x) => x.id)) + 1, description: "Nouveau produit." }, ...l])} />;
  else view = <Dashboard products={products} />;

  return (
    <div className="app">
      <style>{css}</style>
      <Sidebar route={route} go={go} open={menu} close={() => setMenu(false)} />
      <div className="content">
        <header className="top"><button className="icon" onClick={() => setMenu(true)} aria-label="Menu"><Menu size={22} /></button><Logo size={34} /></header>
        <main>{view}</main>
      </div>
    </div>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;600&family=Manrope:wght@400;500;600&display=swap');
.app{--gold:#A9751B;--gold-l:#D9B35E;--ivory:#FBF8F1;--beige:#F0E5D0;--sand:#E2D0AE;--ink:#16130F;--mute:#70664F;
display:flex;min-height:100vh;background:var(--ivory);color:var(--ink);font:400 15px/1.6 'Manrope',system-ui,sans-serif}
.app *{box-sizing:border-box}
.app h1,.app h2,.app h3{font-family:'Bodoni Moda',Georgia,serif;font-weight:500;margin:0}
.app h1{font-size:34px;margin-bottom:22px}.app h3{font-size:18px;margin-bottom:14px}
.app button{font:inherit;cursor:pointer;color:inherit}
.side{width:264px;flex:none;background:#fff;border-right:1px solid var(--sand);padding:24px 16px;position:sticky;top:0;height:100vh}
.brand{display:flex;align-items:center;gap:12px;padding:0 8px 26px;border-bottom:1px solid var(--sand);margin-bottom:18px}
.brand strong{display:block;font-family:'Bodoni Moda',serif;font-weight:600;font-size:17px;line-height:1.15}
.brand small{color:var(--mute);font-size:13px}
.mono{display:grid;place-items:center;border-radius:50%;background:var(--ink);color:var(--gold-l);font-family:'Bodoni Moda',serif;font-size:22px}
.side nav{display:grid;gap:4px}
.side nav button{display:flex;align-items:center;gap:12px;border:0;background:none;padding:12px 14px;border-radius:10px;text-align:left;font-weight:500;transition:.2s}
.side nav button:hover{background:var(--beige)}
.side nav button.on{background:var(--ink);color:#F6EBD3}
.content{flex:1;min-width:0}
main{padding:36px 40px;max-width:1240px}
.top{display:none}
.card{background:#fff;border:1px solid var(--sand);border-radius:16px;padding:22px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:16px}
.kpi span{color:var(--mute);font-size:14px}.kpi b{display:block;font:500 30px 'Bodoni Moda',serif;margin:4px 0}.kpi small{color:var(--gold);font-weight:600}
.charts{display:grid;grid-template-columns:2fr 1fr;gap:16px}
.wide{grid-column:auto}
.legend{display:flex;justify-content:center;gap:22px;font-size:14px}.legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px}
.row{display:flex;gap:14px;align-items:flex-end}.between{justify-content:space-between;align-items:center}.end{justify-content:flex-end;margin-top:8px}
.wrapm{flex-wrap:wrap}.wrapm h1{margin-bottom:22px}
.btn{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--ink);background:var(--ink);color:#F6EBD3!important;height:44px;padding:0 22px;border-radius:30px;font-weight:500;transition:.2s}
.btn:hover:not(:disabled){background:var(--gold);border-color:var(--gold)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn.ghost{background:none;color:var(--ink)!important}.btn.ghost:hover:not(:disabled){background:var(--beige);border-color:var(--ink)}
.btn.danger{background:none;border-color:#B3382C;color:#B3382C!important;margin-top:26px}.btn.danger:hover:not(:disabled){background:#B3382C;border-color:#B3382C;color:#fff!important}
.icon{border:0;background:none;display:grid;place-items:center;width:40px;height:40px;border-radius:10px}.icon:hover{background:var(--beige)}
.tools{display:flex;gap:16px;justify-content:space-between;flex-wrap:wrap;margin-bottom:16px}
.search{display:flex;align-items:center;gap:10px;border:1px solid var(--sand);border-radius:30px;padding:0 16px;height:44px;flex:1;min-width:220px;max-width:380px;background:var(--ivory)}
.search input{border:0;background:none;outline:0;flex:1;font:inherit;min-width:0}
.search:focus-within{border-color:var(--gold)}
.pills{display:flex;gap:8px}
.pills button,.pager button{border:1px solid var(--sand);background:#fff;border-radius:30px;height:40px;padding:0 18px;transition:.2s}
.pills button:hover,.pager button:hover:not(:disabled){border-color:var(--gold)}
.pills button.on,.pager button.on{background:var(--gold);border-color:var(--gold);color:#fff}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;min-width:560px}
th{text-align:left;font-weight:600;color:var(--mute);font-size:14px;padding:10px 12px;border-bottom:1px solid var(--sand)}
td{padding:12px;border-bottom:1px solid #F1E8D6}
tbody tr{cursor:pointer;transition:.15s}tbody tr:hover,tbody tr:focus-visible{background:var(--ivory);outline:0}
.prod{display:flex;align-items:center;gap:12px;font-weight:500}
.thumb{width:40px;height:40px;border-radius:50% 50% 6px 6px;background:radial-gradient(circle at 50% 50%,var(--gold-l) 0 30%,var(--beige) 31%)}
.badge{display:inline-block;padding:3px 12px;border-radius:20px;font-size:13px;font-weight:500}
.badge.ok{background:#E4EFD8;color:#3F6A24}.badge.low{background:#F8EBC8;color:#8A6410}.badge.out{background:#F6D9D5;color:#9A2E22}
.empty{text-align:center;color:var(--mute);padding:34px!important}
.pager{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:18px;color:var(--mute)}
.pager div{display:flex;gap:6px;flex-wrap:wrap}
.pager button:disabled{opacity:.4;cursor:not-allowed}.pager button.on{color:#fff}
.back{display:inline-flex;gap:8px;align-items:center;border:0;background:none;margin-bottom:18px;font-weight:500;color:var(--mute)}.back:hover{color:var(--gold)}
.detail{display:grid;grid-template-columns:minmax(240px,380px) 1fr;gap:36px}
.photo{aspect-ratio:3/4;border-radius:999px 999px 14px 14px;background:radial-gradient(circle at 50% 52%,#E8C9C9 0 14%,#C9D3A0 15% 28%,#F2E2B8 29% 42%,transparent 43%),linear-gradient(170deg,var(--ivory),var(--sand));display:grid;align-items:end;justify-items:center;padding-bottom:22px;color:var(--mute);font-size:13px}
.detail h1{margin:12px 0 8px}.desc{color:var(--mute);margin:0 0 20px;max-width:52ch}
dl{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:0}
dl div{border:1px solid var(--sand);border-radius:12px;padding:12px 16px}dt{color:var(--mute);font-size:13px}dd{margin:0;font-weight:600;font-size:17px}
.modal{position:fixed;inset:0;background:rgba(22,19,15,.5);display:grid;place-items:center;padding:20px;z-index:60}
.box{background:#fff;border-radius:18px;padding:26px;width:100%;max-width:460px;display:grid;gap:14px}
.box h2{font-size:24px}
.box label{display:grid;gap:6px;font-weight:500;font-size:14px;flex:1}
.box input,.box select{height:44px;border:1px solid var(--sand);border-radius:10px;padding:0 14px;font:inherit;background:var(--ivory)}
.box input:focus,.box select:focus{outline:2px solid var(--gold-l);border-color:var(--gold)}
.app button:focus-visible,.app tr:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.scrim{display:none}
@media(max-width:1000px){.kpis{grid-template-columns:repeat(2,1fr)}.charts{grid-template-columns:1fr}.detail{grid-template-columns:1fr}.photo{max-width:320px}}
@media(max-width:820px){
.side{position:fixed;left:0;top:0;z-index:50;transform:translateX(-100%);transition:.3s;box-shadow:10px 0 40px rgba(0,0,0,.12)}.side.open{transform:none}
.scrim{display:block;position:fixed;inset:0;background:rgba(22,19,15,.4);z-index:40}
.top{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#fff;border-bottom:1px solid var(--sand);position:sticky;top:0;z-index:30}
main{padding:24px 16px}.app h1{font-size:28px}dl{grid-template-columns:1fr 1fr}
}`;
