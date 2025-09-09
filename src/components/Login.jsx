import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { TextField, Button, Box, Typography, Paper, Alert } from '@mui/material';

const Login = () => {
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const { login } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setSubmitting(true);
        try {
            await login(correo, contrasena); // guarda token -> auth header -> ctx.usuario disponible
            // opcional: navegar a home
        } catch (err) {
            setErrorMsg(err?.message || 'Error al iniciar sesión');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 3, maxWidth: 400, mx: 'auto', mt: 5 }}>
            <Typography variant="h5" gutterBottom>
                Iniciar Sesión
            </Typography>

            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
                <TextField
                    type="email"
                    label="Correo"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                    autoComplete="email"
                />
                <TextField
                    type="password"
                    label="Contraseña"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    required
                    autoComplete="current-password"
                />
                <Button type="submit" variant="contained" color="primary" disabled={submitting}>
                    {submitting ? 'Ingresando…' : 'Ingresar'}
                </Button>
            </Box>
        </Paper>
    );
};

export default Login;
