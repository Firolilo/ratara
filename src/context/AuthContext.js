// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useMutation, useLazyQuery } from '@apollo/client';
import { AUTENTICAR_USUARIO, GET_USUARIO } from '../graphql/operations';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem('token') || null);
    const [usuario, setUsuario] = useState(null);
    const [carrito, setCarrito] = useState([]);

    const [autenticar] = useMutation(AUTENTICAR_USUARIO);
    const [fetchUsuario, { loading: loadingUser }] = useLazyQuery(GET_USUARIO, {
        fetchPolicy: 'network-only',
        onCompleted: (data) => {
            // <-- el campo correcto según tu schema/query
            setUsuario(data?.obtenerUsuario ?? null);
        },
    });

    // login(correo, contrasena) -> mapea a password
    const login = useCallback(
        async (correo, contrasena) => {
            const { data } = await autenticar({
                variables: { input: { correo, password: contrasena } }, // <-- forma correcta
            });
            const nuevoToken = data?.autenticarUsuario?.token;
            if (!nuevoToken) throw new Error('No se recibió token');

            localStorage.setItem('token', nuevoToken);
            setToken(nuevoToken);

            // Trae el perfil con el token recién guardado
            await fetchUsuario({ variables: { token: nuevoToken } });
        },
        [autenticar, fetchUsuario]
    );

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setToken(null);
        setUsuario(null);
    }, []);

    // Rehidrata sesión si ya hay token
    useEffect(() => {
        if (token) {
            fetchUsuario({ variables: { token } });
        }
    }, [token, fetchUsuario]);

    return (
        <AuthContext.Provider
            value={{ token, usuario, login, logout, carrito, setCarrito, loadingUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};
