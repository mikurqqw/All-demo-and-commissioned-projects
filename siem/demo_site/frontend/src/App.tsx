import { useState } from "react";
import {
  ShoppingBag,
  Search,
  ShoppingCart,
  Loader2,
  AlertCircle,
  Heart,
  ShieldAlert,
} from "lucide-react";

// Тестовые данные для магазина
const products = [
  {
    id: 1,
    name: "Premium Basic T-Shirt",
    price: "$29",
    category: "Men",
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80",
  },
  {
    id: 2,
    name: "Urban Oversized Hoodie",
    price: "$79",
    category: "Unisex",
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80",
  },
  {
    id: 3,
    name: "Classic Denim Jacket",
    price: "$89",
    category: "Women",
    img: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=500&q=80",
  },
  {
    id: 4,
    name: "Streetwear Cargo Pants",
    price: "$59",
    category: "Men",
    img: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80",
  },
  {
    id: 5,
    name: "Minimalist Sneakers",
    price: "$119",
    category: "Shoes",
    img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80",
  },
  {
    id: 6,
    name: "Vintage Cotton Cap",
    price: "$24",
    category: "Accessories",
    img: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&q=80",
  },
];

export default function App() {
  const [isLogged, setIsLogged] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8001/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        setIsLogged(true);
      } else {
        // Если бэкенд вернул 403 или 400, выводим детальное сообщение от SIEM
        setError(data.detail || "Ошибка аутентификации");
      }
    } catch (err) {
      setError("Критическая ошибка: Связь с сервером безопасности потеряна");
    } finally {
      setIsLoading(false);
    }
  };

  // ЭКРАН АВТОРИЗАЦИИ
  if (!isLogged) {
    return (
      <div className="flex items-center justify-center w-full min-h-screen p-6 bg-slate-900">
        <div className="w-full max-w-md p-10 bg-white rounded-[40px] shadow-2xl relative overflow-hidden">
          {/* Декоративный индикатор защиты */}
          <div className="absolute top-0 right-0 p-6 text-slate-100 group">
            <ShieldAlert
              size={20}
              className={
                error ? "text-red-500 animate-pulse" : "text-slate-200"
              }
            />
          </div>

          <div className="flex flex-col items-center mb-10 text-center">
            <div className="flex items-center justify-center w-16 h-16 mb-6 text-white bg-indigo-600 shadow-xl rounded-2xl shadow-indigo-500/20">
              <ShoppingBag size={32} />
            </div>
            <h1 className="text-3xl font-black tracking-tighter uppercase text-slate-900">
              Test Shop
            </h1>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-2">
               Security Protected
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-slate-100 border-2 rounded-2xl p-4 text-sm outline-none transition-all ${error ? "border-red-100" : "border-transparent focus:ring-2 ring-indigo-500/20"}`}
              />
            </div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 text-sm transition-all border-none outline-none bg-slate-100 rounded-2xl focus:ring-2 ring-indigo-500/20"
            />

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 ${isLoading ? "bg-slate-400" : "bg-indigo-600 hover:bg-indigo-700 active:scale-95"}`}
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Unlock Store"
              )}
            </button>

            {/* ВЫВОД ОШИБКИ БЕЗОПАСНОСТИ */}
            {error && (
              <div className="flex items-start gap-3 p-4 mt-6 border border-red-100 bg-red-50 rounded-2xl animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="text-red-500 shrink-0" size={18} />
                <p className="text-red-600 text-[11px] font-bold leading-tight uppercase tracking-tight">
                  {error}
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  // ЭКРАН МАГАЗИНА (ПОСЛЕ УСПЕШНОГО ВХОДА)
  return (
    <div className="w-full min-h-screen duration-500 bg-slate-50 text-slate-900 animate-in fade-in">
      {/* Навигация */}
      <nav className="sticky top-0 z-50 flex items-center justify-between w-full px-6 py-6 border-b shadow-sm lg:px-12 bg-white/80 backdrop-blur-md border-slate-100">
        <div className="flex items-center gap-3 text-2xl italic font-black tracking-tighter">
          <div className="flex items-center justify-center w-10 h-10 text-white bg-indigo-600 shadow-lg rounded-xl shadow-indigo-200">
            <ShoppingBag size={22} />
          </div>
          <span className="hidden sm:block"> Apparel</span>
        </div>

        <div className="items-center hidden gap-8 text-sm font-bold md:flex text-slate-500">
          <a href="#" className="text-indigo-600">
            New Arrivals
          </a>
          <a href="#" className="transition-colors hover:text-indigo-600">
            Men
          </a>
          <a href="#" className="transition-colors hover:text-indigo-600">
            Women
          </a>
          <a href="#" className="transition-colors hover:text-indigo-600">
            Accessories
          </a>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <Search
            size={22}
            className="transition-colors cursor-pointer text-slate-400 hover:text-indigo-600"
          />
          <Heart
            size={22}
            className="transition-colors cursor-pointer text-slate-400 hover:text-indigo-600"
          />
          <div className="relative cursor-pointer">
            <ShoppingCart
              size={22}
              className="transition-colors text-slate-400 hover:text-indigo-600"
            />
            <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              3
            </span>
          </div>
          <button
            onClick={() => setIsLogged(false)}
            className="ml-2 px-5 py-2 border-2 border-slate-200 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest hover:border-red-500 hover:text-red-500 transition-all"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Баннер */}
      <header className="px-6 py-16 text-center md:py-24">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-widest mb-8">
          <ShieldAlert size={14} />
          Protected by SIEM Core
        </div>
        <h2 className="mb-6 text-5xl font-black tracking-tighter md:text-7xl text-slate-900">
          SUMMER{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">
            COLLECTION
          </span>
        </h2>
        <p className="max-w-lg mx-auto text-lg text-slate-500">
          Добро пожаловать в тестовый магазин! Ваш трафик отслеживается и
          защищается Web Application Firewall.
        </p>
      </header>

      {/* Сетка товаров */}
      <main className="px-6 pb-24 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="cursor-pointer group">
              <div className="relative w-full h-[400px] bg-slate-200 rounded-[2rem] overflow-hidden mb-5">
                <img
                  src={product.img}
                  alt={product.name}
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute flex items-center justify-center w-10 h-10 transition-all rounded-full shadow-sm top-4 right-4 bg-white/90 backdrop-blur-md text-slate-400 hover:text-red-500 hover:bg-white">
                  <Heart size={18} />
                </div>
              </div>
              <div className="flex items-start justify-between px-2">
                <div>
                  <p className="mb-1 text-xs font-bold tracking-wider text-indigo-500 uppercase">
                    {product.category}
                  </p>
                  <h3 className="text-lg font-bold transition-colors text-slate-900 group-hover:text-indigo-600">
                    {product.name}
                  </h3>
                </div>
                <span className="text-xl font-black text-slate-900">
                  {product.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
