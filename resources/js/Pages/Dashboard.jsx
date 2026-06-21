import React, { useState, useEffect } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import SlideAlert from '@/Components/SlideAlert';

export default function Dashboard({ productos = [], categorias = [], filters = {}, flash = {} }) {
    // Alert state
    const [alert, setAlert] = useState({ message: '', type: 'success' });

    // Local filters state
    const [localFilters, setLocalFilters] = useState({
        nombre_producto: filters.nombre_producto || '',
        id_categoria: filters.id_categoria || '',
        fecha_inicio: filters.fecha_inicio || '',
        fecha_fin: filters.fecha_fin || '',
        stock: filters.stock || '',
        estado: filters.estado || '',
    });

    // Sync filters with props
    useEffect(() => {
        setLocalFilters({
            nombre_producto: filters.nombre_producto || '',
            id_categoria: filters.id_categoria || '',
            fecha_inicio: filters.fecha_inicio || '',
            fecha_fin: filters.fecha_fin || '',
            stock: filters.stock || '',
            estado: filters.estado || '',
        });
    }, [filters]);

    // Capture backend flash messages
    useEffect(() => {
        if (flash?.success) {
            setAlert({ message: flash.success, type: 'success' });
        } else if (flash?.error) {
            setAlert({ message: flash.error, type: 'error' });
        }
    }, [flash]);

    // Modal state for Product (Create/Edit)
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'

    // Form for Category
    const {
        data: catData,
        setData: setCatData,
        post: postCat,
        reset: resetCat,
        errors: catBackendErrors,
        processing: catProcessing,
    } = useForm({
        nombre_categoria: '',
    });

    // Local client validation errors for Category
    const [catClientErrors, setCatClientErrors] = useState({});

    // Form for Product
    const {
        data: prodData,
        setData: setProdData,
        post: postProd,
        put: putProd,
        delete: deleteProd,
        reset: resetProd,
        errors: prodBackendErrors,
        processing: prodProcessing,
        clearErrors: clearProdErrors,
    } = useForm({
        id: '',
        nombre_producto: '',
        precio: '',
        id_categoria: '',
        stock: '',
        estado: 'Activo',
    });

    // Local client validation errors for Product
    const [prodClientErrors, setProdClientErrors] = useState({});

    // Apply filters with Inertia
    const applyFilters = (updatedFilters) => {
        router.get('/', updatedFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleFilterChange = (key, value) => {
        const updated = { ...localFilters, [key]: value };
        setLocalFilters(updated);
        applyFilters(updated);
    };

    const handleClearFilters = () => {
        const cleared = {
            nombre_producto: '',
            id_categoria: '',
            fecha_inicio: '',
            fecha_fin: '',
            stock: '',
            estado: '',
        };
        setLocalFilters(cleared);
        applyFilters(cleared);
        setAlert({ message: 'Filtros restablecidos.', type: 'success' });
    };

    // Category store
    const handleCategorySubmit = (e) => {
        e.preventDefault();
        setCatClientErrors({});

        // Frontend validation
        if (!catData.nombre_categoria.trim()) {
            setCatClientErrors({ nombre_categoria: 'El nombre de la categoría es obligatorio.' });
            setAlert({ message: 'Error de validación en categoría.', type: 'error' });
            return;
        }

        postCat(route('categorias.store'), {
            onSuccess: () => {
                resetCat();
                setAlert({ message: 'Categoría creada con éxito.', type: 'success' });
            },
            onError: () => {
                setAlert({ message: 'Error al crear la categoría.', type: 'error' });
            }
        });
    };

    // Open Product Modal (Create)
    const openCreateProductModal = () => {
        clearProdErrors();
        setProdClientErrors({});
        resetProd();
        setModalMode('create');
        setIsProductModalOpen(true);
    };

    // Open Product Modal (Edit)
    const openEditProductModal = (product) => {
        clearProdErrors();
        setProdClientErrors({});
        setProdData({
            id: product.id,
            nombre_producto: product.nombre_producto,
            precio: product.precio,
            id_categoria: product.id_categoria,
            stock: product.stock,
            estado: product.estado || 'Activo',
        });
        setModalMode('edit');
        setIsProductModalOpen(true);
    };

    // Product store or update
    const handleProductSubmit = (e) => {
        e.preventDefault();
        setProdClientErrors({});

        // Frontend validation (all fields mandatory)
        const errors = {};
        if (!prodData.nombre_producto.trim()) {
            errors.nombre_producto = 'El nombre del producto es obligatorio.';
        }
        if (prodData.precio === '' || prodData.precio === null) {
            errors.precio = 'El precio es obligatorio.';
        } else if (isNaN(prodData.precio) || parseFloat(prodData.precio) < 0) {
            errors.precio = 'El precio debe ser un número positivo.';
        }
        if (!prodData.id_categoria) {
            errors.id_categoria = 'Debe seleccionar una categoría.';
        }
        if (prodData.stock === '' || prodData.stock === null) {
            errors.stock = 'El stock es obligatorio.';
        } else if (isNaN(prodData.stock) || parseInt(prodData.stock) < 0) {
            errors.stock = 'El stock debe ser un número entero no negativo.';
        }
        if (!prodData.estado) {
            errors.estado = 'Debe seleccionar un estado.';
        }

        if (Object.keys(errors).length > 0) {
            setProdClientErrors(errors);
            setAlert({ message: 'Por favor complete todos los campos obligatorios.', type: 'error' });
            return;
        }

        if (modalMode === 'create') {
            postProd(route('productos.store'), {
                onSuccess: () => {
                    setIsProductModalOpen(false);
                    resetProd();
                    setAlert({ message: 'Producto registrado con éxito.', type: 'success' });
                },
                onError: () => {
                    setAlert({ message: 'Error de validación en el servidor.', type: 'error' });
                }
            });
        } else {
            putProd(route('productos.update', prodData.id), {
                onSuccess: () => {
                    setIsProductModalOpen(false);
                    resetProd();
                    setAlert({ message: 'Producto actualizado con éxito.', type: 'success' });
                },
                onError: () => {
                    setAlert({ message: 'Error de validación en el servidor.', type: 'error' });
                }
            });
        }
    };

    // Product delete
    const handleDeleteProduct = (productId) => {
        if (confirm('¿Está seguro de eliminar este producto?')) {
            router.delete(route('productos.destroy', productId), {
                onSuccess: () => {
                    setAlert({ message: 'Producto eliminado con éxito.', type: 'success' });
                },
                onError: () => {
                    setAlert({ message: 'Error al eliminar el producto.', type: 'error' });
                }
            });
        }
    };

    // Helper to format currency in Paraguayan Guaraníes (PYG)
    const formatCurrency = (value) => {
        const formatted = new Intl.NumberFormat('es-PY', {
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
        return `Gs. ${formatted}`;
    };

    // Merge validation errors from client and backend
    const getProductError = (field) => {
        return prodClientErrors[field] || prodBackendErrors[field];
    };

    const getCategoryError = (field) => {
        return catClientErrors[field] || catBackendErrors[field];
    };

    return (
        <div className="min-h-screen bg-[#FDFCFB] text-slate-800 font-sans selection:bg-[#7D1B2D]/10 selection:text-[#7D1B2D] pb-12 transition-colors duration-200">
            <Head title="Gestión de Inventario - Productos y Categorías" />

            {/* Custom Modern Minimalist Header */}
            <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-30 shadow-sm shadow-slate-100/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#7D1B2D] flex items-center justify-center shadow-md shadow-[#7D1B2D]/10">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-[#7D1B2D] leading-none tracking-tight">
                                Gestión de Inventario
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="hidden sm:flex space-x-3 text-xs font-semibold text-slate-650">
                            <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/60">
                                Categorías: <span className="text-[#7D1B2D] font-bold">{categorias.length}</span>
                            </div>
                            <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/60">
                                Productos: <span className="text-[#7D1B2D] font-bold">{productos.length}</span>
                            </div>
                        </div>
                        <button
                            onClick={openCreateProductModal}
                            className="inline-flex items-center space-x-2 bg-[#7D1B2D] hover:bg-[#681423] text-white font-semibold text-sm px-4.5 py-2.5 rounded-xl shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all duration-150"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Registrar Producto</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Main grid: 3-column sidebar and 9-column main pane */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
                    
                    {/* Left Sidebar Pane: Category Creator */}
                    <section className="lg:col-span-3 space-y-6">
                        
                        {/* Category Creator Form */}
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50">
                            <h3 className="text-sm font-bold text-slate-700 tracking-wide uppercase mb-4 flex items-center space-x-2">
                                <svg className="w-4 h-4 text-[#7D1B2D]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                <span>Crear Categoría</span>
                            </h3>

                            <form onSubmit={handleCategorySubmit} className="space-y-3.5">
                                <div>
                                    <input
                                        type="text"
                                        value={catData.nombre_categoria}
                                        onChange={(e) => setCatData('nombre_categoria', e.target.value)}
                                        placeholder="Ej. Electrónica, Hogar..."
                                        className={`w-full text-xs bg-slate-50 border rounded-xl px-3 py-2 text-slate-805 placeholder-slate-455 focus:outline-none focus:ring-1 transition-colors ${
                                            getCategoryError('nombre_categoria')
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                                : 'border-slate-200 focus:border-[#7D1B2D] focus:ring-[#7D1B2D]'
                                        }`}
                                    />
                                    {getCategoryError('nombre_categoria') && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-red-650">
                                            {getCategoryError('nombre_categoria')}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={catProcessing}
                                    className="w-full bg-[#7D1B2D]/5 hover:bg-[#7D1B2D] text-[#7D1B2D] hover:text-white font-semibold text-xs py-2.5 px-4 rounded-xl border border-[#7D1B2D]/20 hover:border-transparent transition-all duration-150"
                                >
                                    {catProcessing ? 'Procesando...' : '+ Crear Categoría'}
                                </button>
                            </form>

                            {/* Small category list */}
                            <div className="mt-6">
                                <h4 className="text-xs font-bold text-slate-550 uppercase tracking-wider mb-2.5">Categorías Registradas</h4>
                                {categorias.length === 0 ? (
                                    <p className="text-xs text-slate-400 italic">No hay categorías registradas.</p>
                                ) : (
                                    <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl p-2 bg-slate-50/50">
                                        {categorias.map((cat) => (
                                            <div key={cat.id} className="py-2 flex justify-between items-center text-xs px-1">
                                                <span className="text-slate-700 font-medium">{cat.nombre_categoria}</span>
                                                <span className="bg-white text-slate-500 font-bold px-2 py-0.5 rounded-lg border border-slate-200 text-[10px]">
                                                    {cat.productos_count}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                    </section>

                    {/* Right Main Pane: Filters and Products Table */}
                    <section className="lg:col-span-9 space-y-5">
                        
                        {/* Dynamic Real-Time Filters above the table */}
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-bold text-slate-700 tracking-wide uppercase flex items-center space-x-2">
                                    <svg className="w-4 h-4 text-[#7D1B2D]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 8.293A1 1 0 013 7.586V4z" />
                                    </svg>
                                    <span>Filtros de Búsqueda</span>
                                </h3>
                                <button
                                    onClick={handleClearFilters}
                                    className="text-xs font-semibold text-[#7D1B2D] hover:underline transition-all"
                                >
                                    Limpiar filtros
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {/* Search Name */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Nombre del Producto</label>
                                    <input
                                        type="text"
                                        value={localFilters.nombre_producto}
                                        onChange={(e) => handleFilterChange('nombre_producto', e.target.value)}
                                        placeholder="Buscar..."
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 placeholder-slate-400 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] transition-colors"
                                    />
                                </div>

                                {/* Category Select */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Categoría</label>
                                    <select
                                        value={localFilters.id_categoria}
                                        onChange={(e) => handleFilterChange('id_categoria', e.target.value)}
                                        disabled={categorias.length === 0}
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <option value="">Todas las categorías</option>
                                        {categorias.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.nombre_categoria} ({cat.productos_count})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Stock Filter */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Nivel de Stock</label>
                                    <select
                                        value={localFilters.stock}
                                        onChange={(e) => handleFilterChange('stock', e.target.value)}
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] transition-colors"
                                    >
                                        <option value="">Todos los niveles</option>
                                        <option value="instock">En stock (5 o más)</option>
                                        <option value="low">Stock bajo (1 a 4)</option>
                                        <option value="out">Sin stock (0)</option>
                                    </select>
                                </div>

                                {/* Status Filter */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Estado</label>
                                    <select
                                        value={localFilters.estado}
                                        onChange={(e) => handleFilterChange('estado', e.target.value)}
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] transition-colors"
                                    >
                                        <option value="">Todos los estados</option>
                                        <option value="Activo">Activo</option>
                                        <option value="Inactivo">Inactivo</option>
                                    </select>
                                </div>

                                {/* Date Ranges */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Fecha Inicio</label>
                                    <input
                                        type="date"
                                        value={localFilters.fecha_inicio}
                                        onChange={(e) => handleFilterChange('fecha_inicio', e.target.value)}
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Fecha Fin</label>
                                    <input
                                        type="date"
                                        value={localFilters.fecha_fin}
                                        onChange={(e) => handleFilterChange('fecha_fin', e.target.value)}
                                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-808 focus:outline-none focus:border-[#7D1B2D] focus:ring-1 focus:ring-[#7D1B2D] transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table / List Container */}
                        <div className="bg-white border border-slate-200/85 rounded-2xl overflow-hidden shadow-sm shadow-slate-100/50">
                            
                            {/* Desktop View Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-semibold text-xs tracking-wider uppercase">
                                            <th className="py-4 px-5">Producto</th>
                                            <th className="py-4 px-5">Categoría</th>
                                            <th className="py-4 px-5">Precio</th>
                                            <th className="py-4 px-5">Stock</th>
                                            <th className="py-4 px-5">Estado</th>
                                            <th className="py-4 px-5">Fecha Carga</th>
                                            <th className="py-4 px-5 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {productos.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="py-14 text-center text-slate-400 italic text-sm">
                                                    No se encontraron productos que coincidan con los criterios.
                                                </td>
                                            </tr>
                                        ) : (
                                            productos.map((prod) => {
                                                const catCount = prod.categoria?.productos_count || 0;
                                                const catName = prod.categoria?.nombre_categoria || 'Sin Categoría';
                                                
                                                return (
                                                    <tr key={prod.id} className="hover:bg-slate-50/45 transition-colors group">
                                                        <td className="py-4 px-5">
                                                            <div className="font-semibold text-slate-900 group-hover:text-[#7D1B2D] transition-colors">
                                                                {prod.nombre_producto}
                                                            </div>
                                                            <span className="text-[10px] text-slate-400 font-medium">ID: {prod.id}</span>
                                                        </td>
                                                        <td className="py-4 px-5">
                                                            <span className="inline-flex items-center text-xs font-semibold text-[#7D1B2D] bg-[#7D1B2D]/5 border border-[#7D1B2D]/12 rounded-lg px-2.5 py-1">
                                                                {catName} ({catCount})
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-5 font-mono text-sm text-[#7D1B2D] font-bold">
                                                            {formatCurrency(prod.precio)}
                                                        </td>
                                                        <td className="py-4 px-5">
                                                            {prod.stock === 0 ? (
                                                                <span className="text-[11px] font-bold bg-rose-50 border border-rose-100 text-rose-600 px-2.5 py-0.5 rounded-full">
                                                                    Agotado
                                                                </span>
                                                            ) : prod.stock < 5 ? (
                                                                <span className="text-[11px] font-bold bg-amber-50 border border-amber-100 text-amber-600 px-2.5 py-0.5 rounded-full">
                                                                    {prod.stock} bajo
                                                                </span>
                                                            ) : (
                                                                <span className="text-[11px] font-bold bg-emerald-50 border border-emerald-100 text-emerald-600 px-2.5 py-0.5 rounded-full">
                                                                    {prod.stock} uds.
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-4 px-5">
                                                            <span className="inline-flex items-center">
                                                                <span className={`w-2 h-2 rounded-full ${prod.estado === 'Activo' ? 'bg-emerald-500 shadow-sm shadow-emerald-500/30' : 'bg-slate-400'}`}></span>
                                                                <span className="ml-2 text-xs text-slate-650 font-medium">{prod.estado}</span>
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-5 text-xs text-slate-500 font-medium">
                                                            {new Date(prod.created_at).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-4 px-5 text-right">
                                                            <div className="flex items-center justify-end space-x-2">
                                                                <button
                                                                    onClick={() => openEditProductModal(prod)}
                                                                    className="p-2 hover:bg-slate-50 border border-slate-200 hover:border-slate-350 rounded-xl text-slate-700 hover:text-[#7D1B2D] transition-all bg-white shadow-sm"
                                                                    title="Editar producto"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteProduct(prod.id)}
                                                                    className="p-2 hover:bg-rose-50/50 border border-slate-200 hover:border-rose-200 rounded-xl text-slate-700 hover:text-rose-650 transition-all bg-white shadow-sm"
                                                                    title="Eliminar producto"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile View Cards - Grid Layout (Required) */}
                            <div className="md:hidden p-4 space-y-4">
                                {productos.length === 0 ? (
                                    <div className="py-10 text-center text-slate-400 italic text-sm">
                                        No se encontraron productos.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4">
                                        {productos.map((prod) => {
                                            const catCount = prod.categoria?.productos_count || 0;
                                            const catName = prod.categoria?.nombre_categoria || 'Sin Categoría';

                                            return (
                                                <div key={prod.id} className="bg-[#FCFBF9] border border-slate-200/90 rounded-xl p-4.5 space-y-3.5 shadow-sm">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-bold text-slate-800 text-base">{prod.nombre_producto}</h4>
                                                            <span className="text-[10px] text-slate-400 font-medium block">ID: {prod.id}</span>
                                                        </div>
                                                        <span className="text-xs font-semibold text-[#7D1B2D] bg-[#7D1B2D]/5 border border-[#7D1B2D]/12 rounded-lg px-2.5 py-0.5">
                                                            {catName} ({catCount})
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3 text-xs py-2.5 border-y border-slate-100">
                                                        <div>
                                                            <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider mb-0.5">PRECIO</span>
                                                            <span className="text-[#7D1B2D] font-bold text-sm font-mono">{formatCurrency(prod.precio)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider mb-0.5">STOCK</span>
                                                            {prod.stock === 0 ? (
                                                                <span className="text-rose-600 font-bold text-[11px]">Agotado</span>
                                                            ) : prod.stock < 5 ? (
                                                                <span className="text-amber-600 font-bold text-[11px]">{prod.stock} bajo</span>
                                                            ) : (
                                                                <span className="text-emerald-600 font-bold text-[11px]">{prod.stock} uds.</span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider mb-0.5">ESTADO</span>
                                                            <span className="inline-flex items-center space-x-1.5">
                                                                <span className={`w-1.5 h-1.5 rounded-full ${prod.estado === 'Activo' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                                                                <span className="text-slate-650 font-medium text-[11px]">{prod.estado}</span>
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider mb-0.5">FECHA CARGA</span>
                                                            <span className="text-slate-650 font-medium text-[11px]">{new Date(prod.created_at).toLocaleDateString()}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-end space-x-2.5 pt-1">
                                                        <button
                                                            onClick={() => openEditProductModal(prod)}
                                                            className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-350 p-2 rounded-lg transition-all"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                            <span>Editar</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteProduct(prod.id)}
                                                            className="flex items-center space-x-1.5 text-xs font-semibold text-rose-600 bg-white border border-slate-200 hover:border-rose-250 p-2 rounded-lg transition-all"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                            <span>Eliminar</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                        </div>
                    </section>
                </div>
            </main>

            {/* Slider Alert Component for success/errors (Slide-in from left) */}
            <SlideAlert
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ message: '', type: 'success' })}
            />

            {/* Product Modal Overlay (Create/Edit Form) */}
            {isProductModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity">
                    <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl p-6 md:p-8 transform scale-100 transition-transform">
                        
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                            <h3 className="text-lg font-bold text-slate-800">
                                {modalMode === 'create' ? 'Registrar Producto' : 'Editar Producto'}
                            </h3>
                            <button
                                onClick={() => setIsProductModalOpen(false)}
                                className="text-slate-400 hover:text-slate-655 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {categorias.length === 0 && (
                            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold flex items-center space-x-2">
                                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <span>Atención: No hay categorías registradas. Debe crear al menos una categoría en el panel lateral antes de poder registrar productos.</span>
                            </div>
                        )}

                        <form onSubmit={handleProductSubmit} className="space-y-4">
                            
                            {/* Product Name */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                    Nombre del Producto <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={prodData.nombre_producto}
                                    onChange={(e) => setProdData('nombre_producto', e.target.value)}
                                    placeholder="Ej. Smart TV 55 pulgadas"
                                    className={`w-full text-sm bg-slate-50 border rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                                        getProductError('nombre_producto')
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                            : 'border-slate-200 focus:border-[#7D1B2D] focus:ring-[#7D1B2D]'
                                    }`}
                                />
                                {getProductError('nombre_producto') && (
                                    <p className="mt-1.5 text-xs font-semibold text-red-650">
                                        {getProductError('nombre_producto')}
                                    </p>
                                )}
                            </div>

                            {/* Category Select - MUST BE DISABLED IF NO CATEGORIES */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                    Categoría <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={prodData.id_categoria}
                                    onChange={(e) => setProdData('id_categoria', e.target.value)}
                                    disabled={categorias.length === 0}
                                    className={`w-full text-sm bg-slate-50 border rounded-xl px-4 py-2.5 text-slate-805 focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                                        getProductError('id_categoria')
                                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                            : 'border-slate-200 focus:border-[#7D1B2D] focus:ring-[#7D1B2D]'
                                    }`}
                                >
                                    <option value="">
                                        {categorias.length === 0
                                            ? '⚠️ Registre una categoría primero'
                                            : 'Seleccione una categoría...'}
                                    </option>
                                    {categorias.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.nombre_categoria}
                                        </option>
                                    ))}
                                </select>
                                {getProductError('id_categoria') && (
                                    <p className="mt-1.5 text-xs font-semibold text-red-650">
                                        {getProductError('id_categoria')}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Price */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                        Precio <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="1"
                                        min="0"
                                        value={prodData.precio}
                                        onChange={(e) => setProdData('precio', e.target.value)}
                                        placeholder="0"
                                        className={`w-full text-sm bg-slate-50 border rounded-xl px-4 py-2.5 text-slate-808 placeholder-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                                            getProductError('precio')
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-555'
                                                : 'border-slate-200 focus:border-[#7D1B2D] focus:ring-[#7D1B2D]'
                                        }`}
                                    />
                                    {getProductError('precio') && (
                                        <p className="mt-1.5 text-xs font-semibold text-red-655">
                                            {getProductError('precio')}
                                        </p>
                                    )}
                                </div>

                                {/* Stock */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                        Stock <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={prodData.stock}
                                        onChange={(e) => setProdData('stock', e.target.value)}
                                        placeholder="0"
                                        className={`w-full text-sm bg-slate-50 border rounded-xl px-4 py-2.5 text-slate-808 placeholder-slate-400 focus:outline-none focus:ring-1 transition-colors ${
                                            getProductError('stock')
                                                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                                : 'border-slate-200 focus:border-[#7D1B2D] focus:ring-[#7D1B2D]'
                                        }`}
                                    />
                                    {getProductError('stock') && (
                                        <p className="mt-1.5 text-xs font-semibold text-red-650">
                                            {getProductError('stock')}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                    Estado <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex items-center space-x-6 mt-1">
                                    <label className="inline-flex items-center text-sm font-semibold text-slate-650 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="estado"
                                            value="Activo"
                                            checked={prodData.estado === 'Activo'}
                                            onChange={(e) => setProdData('estado', e.target.value)}
                                            className="w-4 h-4 text-[#7D1B2D] bg-slate-50 border-slate-350 focus:ring-[#7D1B2D] focus:ring-offset-white"
                                        />
                                        <span className="ml-2">Activo</span>
                                    </label>
                                    <label className="inline-flex items-center text-sm font-semibold text-slate-650 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="estado"
                                            value="Inactivo"
                                            checked={prodData.estado === 'Inactivo'}
                                            onChange={(e) => setProdData('estado', e.target.value)}
                                            className="w-4 h-4 text-[#7D1B2D] bg-slate-50 border-slate-350 focus:ring-[#7D1B2D] focus:ring-offset-white"
                                        />
                                        <span className="ml-2">Inactivo</span>
                                    </label>
                                </div>
                                {getProductError('estado') && (
                                    <p className="mt-1.5 text-xs font-semibold text-red-650">
                                        {getProductError('estado')}
                                    </p>
                                )}
                            </div>

                            {/* Submit & Cancel Buttons */}
                            <div className="flex justify-end space-x-3 pt-5 border-t border-slate-100 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsProductModalOpen(false)}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={prodProcessing}
                                    className="px-5 py-2.5 bg-[#7D1B2D] hover:bg-[#681423] text-white font-semibold text-sm rounded-xl shadow-sm transition-all"
                                >
                                    {prodProcessing ? 'Guardando...' : modalMode === 'create' ? 'Registrar' : 'Actualizar'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
