import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  IconButton,
  MenuItem,
  Divider,
  Card,
  CardContent,
  Stack,
  Chip,
  Avatar,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { crearRutina, actualizarRutina, getRutina } from '../services/api';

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

function RutinaForm({ rutina, onSuccess, onCancel, setError }) {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    ejercicios: [],
  });
  const [loading, setLoading] = useState(false);

  const buildPayload = () => {
    const ejercicios = (formData.ejercicios || []).map((ej) => ({
      ...ej,
      nombre: (ej.nombre || '').trim(),
      peso: ej.peso === '' || ej.peso === undefined ? null : ej.peso,
      notas: ej.notas ?? '',
    }));

    return {
      ...formData,
      nombre: (formData.nombre || '').trim(),
      descripcion: formData.descripcion ?? '',
      ejercicios,
    };
  };

  const validate = (payload) => {
    if (!payload.nombre) return 'El nombre de la rutina es obligatorio';

    for (let i = 0; i < payload.ejercicios.length; i++) {
      const ej = payload.ejercicios[i];
      const idx = i + 1;

      if (!ej.nombre) return `El nombre del ejercicio #${idx} es obligatorio`;
      if (!DIAS_SEMANA.includes(ej.dia_semana)) return `El día del ejercicio #${idx} no es válido`;

      if (!Number.isInteger(ej.series) || ej.series < 1) return `Las series del ejercicio #${idx} deben ser un número positivo`;
      if (!Number.isInteger(ej.repeticiones) || ej.repeticiones < 1) return `Las repeticiones del ejercicio #${idx} deben ser un número positivo`;

      if (ej.peso !== null) {
        const pesoNum = Number(ej.peso);
        if (Number.isNaN(pesoNum)) return `El peso del ejercicio #${idx} debe ser un número`;
        if (pesoNum < 0) return `El peso del ejercicio #${idx} no puede ser negativo`;
      }
    }

    return null;
  };

  const recomputeOrden = (ejercicios) => {
    const counters = {};
    return ejercicios.map((ej) => {
      const key = ej.dia_semana;
      const next = counters[key] ?? 0;
      counters[key] = next + 1;
      return { ...ej, orden: next };
    });
  };

  const moveEjercicioWithinDay = (index, direction) => {
    const current = formData.ejercicios[index];
    if (!current) return;

    const dia = current.dia_semana;
    const indices = formData.ejercicios
      .map((e, i) => (e.dia_semana === dia ? i : null))
      .filter((v) => v !== null);

    const pos = indices.indexOf(index);
    const nextPos = pos + direction;
    if (pos < 0 || nextPos < 0 || nextPos >= indices.length) return;

    const targetIndex = indices[nextPos];
    const newEjercicios = [...formData.ejercicios];
    [newEjercicios[index], newEjercicios[targetIndex]] = [newEjercicios[targetIndex], newEjercicios[index]];
    setFormData({ ...formData, ejercicios: recomputeOrden(newEjercicios) });
  };

  useEffect(() => {
    if (rutina?.id) {
      loadRutina(rutina.id);
    }
  }, [rutina]);

  const loadRutina = async (id) => {
    try {
      setLoading(true);
      const response = await getRutina(id);
      const ejercicios = [...(response.data.ejercicios || [])];
      ejercicios.sort((a, b) => {
        const dayA = DIAS_SEMANA.indexOf(a.dia_semana);
        const dayB = DIAS_SEMANA.indexOf(b.dia_semana);
        if (dayA !== dayB) return dayA - dayB;
        return (a.orden ?? 0) - (b.orden ?? 0);
      });
      setFormData({
        nombre: response.data.nombre,
        descripcion: response.data.descripcion || '',
        ejercicios: recomputeOrden(ejercicios),
      });
    } catch (err) {
      setError('Error al cargar la rutina: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = buildPayload();
    const validationError = validate(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      if (rutina?.id) {
        await actualizarRutina(rutina.id, payload);
        onSuccess('Rutina actualizada correctamente');
      } else {
        await crearRutina(payload);
        onSuccess('Rutina creada correctamente');
      }
    } catch (err) {
      setError('Error al guardar la rutina: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddEjercicio = () => {
    const newEjercicios = [
      ...formData.ejercicios,
      {
        nombre: '',
        dia_semana: 'Lunes',
        series: 3,
        repeticiones: 10,
        peso: '',
        notas: '',
        orden: 0,
      },
    ];
    setFormData({ ...formData, ejercicios: recomputeOrden(newEjercicios) });
  };

  const handleRemoveEjercicio = (index) => {
    const next = formData.ejercicios.filter((_, i) => i !== index);
    setFormData({ ...formData, ejercicios: recomputeOrden(next) });
  };

  const handleEjercicioChange = (index, field, value) => {
    const newEjercicios = [...formData.ejercicios];
    newEjercicios[index] = {
      ...newEjercicios[index],
      [field]: value,
    };
    setFormData({ ...formData, ejercicios: field === 'dia_semana' ? recomputeOrden(newEjercicios) : newEjercicios });
  };

  return (
    <Paper sx={{ 
      p: { xs: 3, sm: 4, md: 5 }, 
      borderRadius: 3,
      border: 1,
      borderColor: 'divider',
    }}>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '1.75rem', sm: '2rem' } }}>
        {rutina ? 'Editar Rutina' : 'Nueva Rutina'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: { xs: 3, sm: 4 } }}>
        {rutina ? 'Modifica los detalles de tu rutina de entrenamiento' : 'Crea una nueva rutina de entrenamiento personalizada'}
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              label="Nombre de la rutina"
              placeholder="Ej: Rutina de Fuerza"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Descripción"
              placeholder="Describe tu rutina, objetivos, o cualquier detalle importante..."
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              disabled={loading}
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: { xs: 3, sm: 4 } }} />

        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: { xs: 'stretch', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 2, sm: 0 },
          mb: { xs: 2, sm: 3 },
        }}>
          <Box>
            <Typography variant="h5" fontWeight={700} sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
              Ejercicios
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Agrega los ejercicios que componen tu rutina
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddEjercicio}
            disabled={loading}
            size="large"
            sx={{ 
              fontWeight: 600,
              px: { xs: 3, sm: 4 },
            }}
          >
            Agregar
          </Button>
        </Box>

        {formData.ejercicios.length === 0 ? (
          <Paper sx={{ 
            p: { xs: 4, sm: 6 }, 
            textAlign: 'center', 
            bgcolor: 'action.hover',
            borderRadius: 2,
          }}>
            <Box sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'background.paper',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              mb: 2,
            }}>
              <FitnessCenterIcon sx={{ fontSize: 32, color: 'text.secondary' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              Sin ejercicios
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Agrega al menos un ejercicio para completar la rutina
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={{ xs: 1.5, sm: 2 }}>
            {formData.ejercicios.map((ejercicio, index) => (
              <Card 
                key={index} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: 4,
                  borderLeftColor: DIAS_COLORS[ejercicio.dia_semana] || 'primary.main',
                }}
              >
                <CardContent sx={{ pb: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
                  <Box sx={{ display: 'flex', alignItems: 'start', gap: 2, mb: 2 }}>
                    <Avatar sx={{ 
                      bgcolor: DIAS_COLORS[ejercicio.dia_semana] || 'primary.main',
                      width: 40,
                      height: 40,
                    }}>
                      {(ejercicio.orden ?? 0) + 1}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                        <Grid item xs={12} sm={8}>
                          <TextField
                            fullWidth
                            required
                            label="Nombre del ejercicio"
                            placeholder="Ej: Press de banca"
                            value={ejercicio.nombre}
                            onChange={(e) => handleEjercicioChange(index, 'nombre', e.target.value)}
                            disabled={loading}
                            size="small"
                          />
                        </Grid>

                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            required
                            select
                            label="Día"
                            value={ejercicio.dia_semana}
                            onChange={(e) => handleEjercicioChange(index, 'dia_semana', e.target.value)}
                            disabled={loading}
                            size="small"
                          >
                            {DIAS_SEMANA.map((dia) => (
                              <MenuItem key={dia} value={dia}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Box sx={{ 
                                    width: 8, 
                                    height: 8, 
                                    borderRadius: '50%', 
                                    bgcolor: DIAS_COLORS[dia] 
                                  }} />
                                  {dia}
                                </Box>
                              </MenuItem>
                            ))}
                          </TextField>
                        </Grid>

                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            required
                            type="number"
                            label="Series"
                            value={ejercicio.series}
                            onChange={(e) => handleEjercicioChange(index, 'series', parseInt(e.target.value) || 0)}
                            inputProps={{ min: 1 }}
                            disabled={loading}
                            size="small"
                          />
                        </Grid>

                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            required
                            type="number"
                            label="Reps"
                            value={ejercicio.repeticiones}
                            onChange={(e) => handleEjercicioChange(index, 'repeticiones', parseInt(e.target.value) || 0)}
                            inputProps={{ min: 1 }}
                            disabled={loading}
                            size="small"
                          />
                        </Grid>

                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Peso (kg)"
                            value={ejercicio.peso}
                            onChange={(e) => handleEjercicioChange(index, 'peso', e.target.value ? parseFloat(e.target.value) : '')}
                            inputProps={{ min: 0, step: 0.5 }}
                            disabled={loading}
                            size="small"
                          />
                        </Grid>

                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="Notas (opcional)"
                            placeholder="Técnica, variaciones, etc..."
                            value={ejercicio.notas}
                            onChange={(e) => handleEjercicioChange(index, 'notas', e.target.value)}
                            disabled={loading}
                            size="small"
                          />
                        </Grid>
                      </Grid>
                    </Box>
                    <Stack spacing={0.5} alignItems="center">
                      <IconButton
                        onClick={() => moveEjercicioWithinDay(index, -1)}
                        disabled={loading}
                        size="small"
                        aria-label="Subir ejercicio"
                      >
                        <ArrowUpwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => moveEjercicioWithinDay(index, 1)}
                        disabled={loading}
                        size="small"
                        aria-label="Bajar ejercicio"
                      >
                        <ArrowDownwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleRemoveEjercicio(index)}
                        disabled={loading}
                        size="small"
                        aria-label="Eliminar ejercicio"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        <Box sx={{ 
          mt: { xs: 3, sm: 4 }, 
          display: 'flex', 
          gap: 2, 
          justifyContent: 'flex-end',
          flexDirection: { xs: 'column', sm: 'row' },
        }}>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={onCancel}
            disabled={loading}
            size="large"
            sx={{ fontWeight: 600, flex: { xs: 1, sm: 'none' } }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={loading}
            size="large"
            sx={{ fontWeight: 600, flex: { xs: 1, sm: 'none' } }}
          >
            {loading ? 'Guardando...' : 'Guardar Rutina'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default RutinaForm;
