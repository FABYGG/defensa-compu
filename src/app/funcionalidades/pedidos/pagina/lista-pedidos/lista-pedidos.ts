import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { EstadoPedido, Pedido } from '../../models/pedido';
import { PedidoService } from '../../../../servicios/pedido.service';

@Component({
  selector: 'app-lista-pedidos',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './lista-pedidos.html',
  styleUrl: './lista-pedidos.css'
})
export class ListaPedidos implements OnInit {

  private pedidoService = inject(PedidoService);

  pedidos = signal<Pedido[]>([]);
  cargando = signal(true);
  error = signal('');

  // Filtro por estado ('' = todos)
  filtroEstado = signal<EstadoPedido | ''>('');

  estados: EstadoPedido[] = ['Pendiente', 'Confirmado', 'Cancelado'];

  // Pedidos que cumplen el filtro actual
  pedidosFiltrados = computed(() => {

    const estado = this.filtroEstado();

    return estado
      ? this.pedidos().filter(pedido => pedido.estado === estado)
      : this.pedidos();

  });

  ngOnInit(): void {
    this.cargarPedidos();
  }

  // Cargar historial de pedidos
  async cargarPedidos(): Promise<void> {

    this.cargando.set(true);
    this.error.set('');

    try {

      this.pedidos.set(await this.pedidoService.obtenerPedidos());

    } catch (error) {

      console.error('Error al cargar pedidos:', error);

      this.error.set('No se pudo cargar el historial de pedidos.');

    } finally {

      this.cargando.set(false);

    }

  }

  cambiarFiltro(valor: string): void {
    this.filtroEstado.set(valor as EstadoPedido | '');
  }

  // Obtener cantidad de productos de un pedido
  obtenerCantidadProductos(pedido: Pedido): number {

    return pedido.productos.reduce(
      (total, item) => total + item.cantidad,
      0
    );

  }

}
