import React, { useContext, useMemo, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_PRODUCTOS_LOCAL, GET_CARRITO, ADD_PRODUCT_CARRITO } from '../graphql/operations';
import {
    CircularProgress,
    Alert,
    List,
    ListItem,
    ListItemText,
    Box,
    TextField,
    Button,
    Snackbar,
} from '@mui/material';
import { AuthContext } from '../context/AuthContext';

const ProductosLocal = ({ localId }) => {
    const { usuario, token } = useContext(AuthContext); // usuario.id para el carrito
    const [qtyById, setQtyById] = useState({});
    const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

    const { data, loading, error } = useQuery(GET_PRODUCTOS_LOCAL, {
        variables: { idLocal: localId },
        skip: !localId,
        fetchPolicy: 'network-only',
    });

    const [agregarProductoACarrito, { loading: adding }] = useMutation(ADD_PRODUCT_CARRITO, {
        onCompleted: () => {
            setSnack({ open: true, msg: 'Producto agregado al carrito', severity: 'success' });
        },
        onError: (err) => {
            setSnack({ open: true, msg: err.message, severity: 'error' });
        },
    });

    const productos = data?.obtenerProductosLocal ?? [];

    // Mapea cantidad por producto con fallback 1
    const getQty = (id) => Math.max(1, Number(qtyById[id] ?? 1));

    const handleQtyChange = (id, value, max) => {
        const n = Number(value);
        const safe = isNaN(n) ? 1 : Math.min(Math.max(1, n), max ?? 9999);
        setQtyById((prev) => ({ ...prev, [id]: safe }));
    };

    const handleAdd = async (p) => {
        if (!usuario?.id) {
            setSnack({ open: true, msg: 'Debes iniciar sesión para agregar al carrito.', severity: 'warning' });
            return;
        }
        const cantidad = getQty(p.id);
        await agregarProductoACarrito({
            variables: {
                idUsuario: usuario.id,
                producto: { idProducto: p.id, cantidad },
            },
            // Actualiza el carrito del usuario
            refetchQueries: [
                {
                    query: GET_CARRITO,
                    variables: { idUsuario: usuario.id },
                },
            ],
            awaitRefetchQueries: true,
        });
    };

    if (!localId) return <Alert severity="info">Selecciona un local.</Alert>;
    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error.message}</Alert>;
    if (productos.length === 0) return <Alert severity="info">Este local no tiene productos aún.</Alert>;

    return (
        <>
            <List>
                {productos.map((p) => {
                    const qty = getQty(p.id);
                    const max = p.stock ?? 0;
                    const disabled = max <= 0;

                    return (
                        <ListItem key={p.id} divider
                                  secondaryAction={
                                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                          <TextField
                                              size="small"
                                              type="number"
                                              inputProps={{ min: 1, max }}
                                              value={qty}
                                              onChange={(e) => handleQtyChange(p.id, e.target.value, max)}
                                              sx={{ width: 90 }}
                                              disabled={disabled}
                                          />
                                          <Button
                                              variant="contained"
                                              onClick={() => handleAdd(p)}
                                              disabled={disabled || adding}
                                          >
                                              {disabled ? 'Sin stock' : 'Agregar'}
                                          </Button>
                                      </Box>
                                  }
                        >
                            <ListItemText
                                primary={p.nombre}
                                secondary={`Bs. ${p.precio} · Stock: ${max}`}
                            />
                        </ListItem>
                    );
                })}
            </List>

            <Snackbar
                open={snack.open}
                onClose={() => setSnack((s) => ({ ...s, open: false }))}
                autoHideDuration={3000}
                message={snack.msg}
            />
        </>
    );
};

export default ProductosLocal;
