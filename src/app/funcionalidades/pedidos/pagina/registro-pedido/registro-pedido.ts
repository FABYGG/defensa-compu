import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Producto } from '../../../productos/models/producto';
import { Pedido } from '../../models/pedido';

import { ProductoService } from '../../../productos/servicios/producto.service';
import { PedidoService } from '../../../../servicios/pedido.service';

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  selector: 'app-registro-pedido',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './registro-pedido.html',
  styleUrl: './registro-pedido.css'
})
export class RegistroPedido implements OnInit {

  private productoService = inject(ProductoService);
  private pedidoService = inject(PedidoService);

  // Todo lo que cambia después de un await usa signals,
  // así la pantalla se actualiza sin zone.js.
  cliente = signal('');
  productos = signal<Producto[]>([]);
  productoSeleccionadoId = signal<number | null>(null);
  cantidad = signal(1);
  carrito = signal<ItemCarrito[]>([]);

  cargando = signal(false);
  guardando = signal(false);

  mensajeError = signal('');
  mensajeExito = signal('');
  pedidoRegistrado = signal<Pedido | undefined>(undefined);

  // Control de validaciones visibles
  clienteTocado = signal(false);
  intentoRegistrar = signal(false);
  intentoAgregar = signal(false);

  // Unidades todavía disponibles del producto elegido
  // (stock menos lo que ya está en el carrito)
  disponibleSeleccionado = computed(() => {

    const id = this.productoSeleccionadoId();
    const producto = this.productos().find(p => p.id === id);

    if (!producto) {
      return 0;
    }

    const enCarrito =
      this.carrito().find(item => item.producto.id === producto.id)?.cantidad ?? 0;

    return producto.stock - enCarrito;

  });

  // Mensajes que indican qué debe corregirse
  errorCliente = computed(() => {

    const nombre = this.cliente().trim();

    if (!nombre) {
      return 'El nombre del cliente es obligatorio.';
    }

    if (nombre.length < 3) {
      return 'El nombre debe tener al menos 3 caracteres.';
    }

    return '';

  });

  errorProducto = computed(() =>
    this.productoSeleccionadoId() === null ? 'Seleccione un producto.' : ''
  );

  errorCantidad = computed(() => {

    const cantidad = Number(this.cantidad());

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      return 'La cantidad debe ser un número entero mayor a 0.';
    }

    if (this.productoSeleccionadoId() !== null && cantidad > this.disponibleSeleccionado()) {
      return `Solo hay ${this.disponibleSeleccionado()} unidades disponibles de este producto.`;
    }

    return '';

  });

  errorCarrito = computed(() =>
    this.carrito().length === 0 ? 'Agregue al menos un producto al pedido.' : ''
  );

  total = computed(() =>
    this.carrito().reduce(
      (suma, item) => suma + item.producto.precio * item.cantidad,
      0
    )
  );

  cantidadTotal = computed(() =>
    this.carrito().reduce((suma, item) => suma + item.cantidad, 0)
  );

  ngOnInit(): void {
    this.cargarProductos();
  }

  // Cargar productos desde IndexedDB
  async cargarProductos(): Promise<void> {

    this.cargando.set(true);

    try {

      this.productos.set(await this.productoService.obtenerProductos());

    } catch (error) {

      console.error(error);
      this.mensajeError.set('No se pudieron cargar los productos.');

    } finally {

      this.cargando.set(false);

    }

  }

  // Agregar producto al carrito
  agregarProducto(): void {

    this.mensajeError.set('');
    this.mensajeExito.set('');
    this.intentoAgregar.set(true);

    if (this.errorProducto() || this.errorCantidad()) {
      return;
    }

    const producto = this.productos().find(
      p => p.id === this.productoSeleccionadoId()
    )!;

    const cantidad = Number(this.cantidad());

    const existente = this.carrito().find(item => item.producto.id === producto.id);

    if (existente) {

      this.carrito.update(items =>
        items.map(item =>
          item.producto.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        )
      );

    } else {

      this.carrito.update(items => [...items, { producto, cantidad }]);

    }

    this.productoSeleccionadoId.set(null);
    this.cantidad.set(1);
    this.intentoAgregar.set(false);

  }

  // Eliminar producto del carrito
  eliminarProducto(productoId: number): void {
    this.carrito.update(items =>
      items.filter(item => item.producto.id !== productoId)
    );
  }

  // Registrar pedido
  async registrarPedido(): Promise<void> {

    if (this.guardando()) {
      return;
    }

    this.mensajeError.set('');
    this.mensajeExito.set('');

    this.intentoRegistrar.set(true);

    // No se guarda ninguna operación inválida
    if (this.errorCliente() || this.errorCarrito()) {
      return;
    }

    this.guardando.set(true);

    try {

      const pedido = await this.pedidoService.registrarPedido(
        this.cliente(),
        this.carrito().map(item => ({
          productoId: item.producto.id,
          cantidad: item.cantidad
        }))
      );

      this.pedidoRegistrado.set(pedido);

      this.mensajeExito.set(`¡Pedido N.º ${pedido.id} registrado correctamente!`);

      // Limpiar formulario
      this.cliente.set('');
      this.carrito.set([]);
      this.productoSeleccionadoId.set(null);
      this.cantidad.set(1);
      this.clienteTocado.set(false);
      this.intentoRegistrar.set(false);
      this.intentoAgregar.set(false);

    } catch (error) {

      this.mensajeError.set(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al registrar el pedido.'
      );

    } finally {

      this.guardando.set(false);

    }

    // Actualizar el inventario mostrado
    await this.cargarProductos();

  }

}
