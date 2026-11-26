import { Injectable } from '@angular/core';

import {
  Pedido,
  DetallePedido
} from '../funcionalidades/pedidos/models/pedido';

import { Producto } from '../funcionalidades/productos/models/producto';

import { IndexedDBService } from './indexed-db.service';


@Injectable({
  providedIn: 'root'
})

export class PedidoService {

  constructor(
    private indexedDB: IndexedDBService
  ) {}


  // =====================================
  // REGISTRAR UN NUEVO PEDIDO
  // =====================================

  async registrarPedido(
    cliente: string,
    productosSolicitados: {
      productoId: number;
      cantidad: number;
    }[]
  ): Promise<Pedido> {

    if (!cliente.trim()) {

      throw new Error('Debe ingresar el nombre del cliente.');

    }

    if (!productosSolicitados.length) {

      throw new Error('Debe agregar al menos un producto.');

    }


    // Comprobar cantidades

    for (const item of productosSolicitados) {

      if (
        !Number.isInteger(item.cantidad) ||
        item.cantidad <= 0
      ) {

        throw new Error('Las cantidades deben ser números enteros positivos.');

      }

    }


    // Unificar productos repetidos

    const cantidades = new Map<number, number>();

    productosSolicitados.forEach(item => {

      const cantidadActual = cantidades.get(item.productoId) || 0;

      cantidades.set(
        item.productoId,
        cantidadActual + item.cantidad
      );

    });


    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        ['productos', 'pedidos'],
        'readwrite'
      );

      const almacenProductos = transaccion.objectStore('productos');

      const almacenPedidos = transaccion.objectStore('pedidos');

      const productosEncontrados = new Map<number, Producto>();

      let pendientes = cantidades.size;

      let errorValidacion: Error | null = null;

      let pedidoGuardado: Pedido | null = null;


      transaccion.oncomplete = () => {

        if (pedidoGuardado) {

          resolve(pedidoGuardado);

        } else {

          reject(new Error('No se pudo registrar el pedido.'));

        }

      };


      transaccion.onabort = () => {

        reject(
          errorValidacion ||
          transaccion.error ||
          new Error('La operación fue cancelada.')
        );

      };


      transaccion.onerror = () => {

        reject(transaccion.error);

      };


      // Consultar cada producto solicitado

      cantidades.forEach((cantidad, productoId) => {

        const solicitud = almacenProductos.get(productoId);

        solicitud.onsuccess = () => {

          const producto = solicitud.result as Producto | undefined;


          if (!producto) {

            errorValidacion = new Error(
              `El producto con ID ${productoId} no existe.`
            );

            transaccion.abort();

            return;

          }


          if (producto.stock < cantidad) {

            errorValidacion = new Error(
              `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}.`
            );

            transaccion.abort();

            return;

          }


          productosEncontrados.set(productoId, producto);

          pendientes--;


          // Cuando todos los productos fueron comprobados

          if (pendientes === 0) {

            const detalles: DetallePedido[] = [];

            let total = 0;


            cantidades.forEach((cantidadProducto, id) => {

              const productoActual = productosEncontrados.get(id)!;

              const subtotal = productoActual.precio * cantidadProducto;

              total += subtotal;


              detalles.push({

                productoId: productoActual.id,

                nombreProducto: productoActual.nombre,

                precioUnitario: productoActual.precio,

                cantidad: cantidadProducto,

                subtotal: subtotal

              });


              // Descontar las unidades del inventario

              almacenProductos.put({

                ...productoActual,

                stock: productoActual.stock - cantidadProducto

              });

            });


            // Crear el pedido

            const nuevoPedido: Omit<Pedido, 'id'> = {

              cliente: cliente.trim(),

              fecha: new Date(),

              productos: detalles,

              total: total,

              estado: 'Pendiente'

            };


            const guardar = almacenPedidos.add(nuevoPedido);

            guardar.onsuccess = () => {

              pedidoGuardado = {

                ...nuevoPedido,

                id: Number(guardar.result)

              };

            };

          }

        };


        solicitud.onerror = () => {

          errorValidacion = new Error(
            'No se pudo consultar un producto.'
          );

          transaccion.abort();

        };

      });

    });

  }



  // =====================================
  // OBTENER TODOS LOS PEDIDOS
  // =====================================

  async obtenerPedidos(): Promise<Pedido[]> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'pedidos',
        'readonly'
      );

      const almacen = transaccion.objectStore('pedidos');

      const solicitud = almacen.getAll();

      solicitud.onsuccess = () => {

        const pedidos = solicitud.result as Pedido[];

        pedidos.sort((a, b) => {

          return new Date(b.fecha).getTime() -
                 new Date(a.fecha).getTime();

        });

        resolve(pedidos);

      };

      solicitud.onerror = () => {

        reject(solicitud.error);

      };

    });

  }



  // =====================================
  // OBTENER UN PEDIDO POR ID
  // =====================================

  async obtenerPedidoPorId(
    id: number
  ): Promise<Pedido | undefined> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'pedidos',
        'readonly'
      );

      const almacen = transaccion.objectStore('pedidos');

      const solicitud = almacen.get(id);

      solicitud.onsuccess = () => {

        resolve(solicitud.result as Pedido | undefined);

      };

      solicitud.onerror = () => {

        reject(solicitud.error);

      };

    });

  }



  // =====================================
  // CANCELAR UN PEDIDO
  // =====================================

  async cancelarPedido(id: number): Promise<void> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        ['productos', 'pedidos'],
        'readwrite'
      );

      const almacenProductos = transaccion.objectStore('productos');

      const almacenPedidos = transaccion.objectStore('pedidos');

      let errorValidacion: Error | null = null;


      transaccion.oncomplete = () => {

        resolve();

      };


      transaccion.onabort = () => {

        reject(
          errorValidacion ||
          transaccion.error ||
          new Error('No se pudo cancelar el pedido.')
        );

      };


      transaccion.onerror = () => {

        reject(transaccion.error);

      };


      const solicitud = almacenPedidos.get(id);


      solicitud.onsuccess = () => {

        const pedido = solicitud.result as Pedido | undefined;


        if (!pedido) {

          errorValidacion = new Error(
            'El pedido no existe.'
          );

          transaccion.abort();

          return;

        }


        if (pedido.estado !== 'Pendiente') {

          errorValidacion = new Error(
            pedido.estado === 'Cancelado'
              ? 'Este pedido ya fue cancelado.'
              : 'Solo se pueden cancelar pedidos pendientes.'
          );

          transaccion.abort();

          return;

        }


        // Agrupar cantidades por producto

        const cantidades = new Map<number, number>();

        pedido.productos.forEach(detalle => {

          const actual = cantidades.get(detalle.productoId) || 0;

          cantidades.set(
            detalle.productoId,
            actual + detalle.cantidad
          );

        });


        const productosActualizados = new Map<number, Producto>();

        let pendientes = cantidades.size;


        cantidades.forEach((cantidad, productoId) => {

          const buscarProducto = almacenProductos.get(productoId);

          buscarProducto.onsuccess = () => {

            const producto = buscarProducto.result as Producto | undefined;


            if (!producto) {

              errorValidacion = new Error(
                `No se encontró el producto ${productoId} para recuperar el inventario.`
              );

              transaccion.abort();

              return;

            }


            productosActualizados.set(productoId, producto);

            pendientes--;


            if (pendientes === 0) {

              // Devolver las unidades al inventario

              cantidades.forEach((cantidadProducto, idProducto) => {

                const productoActual = productosActualizados.get(idProducto)!;

                almacenProductos.put({

                  ...productoActual,

                  stock: productoActual.stock + cantidadProducto

                });

              });


              // Actualizar el estado del pedido

              almacenPedidos.put({

                ...pedido,

                estado: 'Cancelado'

              });

            }

          };


          buscarProducto.onerror = () => {

            errorValidacion = new Error(
              'No se pudo consultar el inventario.'
            );

            transaccion.abort();

          };

        });

      };


      solicitud.onerror = () => {

        errorValidacion = new Error(
          'No se pudo consultar el pedido.'
        );

        transaccion.abort();

      };

    });

  }



  // =====================================
  // CONFIRMAR UN PEDIDO
  // =====================================

  async confirmarPedido(id: number): Promise<void> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'pedidos',
        'readwrite'
      );

      const almacen = transaccion.objectStore('pedidos');

      let errorValidacion: Error | null = null;


      transaccion.oncomplete = () => resolve();


      transaccion.onabort = () => {

        reject(
          errorValidacion ||
          transaccion.error
        );

      };


      transaccion.onerror = () => {

        reject(transaccion.error);

      };


      const solicitud = almacen.get(id);

      solicitud.onsuccess = () => {

        const pedido = solicitud.result as Pedido | undefined;


        if (!pedido) {

          errorValidacion = new Error('El pedido no existe.');

          transaccion.abort();

          return;

        }


        if (pedido.estado !== 'Pendiente') {

          errorValidacion = new Error(
            'Solo se pueden confirmar pedidos pendientes.'
          );

          transaccion.abort();

          return;

        }


        almacen.put({

          ...pedido,

          estado: 'Confirmado'

        });

      };

    });

  }

}