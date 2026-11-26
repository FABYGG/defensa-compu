import { Injectable } from '@angular/core';

import { Producto } from '../funcionalidades/productos/models/producto';

import { IndexedDBService } from './indexed-db.service';


@Injectable({
  providedIn: 'root'
})

export class ProductoService {

  constructor(
    private indexedDB: IndexedDBService
  ) {}


  // Obtener todos los productos

  async obtenerProductos(): Promise<Producto[]> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'productos',
        'readonly'
      );

      const almacen = transaccion.objectStore('productos');

      const solicitud = almacen.getAll();

      solicitud.onsuccess = () => {

        resolve(solicitud.result as Producto[]);

      };

      solicitud.onerror = () => {

        reject(solicitud.error);

      };

    });

  }


  // Buscar un producto por su identificador

  async obtenerProductoPorId(
    id: number
  ): Promise<Producto | undefined> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'productos',
        'readonly'
      );

      const almacen = transaccion.objectStore('productos');

      const solicitud = almacen.get(id);

      solicitud.onsuccess = () => {

        resolve(solicitud.result as Producto | undefined);

      };

      solicitud.onerror = () => {

        reject(solicitud.error);

      };

    });

  }


  // Agregar un nuevo producto

  async agregarProducto(
    producto: Omit<Producto, 'id'>
  ): Promise<number> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'productos',
        'readwrite'
      );

      const almacen = transaccion.objectStore('productos');

      const solicitud = almacen.add(producto);

      let nuevoId = 0;

      solicitud.onsuccess = () => {

        nuevoId = Number(solicitud.result);

      };

      transaccion.oncomplete = () => {

        resolve(nuevoId);

      };

      transaccion.onerror = () => {

        reject(transaccion.error);

      };

      transaccion.onabort = () => {

        reject(transaccion.error);

      };

    });

  }


  // Actualizar un producto

  async actualizarProducto(
    producto: Producto
  ): Promise<void> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'productos',
        'readwrite'
      );

      const almacen = transaccion.objectStore('productos');

      almacen.put(producto);

      transaccion.oncomplete = () => {

        resolve();

      };

      transaccion.onerror = () => {

        reject(transaccion.error);

      };

      transaccion.onabort = () => {

        reject(transaccion.error);

      };

    });

  }

}