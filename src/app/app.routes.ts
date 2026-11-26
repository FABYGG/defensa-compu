import { Routes } from '@angular/router';

import { Principal } from './estructura/principal/principal';
import { Inicio } from './funcionalidades/inicio/pagina/inicio/inicio';
import { ListaProductos } from './funcionalidades/productos/pagina/lista-productos/lista-productos';
import { ListaPedidos } from './funcionalidades/pedidos/pagina/lista-pedidos/lista-pedidos';
import { RegistroPedido } from './funcionalidades/pedidos/pagina/registro-pedido/registro-pedido';
import { DetallePedido } from './funcionalidades/pedidos/pagina/detalle-pedido/detalle-pedido';

export const routes: Routes = [

{
path: '',
component: Principal,
children: [

  { path: '', redirectTo: 'inicio', pathMatch: 'full' },

  { path: 'inicio', component: Inicio },

  { path: 'productos', component: ListaProductos },

  { path: 'pedidos/nuevo', component: RegistroPedido },

  { path: 'pedidos/:id', component: DetallePedido },

  { path: 'pedidos', component: ListaPedidos }

]

},

{ path: '**', redirectTo: 'inicio' }

];