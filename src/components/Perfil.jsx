import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Perfil = () => {
    const { usuario, logout } = useContext(AuthContext);
    if (!usuario) return null;
    return (
        <div>
            <h3>{usuario.nombre}</h3>
            <p>{usuario.correo}</p>
            <button onClick={logout}>Cerrar sesión</button>
        </div>
    );
};

export default Perfil;
