import React, { useContext, useEffect, useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { AuthContext } from '../context/AuthContext';
import { GET_CARRITO, CONFIRM_CARRITO, GET_PEDIDO } from '../graphql/operations';
import {
    Button, Alert, CircularProgress, Dialog, DialogTitle, DialogContent,
    DialogActions, Box, Typography
} from '@mui/material';

const Carrito = () => {
    const { usuario } = useContext(AuthContext);
    const [qrOpen, setQrOpen] = useState(false);
    const [qrUrl, setQrUrl] = useState('');
    const [pedidoId, setPedidoId] = useState(null);
    const [waiting, setWaiting] = useState(false);

    const { data, loading, error, refetch } = useQuery(GET_CARRITO, {
        variables: { idUsuario: usuario?.id },
        skip: !usuario?.id,
        fetchPolicy: 'network-only',
    });

    const [confirmarCarrito, { loading: confirming, error: errConfirm }] =
        useMutation(CONFIRM_CARRITO);

    // Lazy query para ir consultando el pedido por id
    const [fetchPedido, pedidoResult] = useLazyQuery(GET_PEDIDO, {
        fetchPolicy: 'network-only',
    });

    // cuando llegue el pedido y tenga urlqr, actualizamos UI y detenemos polling
    useEffect(() => {
        const url = pedidoResult.data?.obtenerPedidoPorID?.urlqr;
        if (url) {
            setQrUrl(url);
            setWaiting(false);
            pedidoResult.stopPolling?.();
        }
    }, [pedidoResult.data]);

    // seguridad: corta el polling si pasan 60s
    useEffect(() => {
        if (!waiting) return;
        const timeout = setTimeout(() => {
            setWaiting(false);
            pedidoResult.stopPolling?.();
        }, 60000);
        return () => clearTimeout(timeout);
    }, [waiting, pedidoResult]);

    const callConfirm = async (qr) => {
        if (!usuario?.id) return;
        const token = localStorage.getItem('token');

        const resp = await confirmarCarrito({
            variables: { idUsuario: usuario.id, qr },
            context: { headers: { authorization: token ? `Bearer ${token}` : '' } },
            refetchQueries: [{ query: GET_CARRITO, variables: { idUsuario: usuario.id } }],
            awaitRefetchQueries: true,
        });

        const pedido = resp?.data?.confirmarCarrito;
        if (!pedido) return;

        if (qr) {
            setPedidoId(pedido.id);
            setQrUrl(pedido.urlqr || '');
            setQrOpen(true);

            // si aún no hay url, empezamos polling hasta que aparezca
            if (!pedido.urlqr) {
                setWaiting(true);
                await fetchPedido({ variables: { id: pedido.id } });
                pedidoResult.startPolling?.(1500); // cada 1.5s
            }
        } else {
            alert('Pedido confirmado');
        }
    };

    if (!usuario?.id) return null;
    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error.message}</Alert>;

    const carrito = data?.obtenerCarrito;
    const productos = carrito?.productos ?? [];
    const promos = carrito?.promociones ?? [];
    const total = carrito?.total ?? 0;

    if (!carrito || (productos.length === 0 && promos.length === 0)) {
        return <Alert severity="info">Tu carrito está vacío.</Alert>;
    }

    const looksLikeImage = (u) => /^data:image\/|(\.png|\.jpg|\.jpeg|\.gif)(\?|$)/i.test(u || '');

    return (
        <>
            <Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>
                Total: Bs. {Number(total).toFixed(2)}
            </Typography>

            {errConfirm && <Alert severity="error" sx={{ mb: 1 }}>{errConfirm.message}</Alert>}

            <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                    variant="contained"
                    onClick={() => callConfirm(false)}
                    disabled={confirming}
                >
                    {confirming ? 'Confirmando…' : 'Confirmar (efectivo)'}
                </Button>
                <Button
                    variant="outlined"
                    onClick={() => callConfirm(true)}
                    disabled={confirming || !localStorage.getItem('token')}
                >
                    {confirming ? 'Generando…' : 'Confirmar con QR'}
                </Button>
            </Box>

            {/* Modal QR */}
            <Dialog open={qrOpen} onClose={() => { setQrOpen(false); setWaiting(false); pedidoResult.stopPolling?.(); }} maxWidth="xs" fullWidth>
                <DialogTitle>Escanea tu QR</DialogTitle>
                <DialogContent>
                    {waiting && !qrUrl && (
                        <Box sx={{ py: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                            <CircularProgress />
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                Generando QR… puede tardar unos segundos
                            </Typography>
                        </Box>
                    )}

                    {!waiting && !qrUrl && (
                        <Alert severity="warning">No se recibió la URL del QR.</Alert>
                    )}

                    {qrUrl && (looksLikeImage(qrUrl) ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                            <img
                                src={qrUrl}
                                alt="QR de pago"
                                style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }}
                            />
                        </Box>
                    ) : (
                        <Box sx={{ py: 1 }}>
                            <Alert severity="info" sx={{ mb: 1 }}>
                                Tu QR está listo. Si no lo ves integrado como imagen, ábrelo en una pestaña.
                            </Alert>
                            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>{qrUrl}</Typography>
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions>
                    {qrUrl && (
                        <Button onClick={() => window.open(qrUrl, '_blank')} variant="outlined">
                            Ver QR en nueva pestaña
                        </Button>
                    )}
                    <Button
                        onClick={() => { setQrOpen(false); setWaiting(false); pedidoResult.stopPolling?.(); }}
                        variant="contained"
                    >
                        Cerrar
                    </Button>
                </DialogActions>
                {pedidoId && (
                    <Typography variant="caption" sx={{ px: 2, pb: 2, opacity: 0.6 }}>
                        Pedido: {pedidoId}
                    </Typography>
                )}
            </Dialog>
        </>
    );
};

export default Carrito;
