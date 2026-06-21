<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    /**
     * Store a newly created category in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nombre_categoria' => 'required|string|max:255|unique:categorias,nombre_categoria',
        ], [
            'nombre_categoria.required' => 'El nombre de la categoría es obligatorio.',
            'nombre_categoria.string' => 'El nombre de la categoría debe ser un texto.',
            'nombre_categoria.max' => 'El nombre de la categoría no puede superar los 255 caracteres.',
            'nombre_categoria.unique' => 'Esta categoría ya está registrada.',
        ]);

        Categoria::create([
            'nombre_categoria' => $request->nombre_categoria,
        ]);

        return redirect()->back()->with('success', 'Categoría creada exitosamente.');
    }
}
