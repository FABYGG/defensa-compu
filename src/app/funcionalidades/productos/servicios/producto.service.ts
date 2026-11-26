import { Injectable } from '@angular/core';
import { IndexedDBService } from '../../../servicios/indexed-db.service';
import { Producto } from '../models/producto';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  constructor(private indexedDB: IndexedDBService) {}

  // Obtener todos los productos
  async obtenerProductos(): Promise<Producto[]> {

    const db = await this.indexedDB.obtenerDB();

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction('productos', 'readonly');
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

  // Buscar productos por nombre
  async buscarProductos(texto: string): Promise<Producto[]> {

    const productos = await this.obtenerProductos();

    return productos.filter(producto =>
      producto.nombre.toLowerCase().includes(texto.toLowerCase())
    );
  }

  // Filtrar productos por categoría
  async filtrarPorCategoria(categoria: string): Promise<Producto[]> {

    const productos = await this.obtenerProductos();

    if (categoria === 'Todas') {
      return productos;
    }

    return productos.filter(producto =>
      producto.categoria === categoria
    );
  }

}