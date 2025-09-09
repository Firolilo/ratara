import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_LOCALES } from '../graphql/operations';
import { CircularProgress, Alert, List, ListItem, Button } from '@mui/material';

const Locales = ({ onSelect }) => {
    const { data, loading, error } = useQuery(GET_LOCALES, {
        fetchPolicy: 'network-only', // evita cache viejo si cambiaste token
    });

    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error.message}</Alert>;

    const locales = data?.obtenerLocales ?? []; // <-- clave
    if (locales.length === 0) return <Alert severity="info">No hay locales disponibles.</Alert>;

    return (
        <List>
            {locales.map(loc => (
                <ListItem key={loc.id} secondaryAction={
                    <Button variant="contained" onClick={() => onSelect?.(loc.id)}>
                        Ver productos
                    </Button>
                }>
                    {loc.nombre || loc.correo}
                </ListItem>
            ))}
        </List>
    );
};

export default Locales;
