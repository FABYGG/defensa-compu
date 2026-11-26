import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';

import { Producto } from '../../models/producto';
import { ProductoService } from '../../servicios/producto.service';

import { ProductoIndividual } from '../../componente/producto-individual/producto-individual';

@Component({
  selector: 'app-lista-productos',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, ProductoIndividual],
  templateUrl: './lista-productos.html',
  styleUrl: './lista-productos.css'
})
export class ListaProductos implements OnInit {

  private productoService = inject(ProductoService);

  productos = signal<Producto[]>([]);

  categorias: string[] = ['Computadoras', 'Laptops', 'Monitores', 'Accesorios'];

  textoBusqueda = signal('');
  categoriaSeleccionada = signal('');

  productoSeleccionado = signal<Producto | null>(null);

  cargando = signal(true);
  error = signal('');

  // Búsqueda por texto y filtro por categoría funcionan juntos
  productosFiltrados = computed(() => {

    const texto = this.textoBusqueda().toLowerCase().trim();
    const categoria = this.categoriaSeleccionada();

    return this.productos().filter(producto => {

      const coincideTexto =
        producto.nombre.toLowerCase().includes(texto) ||
        producto.marca.toLowerCase().includes(texto);

      const coincideCategoria = !categoria || producto.categoria === categoria;

      return coincideTexto && coincideCategoria;

    });

  });

  ngOnInit(): void {
    this.cargarProductos();
  }

  async cargarProductos(): Promise<void> {

    try {

      this.cargando.set(true);
      this.productos.set(await this.productoService.obtenerProductos());

    } catch (error) {

      console.error('Error al cargar productos:', error);
      this.error.set('No se pudieron cargar los productos.');

    } finally {

      this.cargando.set(false);

    }

  }

  // Recibir producto seleccionado desde el componente hijo
  mostrarProducto(producto: Producto): void {
    this.productoSeleccionado.set(producto);
  }

  cerrarDetalle(): void {
    this.productoSeleccionado.set(null);
  }

  limpiarFiltros(): void {
    this.textoBusqueda.set('');
    this.categoriaSeleccionada.set('');
  }

}
