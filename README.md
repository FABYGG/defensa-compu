# COMPU FABY — Sistema de ventas de computadoras

Aplicación web desarrollada en **Angular** para el examen final (segundo y tercer parcial).
Permite consultar el catálogo, registrar pedidos, revisar el historial y administrar cada
pedido (confirmar o cancelar). Los datos se guardan en **IndexedDB**, por lo que se
conservan al cerrar y volver a abrir el navegador.

## Integrantes

- Nombre del estudiante 1
- Nombre del estudiante 2 (si trabajan en pareja)

## Pantallas

| Ruta | Pantalla | Qué permite |
|------|----------|-------------|
| `/inicio` | Inicio | Accesos rápidos a las secciones |
| `/productos` | Catálogo | Ver productos, buscar por nombre o marca y filtrar por categoría (ambos a la vez) |
| `/pedidos/nuevo` | Registrar pedido | Formulario con validaciones: cliente, productos, cantidades y total automático |
| `/pedidos` | Historial | Lista de pedidos con fecha, total y estado; filtro por estado |
| `/pedidos/:id` | Detalle | Datos del pedido, productos, subtotales; confirmar o cancelar |

## Reglas del negocio

- No se puede pedir más unidades de las que hay en inventario.
- Al registrar un pedido se descuenta el stock; queda en estado **Pendiente**.
- Un pedido **Pendiente** puede pasar a **Confirmado** o a **Cancelado**.
- Al **cancelar**, las unidades regresan al inventario.
- Un pedido confirmado o cancelado no admite más acciones (no se puede repetir la operación).
- Si el identificador de `/pedidos/:id` no existe, se muestra un mensaje y un botón para volver.

## Tecnologías

Angular (componentes standalone, signals, rutas, formularios), Bootstrap 5, IndexedDB,
pipes (`date`, `currency`, `titlecase`) y directivas (`routerLinkActive`, `ngClass`).

## Estructura principal

```
src/app/
├── estructura/          Encabezado, menú de navegación, pie de página
├── funcionalidades/
│   ├── inicio/
│   ├── productos/       Catálogo + componente hijo reutilizable (producto-individual)
│   └── pedidos/         Registro, historial y detalle
└── servicios/           IndexedDBService (base de datos) y PedidoService
```

El componente hijo `producto-individual` recibe el producto con `@Input` y avisa al
padre con `@Output`. Los servicios acceden a IndexedDB; los componentes no la usan directamente.

## Instalación y ejecución

Requisitos: Node.js (versión LTS reciente) y npm.

```bash
git clone <URL-DEL-REPOSITORIO>
cd <carpeta-del-proyecto>
npm install
npm start
```

Abrir `http://localhost:4200`. Los productos iniciales se cargan una sola vez en la primera
ejecución. Para empezar de cero, borrar la base `COMPU_FABY_DB` desde las herramientas del
navegador (pestaña *Application → IndexedDB*).

Compilar para producción: `npm run build`.
