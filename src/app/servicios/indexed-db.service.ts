import { Injectable } from '@angular/core';
import { Producto } from '../funcionalidades/productos/models/producto';

@Injectable({
  providedIn: 'root'
})

export class IndexedDBService {

  private nombreBD = 'COMPU_FABY_DB';
  private versionBD = 1;

  private conexion?: Promise<IDBDatabase>;

  // Productos iniciales de COMPU FABY

  private productosIniciales: Producto[] = [

    {
      id: 1,
      nombre: 'Computadora HP de escritorio',
      categoria: 'Computadoras',
      marca: 'HP',
      precio: 4500,
      descripcion: 'Computadora HP con procesador Intel Core i5, 8GB RAM y 512GB SSD.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Computadora+HP',
      stock: 10
    },

    {
      id: 2,
      nombre: 'Laptop Lenovo IdeaPad',
      categoria: 'Laptops',
      marca: 'Lenovo',
      precio: 5200,
      descripcion: 'Laptop Lenovo con procesador Intel Core i5, 8GB RAM y 512GB SSD.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Laptop+Lenovo',
      stock: 8
    },

    {
      id: 3,
      nombre: 'Laptop ASUS VivoBook',
      categoria: 'Laptops',
      marca: 'ASUS',
      precio: 5800,
      descripcion: 'Laptop ASUS con pantalla Full HD y almacenamiento SSD.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Laptop+ASUS',
      stock: 6
    },

    {
      id: 4,
      nombre: 'Monitor Samsung 24 pulgadas',
      categoria: 'Monitores',
      marca: 'Samsung',
      precio: 1200,
      descripcion: 'Monitor Samsung LED Full HD de 24 pulgadas.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Monitor+Samsung',
      stock: 12
    },

    {
      id: 5,
      nombre: 'Teclado Logitech inalámbrico',
      categoria: 'Accesorios',
      marca: 'Logitech',
      precio: 250,
      descripcion: 'Teclado inalámbrico Logitech para computadora.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Teclado+Logitech',
      stock: 20
    },

    {
      id: 6,
      nombre: 'Mouse Logitech inalámbrico',
      categoria: 'Accesorios',
      marca: 'Logitech',
      precio: 120,
      descripcion: 'Mouse inalámbrico óptico Logitech.',
      imagen: 'https://placehold.co/600x400/eaf4ff/176baf?text=Mouse+Logitech',
      stock: 25
    }

  ];


  // Abrir la base de datos

  obtenerDB(): Promise<IDBDatabase> {

    if (typeof indexedDB === 'undefined') {
      return Promise.reject(
        new Error('IndexedDB no está disponible en este navegador.')
      );
    }

    if (!this.conexion) {

      this.conexion = new Promise((resolve, reject) => {

        const solicitud = indexedDB.open(
          this.nombreBD,
          this.versionBD
        );

        // Crear las tablas

        solicitud.onupgradeneeded = () => {

          const db = solicitud.result;

          if (!db.objectStoreNames.contains('productos')) {

            db.createObjectStore('productos', {
              keyPath: 'id',
              autoIncrement: true
            });

          }

          if (!db.objectStoreNames.contains('pedidos')) {

            db.createObjectStore('pedidos', {
              keyPath: 'id',
              autoIncrement: true
            });

          }

        };


        // Conexión exitosa

        solicitud.onsuccess = () => {

          const db = solicitud.result;

          db.onversionchange = () => db.close();

          this.cargarProductosIniciales(db)
            .then(() => resolve(db))
            .catch(error => {
              db.close();
              reject(error);
            });

        };


        solicitud.onerror = () => {

          reject(
            solicitud.error ||
            new Error('No se pudo abrir la base de datos.')
          );

        };

      });

    }

    return this.conexion;

  }


  // Cargar productos solamente si la tabla está vacía

  private cargarProductosIniciales(
    db: IDBDatabase
  ): Promise<void> {

    return new Promise((resolve, reject) => {

      const transaccion = db.transaction(
        'productos',
        'readwrite'
      );

      const almacen = transaccion.objectStore('productos');

      const conteo = almacen.count();

      conteo.onsuccess = () => {

        if (conteo.result === 0) {

          this.productosIniciales.forEach(producto => {

            almacen.add(producto);

          });

        }

      };


      transaccion.oncomplete = () => resolve();

      transaccion.onerror = () => {

        reject(transaccion.error);

      };

      transaccion.onabort = () => {

        reject(transaccion.error);

      };

    });

  }

}