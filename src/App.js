// src/App.js
import React, { useContext, useState } from 'react';
import { AuthContext, AuthProvider } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Locales from './components/Locales';
import ProductosLocal from './components/ProductosLocal';
import Carrito from './components/Carrito';
import Perfil from './components/Perfil';

// Importes de Material UI
import { Container, CssBaseline, AppBar, Toolbar, Typography, Button } from '@mui/material';

const AppContent = () => {
    const { token, logout } = useContext(AuthContext);
    const [localSeleccionado, setLocalSeleccionado] = useState(null);
    const [showRegister, setShowRegister] = useState(false);

    return (
        <Container maxWidth="sm">
            <CssBaseline />

            <AppBar position="static" sx={{ mb: 3 }}>
                <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6">Mi App</Typography>
                    {token && (
                        <Button color="inherit" onClick={logout}>
                            Logout
                        </Button>
                    )}
                </Toolbar>
            </AppBar>

            {!token ? (
                showRegister ? (
                    <Register onSwitchToLogin={() => setShowRegister(false)} />
                ) : (
                    <div>
                        <Login />
                        <Button variant="text" onClick={() => setShowRegister(true)} sx={{ mt: 2 }}>
                            Crear cuenta
                        </Button>
                    </div>
                )
            ) : (
                <div>
                    {!localSeleccionado ? (
                        <Locales onSelect={setLocalSeleccionado} />
                    ) : (
                        <ProductosLocal localId={localSeleccionado} />
                    )}
                    <Carrito />
                    <Perfil />
                </div>
            )}
        </Container>
    );
};

const App = () => (
    <AuthProvider>
        <AppContent />
    </AuthProvider>
);

export default App;
