// Estados que puede tener un pedido
export type EstadoPedido = 'Pendiente' | 'Confirmado' | 'Cancelado';


// Información de cada producto dentro del pedido
export interface DetallePedido {

    productoId: number;

    nombreProducto: string;

    precioUnitario: number;

    cantidad: number;

    subtotal: number;

}


// Información general del pedido
export interface Pedido {

    id?: number;

    cliente: string;

    fecha: Date;

    productos: DetallePedido[];

    total: number;

    estado: EstadoPedido;

}