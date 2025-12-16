import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { getRutina } from '../services/api';

const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const DIAS_COLORS = {
  'Lunes': '#3b82f6',
  'Martes': '#8b5cf6',
  'Miércoles': '#ec4899',
  'Jueves': '#f59e0b',
  'Viernes': '#10b981',
  'Sábado': '#06b6d4',
  'Domingo': '#6366f1',
};

function RutinaDetail({ rutinaId, onBack, onEdit, setError }) {
  const [rutina, setRutina] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRutina();
  }, [rutinaId]);

  const loadRutina = async () => {
    try {
      setLoading(true);
      const response = await getRutina(rutinaId);
      setRutina(response.data);
    } catch (err) {
      setError('Error al cargar la rutina: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const ejerciciosPorDia = () => {
    if (!rutina?.ejercicios) return {};

    const agrupados = {};
    rutina.ejercicios.forEach((ejercicio) => {
      if (!agrupados[ejercicio.dia_semana]) {
        agrupados[ejercicio.dia_semana] = [];
      }
      agrupados[ejercicio.dia_semana].push(ejercicio);
    });

    Object.keys(agrupados).forEach((dia) => {
      agrupados[dia].sort((a, b) => (a.orden || 0) - (b.orden || 0));
    });

    return agrupados;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (!rutina) {
    return (
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h6">Rutina no encontrada</Typography>
        <Button onClick={onBack} sx={{ mt: 2 }} startIcon={<ArrowBackIcon />}>
          Volver
        </Button>
      </Paper>
    );
  }

  const ejerciciosByDay = ejerciciosPorDia();
  const diasConEjercicios = DIAS_SEMANA.filter((dia) => ejerciciosByDay[dia]?.length > 0);

  return (
    <Box>
      <Paper sx={{ 
        p: { xs: 3, sm: 4 }, 
        mb: { xs: 3, sm: 4 }, 
        borderRadius: 3, 
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
      }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 3, mb: 3 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' } }}>
              {rutina.nombre}
            </Typography>
            {rutina.descripcion && (
              <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 2 }}>
                {rutina.descripcion}
              </Typography>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                Creada: {new Date(rutina.creada_en).toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>
          <Stack direction={{ xs: 'row', sm: 'row' }} spacing={1.5} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>
            <Button 
              variant="outlined" 
              startIcon={<ArrowBackIcon />} 
              onClick={onBack}
              sx={{ flex: { xs: 1, sm: 'none' }, fontWeight: 600 }}
            >
              Volver
            </Button>
            <Button 
              variant="contained" 
              startIcon={<EditIcon />} 
              onClick={() => onEdit(rutina)}
              sx={{ flex: { xs: 1, sm: 'none' }, fontWeight: 600 }}
            >
              Editar
            </Button>
          </Stack>
        </Box>
      </Paper>

      {rutina.ejercicios.length === 0 ? (
        <Paper sx={{ 
          p: { xs: 4, sm: 6 }, 
          textAlign: 'center', 
          borderRadius: 3,
          border: 1,
          borderColor: 'divider',
        }}>
          <Box sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
            mb: 2,
          }}>
            <FitnessCenterIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
          </Box>
          <Typography variant="h6" gutterBottom>
            Sin ejercicios
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Esta rutina no tiene ejercicios asignados
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {diasConEjercicios.map((dia) => (
            <Grid item xs={12} key={dia}>
              <Paper sx={{ 
                p: { xs: 2.5, sm: 3 }, 
                borderRadius: 3,
                border: 1,
                borderColor: 'divider',
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, mb: { xs: 2, sm: 3 } }}>
                  <Avatar sx={{ 
                    bgcolor: DIAS_COLORS[dia], 
                    width: { xs: 40, sm: 48 }, 
                    height: { xs: 40, sm: 48 },
                    fontWeight: 700,
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  }}>
                    {dia.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {dia}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {ejerciciosByDay[dia].length} ejercicio{ejerciciosByDay[dia].length !== 1 ? 's' : ''}
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={{ xs: 1.5, sm: 2 }}>
                  {ejerciciosByDay[dia].map((ejercicio, index) => (
                    <Card 
                      key={ejercicio.id || index} 
                      variant="outlined"
                      sx={{ 
                        borderRadius: 2,
                        borderLeft: 4,
                        borderLeftColor: DIAS_COLORS[dia],
                        transition: 'all 0.2s',
                        '&:hover': {
                          boxShadow: 2,
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
                        <Typography variant="h6" fontWeight={600} gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.125rem' } }}>
                          {ejercicio.nombre}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: { xs: 0.75, sm: 1 }, mb: ejercicio.notas ? 2 : 0, flexWrap: 'wrap' }}>
                          <Chip 
                            label={`${ejercicio.series} series`} 
                            size="small" 
                            sx={{ 
                              fontWeight: 600,
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                            }} 
                          />
                          <Chip 
                            label={`${ejercicio.repeticiones} reps`} 
                            size="small"
                            sx={{ 
                              fontWeight: 600,
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                            }}
                          />
                          {ejercicio.peso && (
                            <Chip 
                              label={`${ejercicio.peso} kg`} 
                              size="small"
                              sx={{ 
                                fontWeight: 600,
                                bgcolor: 'secondary.main',
                                color: 'secondary.contrastText',
                              }}
                            />
                          )}
                        </Box>

                        {ejercicio.notas && (
                          <>
                            <Divider sx={{ my: 1.5 }} />
                            <Typography variant="body2" color="text.secondary">
                              <strong>Notas:</strong> {ejercicio.notas}
                            </Typography>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default RutinaDetail;
