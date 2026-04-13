'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import Navbar from '@/components/Navbar'

export default function ClientesPage() {
  const [clientes, setClientes] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', rut: '', email: '', telefono: '', direccion: '', comuna: '' })
  const [editandoId, setEditandoId] = useState(null)
  const [cargando, setCargando] = useState(true)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      cargarClientes()
    }
    init()
  }, [])

  const cargarClientes = async () => {
    const { data } = await supabase.from('clientes').select('*').order('nombre')
    setClientes(data || [])
    setCargando(false)
  }

  const guardarCliente = async (e) => {
    e.preventDefault()
    try {
      if (editandoId) {
        await supabase.from('clientes').update(form).eq('id', editandoId)
      } else {
        await supabase.from('clientes').insert(form)
      }
      setForm({ nombre: '', rut: '', email: '', telefono: '', direccion: '', comuna: '' })
      setMostrarForm(false)
      setEditandoId(null)
      cargarClientes()
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  const editarCliente = (cliente) => {
    setForm({
      nombre: cliente.nombre || '',
      rut: cliente.rut || '',
      email: cliente.email || '',
      telefono: cliente.telefono || '',
      direccion: cliente.direccion || '',
      comuna: cliente.comuna || '',
    })
    setEditandoId(cliente.id)
    setMostrarForm(true)
  }

  const eliminarCliente = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este cliente?')) return
    await supabase.from('clientes').delete().eq('id', id)
    cargarClientes()
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <button
            onClick={() => { setMostrarForm(!mostrarForm); setEditandoId(null); setForm({ nombre: '', rut: '', email: '', telefono: '', direccion: '', comuna: '' }) }}
            className="bg-primary-700 hover:bg-primary-600 text-white px-6 py-2.5 rounded-lg font-medium transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Cliente
          </button>
        </div>

        {/* Formulario */}
        {mostrarForm && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">{editandoId ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
            <form onSubmit={guardarCliente} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text" placeholder="Nombre *" required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text" placeholder="RUT (ej: 12.345.678-9)"
                value={form.rut}
                onChange={(e) => setForm({ ...form, rut: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="email" placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text" placeholder="Teléfono"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text" placeholder="Dirección"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                type="text" placeholder="Comuna"
                value={form.comuna}
                onChange={(e) => setForm({ ...form, comuna: e.target.value })}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <div className="md:col-span-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => { setMostrarForm(false); setEditandoId(null) }}
                  className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary-700 hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-medium transition"
                >
                  {editandoId ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista */}
        {cargando ? (
          <div className="text-center py-20 text-gray-400">Cargando...</div>
        ) : clientes.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">
            No hay clientes registrados.
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">RUT</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dirección</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{c.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{c.rut || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{c.email || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{c.telefono || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{c.direccion ? `${c.direccion}, ${c.comuna}` : '-'}</td>
                    <td className="px-6 py-4 text-center space-x-3">
                      <button onClick={() => editarCliente(c)} className="text-primary-700 hover:text-primary-500 text-sm font-medium">Editar</button>
                      <button onClick={() => eliminarCliente(c.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  )
}
