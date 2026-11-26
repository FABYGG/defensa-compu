import { Component, OnInit, inject, signal } from '@angular/core';
import { NgClass, CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Pedido } from '../../models/pedido';
import { PedidoService } from '../../../../servicios/pedido.service';

@Component({
  selector: 'app-detalle-pedido',
  standalone: true,
  imports: [NgClass, CurrencyPipe, DatePipe, TitleCasePipe, RouterLink],
  templateUrl: './detalle-pedido.html',
  styleUrl: './detalle-pedido.css'
})
export class DetallePedido implements OnInit {

  private route = inject(ActivatedRoute);
  private pedidoService = inject(PedidoService);

  // Se usan signals para que la pantalla se actualice sola
  // después de cada operación asíncrona con IndexedDB.
  pedido = signal<Pedido | undefined>(undefined);
  cargando = signal(true);
  error = signal('');
  mensajeExito = signal('');
  procesando = signal(false);

  ngOnInit(): void {
    // Se escucha el parámetro :id para que la ruta funcione
    // al entrar directo, al recargar la página y al cambiar de pedido.
    this.route.paramMap.subscribe(params => {
      this.mensajeExito.set('');
      this.cargarPedido(params.get('id'));
    });
  }

  // Cargar información del pedido
  async cargarPedido(idTexto: string | null, mostrarCargando = true): Promise<void> {

    if (mostrarCargando) {
      this.cargando.set(true);
    }

    this.error.set('');

    const id = Number(idTexto);

    if (!idTexto || !Number.isInteger(id) || id <= 0) {
      this.pedido.set(undefined);
      this.error.set('El número de pedido no es válido.');
      this.cargando.set(false);
      return;
    }

    try {

      const pedido = await this.pedidoService.obtenerPedidoPorId(id);

      this.pedido.set(pedido);

      if (!pedido) {
        this.error.set(`No se encontró el pedido N.º ${id}.`);
      }

    } catch (error) {

      console.error('Error al consultar pedido:', error);

      this.pedido.set(undefined);
      this.error.set('No se pudo cargar la información del pedido.');

    } finally {

      this.cargando.set(false);

    }
  }

  // Cantidad total de unidades del pedido
  cantidadUnidades(pedido: Pedido): number {
    return pedido.productos.reduce((suma, item) => suma + item.cantidad, 0);
  }

  // Confirmar pedido (solo si está pendiente)
  async confirmarPedido(): Promise<void> {

    const pedido = this.pedido();

    if (!pedido?.id || pedido.estado !== 'Pendiente' || this.procesando()) {
      return;
    }

    this.procesando.set(true);
    this.error.set('');
    this.mensajeExito.set('');

    try {

      await this.pedidoService.confirmarPedido(pedido.id);

      await this.cargarPedido(String(pedido.id), false);

      this.mensajeExito.set('El pedido fue confirmado correctamente.');

    } catch (error) {

      console.error(error);

      this.error.set(
        error instanceof Error ? error.message : 'No se pudo confirmar el pedido.'
      );

      // Se vuelve a leer por si el estado cambió desde otra pestaña
      await this.cargarPedido(String(pedido.id), false);

    } finally {

      this.procesando.set(false);

    }
  }

  // Cancelar pedido (solo si está pendiente) y recuperar el stock
  async cancelarPedido(): Promise<void> {

    const pedido = this.pedido();

    if (!pedido?.id || pedido.estado !== 'Pendiente' || this.procesando()) {
      return;
    }

    const confirmar = window.confirm(
      '¿Estás seguro de que deseas cancelar este pedido? ' +
      'Los productos volverán al inventario.'
    );

    if (!confirmar) {
      return;
    }

    this.procesando.set(true);
    this.error.set('');
    this.mensajeExito.set('');

    try {

      await this.pedidoService.cancelarPedido(pedido.id);

      await this.cargarPedido(String(pedido.id), false);

      this.mensajeExito.set(
        `El pedido fue cancelado y se devolvieron ${this.cantidadUnidades(pedido)} unidades al inventario.`
      );

    } catch (error) {

      console.error(error);

      this.error.set(
        error instanceof Error ? error.message : 'No se pudo cancelar el pedido.'
      );

      await this.cargarPedido(String(pedido.id), false);

    } finally {

      this.procesando.set(false);

    }
  }

}
