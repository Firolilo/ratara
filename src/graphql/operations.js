import { gql } from '@apollo/client';

// --- Autenticación y usuario ---
export const AUTENTICAR_USUARIO = gql`
    mutation AutenticarUsuario($input: inputAutenticar) {
        autenticarUsuario(input: $input) {
            token
        }
    }
`;

export const GET_USUARIO = gql`
    query ObtenerUsuario($token: String) {
        obtenerUsuario(token: $token) {
            id
            nombre
            apellido
            correo
            rol
            telefono
            idCarrito
        }
    }
`;

// --- Locales ---
export const GET_LOCALES = gql`
    query ObtenerLocales {
        obtenerLocales {
            id
            nombre
            apellido
            correo
            rol
            estado
            telefono
            fechaRegistro
            descripcion
            categoria
            horarios {
                apertura
                cierre
            }
        }
    }
`;

// --- Productos y promociones ---
export const GET_PRODUCTOS = gql`
    query ObtenerProductos {
        obtenerProductos {
            id
            nombre
            descripcion
            precio
            stock
            idLocal
        }
    }
`;

export const GET_PROMOS = gql`
    query ObtenerPromociones {
        obtenerPromociones {
            id
            nombre
            descripcion
            precioReal
            precioPromo
            productos {
                idProducto
                cantidad
            }
            imagen
            idLocal
        }
    }
`;

export const GET_PRODUCTOS_LOCAL = gql`
    query ObtenerProductosLocal($idLocal: ID!) {
        obtenerProductosLocal(idLocal: $idLocal) {
            id
            nombre
            descripcion
            precio
            stock
            idLocal
        }
    }
`;

export const GET_PROMOS_LOCAL = gql`
    query ObtenerPromocionesLocal($idLocal: ID!) {
        obtenerPromocionesLocal(idLocal: $idLocal) {
            id
            nombre
            descripcion
            precioReal
            precioPromo
            productos {
                idProducto
                cantidad
            }
            imagen
            idLocal
        }
    }
`;

// --- Carrito ---
export const ADD_PRODUCT_CARRITO = gql`
    mutation AgregarProductoACarrito($idUsuario: ID!, $producto: ProductoEnCarritoInput!) {
        agregarProductoACarrito(idUsuario: $idUsuario, producto: $producto) {
            id
            total
            productos { idProducto cantidad }
            promociones { idPromo cantidad }
        }
    }
`;

export const QUITAR_PRODUCT_CARRITO = gql`
    mutation EliminarProductoDeCarrito($idUsuario: ID!, $idProducto: ID!) {
        eliminarProductoDeCarrito(idUsuario: $idUsuario, idProducto: $idProducto) {
            id
        }
    }
`;

export const GET_CARRITO = gql`
    query ObtenerCarrito($idUsuario: ID!) {
        obtenerCarrito(idUsuario: $idUsuario) {
            id
            idUsuario
            productos {
                idProducto
                cantidad
            }
            promociones {
                idPromo
                cantidad
            }
            total
            fechaActualizacion
            idLocal
        }
    }
`;

export const CONFIRM_CARRITO = gql`
    mutation ConfirmarCarrito($idUsuario: ID!, $qr: Boolean!) {
        confirmarCarrito(idUsuario: $idUsuario, qr: $qr) {
            id
            idCliente
            idLocal
            productos { idProducto cantidad }
            promociones { idPromo cantidad }
            total
            urlqr
            qr
            transaccionID
            estado
            estadoVenta
            fechaCreacion
        }
    }
`;

// --- Pedidos ---
export const GET_PEDIDO = gql`
    query ObtenerPedidoPorID($id: ID!) {
        obtenerPedidoPorID(id: $id) {
            id
            idCliente
            idLocal
            productos {
                idProducto
                cantidad
            }
            promociones {
                idPromo
                cantidad
            }
            tiempoPreparacion
            estado
            estadoVenta
            total
            fechaCreacion
            urlqr
            qr
            transaccionID
        }
    }
`;

export const REGISTRAR_USUARIO = gql`
    mutation NuevoUsuario($input: UsuarioInput) {
        nuevoUsuario(input: $input) {
            id
            nombre
            apellido
            correo
            rol
            telefono
            fechaRegistro
        }
    }
`;

