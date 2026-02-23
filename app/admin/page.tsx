"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/app/lib/supabaseClient'; 

export default function AdminPage() {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [productos, setProductos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);

  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [categoria, setCategoria] = useState('Químicos');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);

  // 1. Verificación de Seguridad
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login'); 
      } else {
        setAutorizado(true);
        await cargarProductos(); // Carga inicial
      }
    };
    checkUser();
  }, [router]);

  // 2. Función para traer datos frescos de Supabase
 const cargarProductos = async () => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*'); // Quitamos el .order temporalmente para probar
      
      if (error) {
        console.warn("Aviso de Supabase:", error.message);
      } else {
        setProductos(data || []);
      }
    } catch (err) {
      console.error("Error de conexión:", err);
    }
  };

  // 3. Función para Guardar
  const agregarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cargando) return;
    setCargando(true);
    
    let urlPublica = "";

    try {
      // Subir imagen
      if (imagen) {
        const nombreArchivo = `${Date.now()}_${imagen.name.replace(/\s/g, '_')}`;
        const { error: errorSubida } = await supabase.storage
          .from('fotos-productos')
          .upload(nombreArchivo, imagen);

        if (errorSubida) throw errorSubida;

        const { data: dataUrl } = supabase.storage.from('fotos-productos').getPublicUrl(nombreArchivo);
        urlPublica = dataUrl.publicUrl;
      }

      // Insertar en DB
      const { error: errorDB } = await supabase.from('productos').insert([{ 
        nombre, 
        precio: parseFloat(precio), 
        categoria, 
        descripcion_tecnica: descripcion,
        imagen_url: urlPublica
      }]);

      if (errorDB) throw errorDB;

      // ÉXITO: Limpiar y Refrescar
      alert("¡Producto guardado!");
      setNombre('');
      setPrecio('');
      setDescripcion('');
      setImagen(null);
      
      // Forzamos la actualización de la lista
      await cargarProductos(); 

    } catch (err: any) {
      alert("Error crítico: " + err.message);
    } finally {
      setCargando(false);
    }
  };

  // 4. Función para Eliminar
  const eliminarProducto = async (id: string) => {
    if (!confirm("¿Eliminar este artículo definitivamente?")) return;
    
    const { error } = await supabase.from('productos').delete().eq('id', id);
    if (error) {
      alert("No se pudo borrar");
    } else {
      await cargarProductos(); // Refrescar lista
    }
  };

  if (!autorizado) return <div className="p-10 text-center font-sans">Cargando...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto font-sans bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold text-blue-900">Panel de Control LabStore</h1>
        <button onClick={() => supabase.auth.signOut().then(() => router.push('/login'))} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-100 transition">Cerrar Sesión</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUMNA FORMULARIO */}
        <div className="lg:col-span-1">
          <form onSubmit={agregarProducto} className="bg-white p-6 rounded-2xl shadow-md border sticky top-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2">Nuevo Producto</h2>
            <input placeholder="Nombre" className="w-full border p-3 rounded-xl" value={nombre} onChange={e => setNombre(e.target.value)} required />
            <input type="number" step="0.01" placeholder="Precio ($)" className="w-full border p-3 rounded-xl" value={precio} onChange={e => setPrecio(e.target.value)} required />
            <select className="w-full border p-3 rounded-xl bg-white" value={categoria} onChange={e => setCategoria(e.target.value)}>
              <option>Químicos</option><option>Vidriería</option><option>Equipos</option><option>Otros</option>
            </select>
            <input type="file" accept="image/*" className="w-full text-xs" onChange={e => setImagen(e.target.files ? e.target.files[0] : null)} />
            <textarea placeholder="Descripción técnica..." className="w-full border p-3 rounded-xl h-24" value={descripcion} onChange={e => setDescripcion(e.target.value)} />
            <button type="submit" disabled={cargando} className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700 disabled:bg-slate-300 shadow-lg">
              {cargando ? 'Guardando...' : 'Publicar Ahora'}
            </button>
          </form>
        </div>

        {/* COLUMNA TABLA ACTUALIZADA */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-md border overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 border-b text-slate-600">
                <tr>
                  <th className="p-4">Producto</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Precio</th>
                  <th className="p-4 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productos.map((p) => (
                  <tr key={p.id} className="hover:bg-blue-50/30 transition">
                    <td className="p-4 flex items-center gap-3">
                      {p.imagen_url ? (
                        <img src={p.imagen_url} className="w-10 h-10 rounded-lg object-cover border" alt="" />
                      ) : (
                        <div className="w-10 h-10 bg-slate-200 rounded-lg" />
                      )}
                      <span className="font-bold text-slate-700">{p.nombre}</span>
                    </td>
                    <td className="p-4"><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase">{p.categoria}</span></td>
                    <td className="p-4 font-bold text-slate-900">${p.precio}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => eliminarProducto(p.id)} className="text-red-400 hover:text-red-600 p-2">
                         Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {productos.length === 0 && <div className="p-20 text-center text-slate-400">No hay datos todavía.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}