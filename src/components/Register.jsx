import React, { useState, useContext } from 'react';
import { useMutation } from '@apollo/client';
import { REGISTRAR_USUARIO, AUTENTICAR_USUARIO } from '../graphql/operations';
import { AuthContext } from '../context/AuthContext';
import { TextField, Button, Box, Typography, Paper } from '@mui/material';

const Register = ({ onSwitchToLogin }) => {
    const { login } = useContext(AuthContext);
    const [form, setForm] = useState({
        nombre: '',
        apellido: '',
        correo: '',
        password: '',
        telefono: '',
        rol: 'cliente',
    });

    const [registrarUsuario, { loading, error }] = useMutation(REGISTRAR_USUARIO);
    const [autenticarUsuario] = useMutation(AUTENTICAR_USUARIO);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await registrarUsuario({ variables: { input: form } });
        await login(form.correo, form.password);
        alert('¡Registro exitoso!');
    };

    return (
        <Paper elevation={3} sx={{ p: 3, maxWidth: 400, mx: 'auto', mt: 5 }}>
            <Typography variant="h5" gutterBottom>
                Crear cuenta
            </Typography>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
                <TextField name="nombre" label="Nombre" value={form.nombre} onChange={handleChange} required />
                <TextField name="apellido" label="Apellido" value={form.apellido} onChange={handleChange} />
                <TextField type="email" name="correo" label="Correo" value={form.correo} onChange={handleChange} required />
                <TextField type="password" name="password" label="Contraseña" value={form.password} onChange={handleChange} required />
                <TextField name="telefono" label="Teléfono" value={form.telefono} onChange={handleChange} required />
                <Button type="submit" variant="contained" color="primary" disabled={loading}>
                    {loading ? 'Registrando…' : 'Registrarse'}
                </Button>
                {error && <Typography color="error">{error.message}</Typography>}
                <Button type="button" onClick={onSwitchToLogin}>
                    ¿Ya tienes cuenta? Inicia sesión
                </Button>
            </Box>
        </Paper>
    );
};

export default Register;
