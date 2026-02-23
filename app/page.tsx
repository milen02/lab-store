"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabaseClient'; 

interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  descripcion_tecnica: string | null;
  imagen_url: string | null;
}

export default function TiendaCliente() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  useEffect(() => {
    const obtenerProductos = async () => {
      const { data, error } = await supabase.from('productos').select('*');
      if (!error) setProductos(data || []);
      setCargando(false);
    };
    obtenerProductos();
  }, []);

  // FUNCIONES DEL CARRITO
  const agregarAlCarrito = (prod: Producto) => {
    setCarrito([...carrito, prod]);
  };

  const eliminarDelCarrito = (index: number) => {
    const nuevoCarrito = carrito.filter((_, i) => i !== index);
    setCarrito(nuevoCarrito);
  };

  const total = carrito.reduce((acc, prod) => acc + prod.precio, 0);

  const enviarPedidoWhatsApp = () => {
    const lista = carrito.map(p => `- ${p.nombre} (${p.precio} bs)`).join('\n');
    const mensaje = encodeURIComponent(
      `*NUEVO PEDIDO - VIENTOS DE GLORIA*\n\n${lista}\n\n*Total:* ${total} bs`
    );
    window.open(`https://wa.me/591XXXXXX?text=${mensaje}`, '_blank');
  };

  if (cargando) return <div className="min-h-screen bg-[#020617] flex items-center justify-center text-pink-500">Cargando...</div>;

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans">
      
      {/* NAVBAR */}
      <nav className="border-b border-pink-500/30 bg-[#0f172a]/90 backdrop-blur-md sticky top-0 z-50 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-lg overflow-hidden border-2 border-pink-500">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-pink-500 bg-clip-text text-transparent">Vientos de Gloria</h1>
          </div>
          
          {/* BOTÓN CARRITO FUNCIONAL */}
          <button 
            onClick={() => setMostrarCarrito(true)}
            className="bg-pink-600 hover:bg-pink-700 px-6 py-2 rounded-full text-xs font-bold shadow-[0_0_15px_rgba(219,39,119,0.4)] transition-all flex items-center gap-2"
          >
             🛒 Carrito ({carrito.length})
          </button>
        </div>
      </nav>

      {/* GRILLA DE PRODUCTOS */}
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-10">
        {productos.map((prod) => (
          <div key={prod.id} className="bg-[#1e293b] rounded-3xl overflow-hidden border border-slate-700 hover:border-pink-500 transition-all group">
            <div className="h-56 relative">
              {prod.imagen_url ? (
                <img src={prod.imagen_url} alt={prod.nombre} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-slate-800 flex items-center justify-center">S/I</div>
              )}
            </div>
            <div className="p-6">
              <h3 className="text-lg font-bold mb-1">{prod.nombre}</h3>
              <p className="text-pink-500 font-black text-xl mb-4">{prod.precio} bs</p>
              <button 
                onClick={() => agregarAlCarrito(prod)}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white py-3 rounded-2xl text-xs font-bold transition-transform active:scale-95"
              >
                Agregar al Carrito
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* MODAL DEL CARRITO (LO QUE SE ABRE AL HACER CLIC) */}
      {mostrarCarrito && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex justify-end">
          <div className="w-full max-w-md bg-[#0f172a] h-full p-8 shadow-2xl flex flex-col border-l border-pink-500/30">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-pink-500">Tu Pedido</h2>
              <button onClick={() => setMostrarCarrito(false)} className="text-slate-400 hover:text-white">✕ Cerrar</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
              {carrito.map((item, index) => (
                <div key={index} className="flex justify-between items-center bg-[#1e293b] p-4 rounded-xl border border-slate-700">
                  <div>
                    <p className="font-bold text-sm">{item.nombre}</p>
                    <p className="text-pink-400 text-xs">{item.precio} bs</p>
                  </div>
                  <button onClick={() => eliminarDelCarrito(index)} className="text-red-400 text-xs hover:underline">Quitar</button>
                </div>
              ))}
              {carrito.length === 0 && <p className="text-center text-slate-500 mt-20">El carrito está vacío</p>}
            </div>

            <div className="border-t border-slate-700 pt-6 mt-6">
              <div className="flex justify-between text-xl font-bold mb-6">
                <span>Total:</span>
                <span className="text-pink-500">{total} bs</span>
              </div>
              <button 
                onClick={enviarPedidoWhatsApp}
                disabled={carrito.length === 0}
                className="w-full bg-[#25D366] hover:bg-green-600 text-white py-4 rounded-2xl font-bold transition-all disabled:opacity-50"
              >
                Confirmar por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
      {/* BOTÓN WHATSAPP FLOTANTE */}
<a 
  href="https://wa.me/591XXXXXXXX" // <-- CAMBIA ESTO POR TU NÚMERO (incluye código de país)
  target="_blank" 
  rel="noopener noreferrer"
  className="fixed bottom-6 right-6 z-[100] group"
>
  {/* Efecto de pulso (opcional pero recomendado) */}
  <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20 group-hover:opacity-40"></span>
  
  <div className="relative bg-[#25D366] p-4 rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:scale-110 transition-transform duration-300 ease-in-out border-2 border-white/20">
    <svg 
      className="w-8 h-8 text-white" 
      fill="currentColor" 
      viewBox="0 0 24 24"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.94 3.675 1.438 5.662 1.439h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  </div>
</a>
    </div>
  );
}