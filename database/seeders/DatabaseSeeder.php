<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Sara Bogado',
            'email' => 'sara@example.com',
            'password' => bcrypt('password'),
        ]);

        // Seed Categorias
        $electronica = \App\Models\Categoria::create(['nombre_categoria' => 'Electrónica']);
        $ropa = \App\Models\Categoria::create(['nombre_categoria' => 'Ropa & Calzado']);
        $hogar = \App\Models\Categoria::create(['nombre_categoria' => 'Hogar & Jardín']);
        $libros = \App\Models\Categoria::create(['nombre_categoria' => 'Libros & Papelería']);

        // Seed Productos for Electrónica
        \App\Models\Producto::create([
            'nombre_producto' => 'Televisor Smart LED 55"',
            'precio' => 125000.00,
            'id_categoria' => $electronica->id,
            'stock' => 15,
            'estado' => 'Activo',
            'created_at' => now()->subDays(5),
        ]);

        \App\Models\Producto::create([
            'nombre_producto' => 'Auriculares Inalámbricos Bluetooth',
            'precio' => 15500.00,
            'id_categoria' => $electronica->id,
            'stock' => 3, // Low stock
            'estado' => 'Activo',
            'created_at' => now()->subDays(2),
        ]);

        \App\Models\Producto::create([
            'nombre_producto' => 'Smartphone Galaxy A54',
            'precio' => 240000.00,
            'id_categoria' => $electronica->id,
            'stock' => 0, // Out of stock
            'estado' => 'Inactivo',
            'created_at' => now()->subDays(10),
        ]);

        // Seed Productos for Ropa & Calzado
        \App\Models\Producto::create([
            'nombre_producto' => 'Zapatillas Deportivas Running',
            'precio' => 45000.00,
            'id_categoria' => $ropa->id,
            'stock' => 20,
            'estado' => 'Activo',
            'created_at' => now()->subDays(4),
        ]);

        \App\Models\Producto::create([
            'nombre_producto' => 'Camisa Formal Algodón Slim Fit',
            'precio' => 18000.00,
            'id_categoria' => $ropa->id,
            'stock' => 8,
            'estado' => 'Activo',
            'created_at' => now()->subDay(),
        ]);

        // Seed Productos for Hogar & Jardín
        \App\Models\Producto::create([
            'nombre_producto' => 'Juego de Herramientas 100 Piezas',
            'precio' => 32000.00,
            'id_categoria' => $hogar->id,
            'stock' => 5,
            'estado' => 'Activo',
            'created_at' => now()->subDays(15),
        ]);

        // Seed Productos for Libros & Papelería
        \App\Models\Producto::create([
            'nombre_producto' => 'Agenda Semanal 2026 de Cuero',
            'precio' => 7500.00,
            'id_categoria' => $libros->id,
            'stock' => 12,
            'estado' => 'Activo',
            'created_at' => now(),
        ]);
    }
}
