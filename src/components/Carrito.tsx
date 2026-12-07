'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCart, type CartItem } from '@/context/CartContext'
import dynamic from 'next/dynamic'

const DeliveryMap = dynamic(() => import('./DeliveryMapRadial'), {
    ssr: false,
    loading: () => (
        <div className="w-full rounded-xl bg-neutral-100 flex items-center justify-center" style={{ height: '220px' }}>
            <span className="text-xs text-neutral-400" style={{ fontFamily: 'var(--font-montserrat)' }}>Cargando mapa...</span>
        </div>
    ),
})

export default function Carrito() {
    const [metodo, setMetodo] = useState<'envio' | 'retiro'>('envio')
    const [costoEnvio, setCostoEnvio] = useState<number | null>(null)

    const { items: rawItems, total, count, updateQuantity, isCartOpen, setIsCartOpen } = useCart()
    const items = rawItems as CartItem[]

    useEffect(() => {
        if (count === 0) setIsCartOpen(false)
    }, [count, setIsCartOpen])

    // Bloquear scroll del fondo mientras el carrito está abierto
    useEffect(() => {
        if (!isCartOpen) return

        const html = document.documentElement
        const body = document.body
        const scrollbarWidth = window.innerWidth - html.clientWidth

        const prevHtmlOverflow = html.style.overflow
        const prevHtmlOverscroll = html.style.overscrollBehavior
        const prevBodyOverflow = body.style.overflow
        const prevBodyOverscroll = body.style.overscrollBehavior
        const prevBodyPaddingRight = body.style.paddingRight

        html.style.overflow = 'hidden'
        html.style.overscrollBehavior = 'none'
        body.style.overflow = 'hidden'
        body.style.overscrollBehavior = 'none'
        if (scrollbarWidth > 0) {
            body.style.paddingRight = `${scrollbarWidth}px`
        }

        return () => {
            html.style.overflow = prevHtmlOverflow
            html.style.overscrollBehavior = prevHtmlOverscroll
            body.style.overflow = prevBodyOverflow
            body.style.overscrollBehavior = prevBodyOverscroll
            body.style.paddingRight = prevBodyPaddingRight
        }
    }, [isCartOpen])

    if (count === 0) return null

    const totalFinal = metodo === 'retiro'
        ? total
        : costoEnvio !== null
            ? total + costoEnvio
            : total

    return (
        <>
            <div
                className={`animate-slide-up fixed inset-x-0 bottom-0 z-40 border-t-2 border-[color:var(--brown)] px-4 pt-3 sm:px-10 ${isCartOpen ? 'hidden' : ''}`}
                style={{
                    backgroundColor: 'var(--cream)',
                    paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
                }}
            >
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
                    <div className="flex flex-col" aria-live="polite">
                        <span
                            className="text-2xl leading-none tracking-wide sm:text-3xl"
                            style={{ fontFamily: 'var(--font-lilita)', color: 'var(--red)' }}
                        >
                            $ {total.toLocaleString('es-AR')}
                        </span>
                        <span
                            className="mt-1 text-xs font-medium sm:text-sm"
                            style={{ fontFamily: 'var(--font-montserrat)', color: 'var(--gray-text)' }}
                        >
                            {count} {count === 1 ? 'producto' : 'productos'} · envío aparte
                        </span>
                    </div>

                    <button
                        onClick={() => setIsCartOpen(true)}
                        className="cursor-pointer rounded-full border-2 border-[color:var(--brown)] bg-[var(--red)] px-6 py-3 text-sm font-black tracking-widest text-white shadow-[3px_3px_0_var(--brown)] transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-8 sm:py-3.5"
                        style={{ fontFamily: 'var(--font-montserrat)' }}
                    >
                        VER MI PEDIDO
                    </button>
                </div>
            </div>

            {/* MODAL LATERAL  */}
            {isCartOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end overscroll-none">
                    <div
                        aria-hidden="true"
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity touch-none"
                        onClick={() => setIsCartOpen(false)}
                    />
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cart-modal-title"
                        className="relative z-10 w-full sm:w-[450px] h-[94dvh] sm:h-full bg-white shadow-2xl flex flex-col rounded-tl-3xl rounded-tr-3xl sm:rounded-none overflow-hidden overscroll-contain"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <CartPanel
                            metodo={metodo}
                            setMetodo={setMetodo}
                            items={items}
                            total={total}
                            costoEnvio={costoEnvio}
                            setCostoEnvio={setCostoEnvio}
                            totalFinal={totalFinal}
                            updateQuantity={updateQuantity}
                            setIsCartOpen={setIsCartOpen}
                        />
                    </div>
                </div>
            )}
        </>
    )
}

// Sub componente con estado de formulario
function CartPanel({
    metodo, setMetodo, items, total, costoEnvio, setCostoEnvio, totalFinal, updateQuantity, setIsCartOpen
}: {
    metodo: 'envio' | 'retiro'
    setMetodo: (m: 'envio' | 'retiro') => void
    items: { id: string; name: string; price: number; quantity: number }[]
    total: number
    costoEnvio: number | null
    setCostoEnvio: (v: number | null) => void
    totalFinal: number
    updateQuantity: (id: string, delta: number) => void
    setIsCartOpen: (v: boolean) => void
}) {
    const [nombre, setNombre] = useState('')
    const [direccion, setDireccion] = useState('')
    const [aclaraciones, setAclaraciones] = useState('')
    const [outOfRange, setOutOfRange] = useState(false)
    const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo')

    //Resetear dirección al cambiar de método
    const handleMetodo = (m: 'envio' | 'retiro') => {
        setMetodo(m)
        setDireccion('')
        setCostoEnvio(null)
        setOutOfRange(false)
    }

    const handleAddressChange = useCallback((address: string, cost: number | null, isOutOfRange: boolean) => {
        setDireccion(address)
        setCostoEnvio(cost)
        setOutOfRange(isOutOfRange)
    }, [setCostoEnvio])

    const canSubmit =
        metodo === 'envio'
            ? nombre.trim() !== '' && direccion.trim() !== '' && !outOfRange && costoEnvio !== null
            : nombre.trim() !== ''

    const buildWhatsAppMessage = () => {
        const lines = [
            `*Hola! Cómo estás? Quería hacer un pedido:*`,
            ``,
            `*Nombre:* ${nombre}`,
            ``,
            `*Productos:*`,
            ...items.map(i => {
                const item = i as CartItem
                const papasNote =
                    item.category === 'Combos'
                        ? ' (con papas)'
                        : item.category === 'Hamburguesas'
                            ? ' (sin papas)'
                            : ''
                return `• ${item.name} x${item.quantity} — $${(item.price * item.quantity).toLocaleString('es-AR')}${papasNote}`
            }),
            ``,
            `*Subtotal:* $${total.toLocaleString('es-AR')}`,
        ]

        if (metodo === 'envio') {
            const mapsLink = `https://maps.google.com/?q=${encodeURIComponent(direccion)}`
            lines.push(`*Costo de envío:* $${costoEnvio?.toLocaleString('es-AR')}`)
            lines.push(`*Total con envío:* $${(total + (costoEnvio ?? 0)).toLocaleString('es-AR')}`)
            lines.push(`*Dirección:* ${direccion} (${mapsLink})`)
        } else {
            lines.push(`*Modalidad:* Retiro en local`)
            lines.push(`*Total:* $${total.toLocaleString('es-AR')}`)
        }

        lines.push(``, `*Método de pago:* ${metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia'}`)

        if (aclaraciones.trim()) {
            lines.push(``, `*Aclaraciones:* ${aclaraciones}`)
        }

        return lines.join('\n')
    }

    const handleSubmit = () => {
        // 1. Detalle del pedido para el xls
        const detalleCombo = items.map(i => `${i.quantity}x ${i.name}`).join(', ')

        // 2. Estructura que espera el Google Apps Script
        const pedidoData = {
            ticket: Math.floor(Math.random() * 100000).toString(),
            nombre: nombre,
            detalle: detalleCombo,
            pago: metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia',
            canal: metodo === 'envio' ? 'Delivery' : 'Take Away',
            direccion: metodo === 'envio' ? direccion : 'Retiro en local',
            costoEnvio: costoEnvio || 0,
            total: totalFinal,
            aclaraciones: aclaraciones,
            telefono: '-',
        }

        // 3. Fire and forget guarda en Excel en segundo plano
        fetch('https://script.google.com/macros/s/AKfycbz3uByN29_QZBqmyq3e7O1sJTks-xx8mGMqTmaia9NmM7ZOBbS_yc5ppqsxs0NtNOFCcg/exec', {
            method: 'POST',
            mode: 'no-cors', //necesario para evitar bloqueo CORS con Apps Script
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pedidoData),
        }).catch(err => console.error('Error al guardar en Excel:', err))

        // 4. Redirección a WhatsApp
        const msg = buildWhatsAppMessage()
        window.open(`https://api.whatsapp.com/send?phone=5491178220054&text=${encodeURIComponent(msg)}`, '_blank')
    }

    return (
        <>
            <div className="shrink-0 flex items-center justify-between px-4 py-2.5 sm:px-6 sm:py-4 border-b border-neutral-100 touch-none">
                <h2 id="cart-modal-title" className="text-2xl sm:text-3xl tracking-wide" style={{ fontFamily: 'var(--font-lilita)', color: 'var(--red)' }}>Tu pedido</h2>
                <button
                    type="button"
                    aria-label="Cerrar carrito"
                    onClick={() => setIsCartOpen(false)}
                    className="w-8 h-8 flex items-center justify-center bg-neutral-100 rounded-full text-neutral-600 hover:bg-neutral-200 cursor-pointer"
                >
                    ✕
                </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 py-3 sm:p-5 space-y-4 sm:space-y-5" style={{ fontFamily: 'var(--font-montserrat)' }}>

                {/* Lista de productos */}
                <div className="space-y-3">
                    {items.map(item => (
                        <div key={item.id} className="flex justify-between items-center gap-3 pb-3 border-b border-neutral-100">
                            <div className="min-w-0">
                                <p className="font-bold text-neutral-900 text-sm leading-snug">{item.name}</p>
                                <p className="text-neutral-500 text-xs sm:text-sm mt-0.5">$ {item.price.toLocaleString('es-AR')}</p>
                            </div>
                            <div className="shrink-0 flex items-center gap-1.5 bg-neutral-50 px-1.5 py-1 rounded-full border border-neutral-200">
                                <button
                                    type="button"
                                    aria-label={`Quitar una unidad de ${item.name}`}
                                    onClick={() => updateQuantity(item.id, -1)}
                                    className="w-8 h-8 flex items-center justify-center rounded-full font-bold text-[var(--red)] hover:bg-neutral-100 active:bg-neutral-200 cursor-pointer"
                                >
                                    -
                                </button>
                                <span className="min-w-5 text-center font-bold text-sm text-neutral-800">{item.quantity}</span>
                                <button
                                    type="button"
                                    aria-label={`Agregar una unidad de ${item.name}`}
                                    onClick={() => updateQuantity(item.id, 1)}
                                    className="w-8 h-8 flex items-center justify-center rounded-full font-bold text-[var(--red)] hover:bg-neutral-100 active:bg-neutral-200 cursor-pointer"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Selector Envío/Retiro */}
                <div>
                    <p className="font-bold text-sm mb-2.5 text-neutral-900">¿Cómo lo recibís?</p>
                    <div className="grid grid-cols-2 gap-3">
                        <button type="button" onClick={() => handleMetodo('envio')} className={`py-2.5 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${metodo === 'envio' ? 'border-[var(--red)] bg-red-50 text-[var(--red)]' : 'border-neutral-200 text-neutral-500'}`}>Envío</button>
                        <button type="button" onClick={() => handleMetodo('retiro')} className={`py-2.5 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${metodo === 'retiro' ? 'border-[var(--red)] bg-red-50 text-[var(--red)]' : 'border-neutral-200 text-neutral-500'}`}>Retiro</button>
                    </div>
                </div>

                {/*SECCIÓN ENVÍO*/}
                {metodo === 'envio' && (
                    <div className="space-y-5 animate-fade-in">
                        {/* Nombre */}
                        <div>
                            <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase">Tu nombre</label>
                            <input
                                type="text"
                                placeholder="Para saber de quién es el pedido"
                                value={nombre}
                                onChange={e => setNombre(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[var(--red)] outline-none text-sm bg-white"
                            />
                        </div>

                        {/* Mapa + dirección */}
                        <div>
                            <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase">Dirección de entrega</label>
                            <DeliveryMap onAddressChange={handleAddressChange} />
                        </div>
                    </div>
                )}

                {/*SECCIÓN RETIRO*/}
                {metodo === 'retiro' && (
                    <div>
                        <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase">Tu nombre</label>
                        <input
                            type="text"
                            placeholder="Para preparar tu pedido"
                            value={nombre}
                            onChange={e => setNombre(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[var(--red)] outline-none text-sm bg-white"
                        />
                        <div className="mt-4 rounded-xl bg-cream px-4 py-3 text-sm text-neutral-600 border border-neutral-200">
                            <span className="font-bold text-neutral-800">Loot Burguers</span><br />
                            <span className="text-xs">ENA, Chubut 1353, B1631 Villa Rosa, Buenos Aires</span>
                        </div>
                    </div>
                )}

                {/* Método de pago */}
                <div>
                    <p className="text-xs font-bold text-neutral-800 uppercase mb-3">Método de pago</p>
                    <div className="flex flex-col gap-2">
                        <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${metodoPago === 'efectivo'
                            ? 'border-[var(--red)] bg-red-50'
                            : 'border-neutral-200 bg-white'
                            }`}>
                            <input
                                type="radio"
                                name="metodoPago"
                                value="efectivo"
                                checked={metodoPago === 'efectivo'}
                                onChange={() => setMetodoPago('efectivo')}
                                className="accent-[var(--red)] w-4 h-4"
                            />
                            <span className={`text-sm font-semibold ${metodoPago === 'efectivo' ? 'text-[var(--red)]' : 'text-neutral-600'
                                }`}>Pago en Efectivo</span>
                        </label>
                        <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${metodoPago === 'transferencia'
                            ? 'border-[var(--red)] bg-red-50'
                            : 'border-neutral-200 bg-white'
                            }`}>
                            <input
                                type="radio"
                                name="metodoPago"
                                value="transferencia"
                                checked={metodoPago === 'transferencia'}
                                onChange={() => setMetodoPago('transferencia')}
                                className="accent-[var(--red)] w-4 h-4"
                            />
                            <span className={`text-sm font-semibold ${metodoPago === 'transferencia' ? 'text-[var(--red)]' : 'text-neutral-600'
                                }`}>Transferencia</span>
                        </label>
                    </div>
                </div>

                {/* Aclaraciones (siempre visible) */}
                <div>
                    <label className="block text-xs font-bold text-neutral-800 mb-1.5 uppercase">Aclaraciones</label>
                    <textarea
                        placeholder="Sin cheddar, sin salsa, etc."
                        rows={2}
                        value={aclaraciones}
                        onChange={e => setAclaraciones(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[var(--red)] outline-none text-sm resize-none bg-white"
                    />
                </div>
            </div>

            {/* RESUMEN Y TOTAL */}
            <div
                className="shrink-0 px-4 pt-3 border-t border-neutral-200 bg-neutral-50 sm:px-6 sm:pt-4 touch-none"
                style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
            >
                <div className="space-y-1 mb-2.5 text-xs sm:text-sm font-medium" style={{ fontFamily: 'var(--font-montserrat)' }}>
                    <div className="flex justify-between text-neutral-600">
                        <span>Subtotal</span>
                        <span>$ {total.toLocaleString('es-AR')}</span>
                    </div>
                    {metodo === 'envio' && (
                        <div className={`flex justify-between ${costoEnvio !== null ? 'text-neutral-600' : 'text-neutral-400 italic'}`}>
                            <span>Envío</span>
                            <span>
                                {costoEnvio !== null
                                    ? `$ ${costoEnvio.toLocaleString('es-AR')}`
                                    : outOfRange
                                        ? 'fuera de zona'
                                        : 'seleccioná una dirección'}
                            </span>
                        </div>
                    )}
                    <div className="flex justify-between items-baseline pt-1.5 border-t border-neutral-200 mt-1.5">
                        <span className="text-lg sm:text-xl" style={{ fontFamily: 'var(--font-lilita)', color: 'var(--red)' }}>Total</span>
                        <span className="text-xl sm:text-2xl" style={{ fontFamily: 'var(--font-lilita)', color: 'var(--red)' }}>
                            $ {totalFinal.toLocaleString('es-AR')}
                        </span>
                    </div>
                </div>

                {!canSubmit && (
                    <p className="text-center text-[11px] text-neutral-400 font-medium mb-2 leading-tight" style={{ fontFamily: 'var(--font-montserrat)' }}>
                        {metodo === 'envio'
                            ? outOfRange
                                ? 'Tu dirección está fuera del rango de entrega'
                                : 'Completá tu nombre y seleccioná una dirección válida'
                            : 'Completá tu nombre para continuar'}
                    </p>
                )}

                <button
                    type="button"
                    disabled={!canSubmit}
                    onClick={handleSubmit}
                    id="btn-enviar-pedido"
                    className={`w-full py-3 rounded-full font-black text-xs sm:text-sm text-white tracking-widest shadow-md transition-all ${canSubmit
                        ? 'hover:scale-[1.02] cursor-pointer'
                        : 'opacity-40 cursor-not-allowed'
                        }`}
                    style={{ backgroundColor: 'var(--red)', fontFamily: 'var(--font-montserrat)' }}
                >
                    CONFIRMAR PEDIDO
                </button>
            </div>
        </>
    )
}