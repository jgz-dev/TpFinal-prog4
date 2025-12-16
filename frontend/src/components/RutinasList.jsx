import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Grid,
  Box,
  Chip,
  IconButton,
  Stack,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { eliminarRutina } from '../services/api';

function RutinasList({ rutinas, onEdit, onView, onDelete, setError }) {
  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar la rutina "${nombre}"?`)) {
      return;
    }

    try {
      await eliminarRutina(id);
      onDelete(`Rutina "${nombre}" eliminada correctamente`);
    } catch (err) {
      setError('Error al eliminar la rutina: ' + (err.response?.data?.detail || err.message));
    }
  };

  if (rutinas.length === 0) {
    return (
      <Box sx={{ 
        textAlign: 'center', 
        py: 12,
        px: 3,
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
          mb: 3,
        }}>
          <FitnessCenterIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
        </Box>
        <Typography variant="h5" gutterBottom fontWeight={600}>
          No hay rutinas disponibles
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Crea tu primera rutina para comenzar tu entrenamiento
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={{ xs: 2, sm: 3 }} justifyContent="center">
      {rutinas.map((rutina) => (
        <Grid item xs={12} sm={6} md={4} key={rutina.id}>
          <Card 
            sx={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              borderRadius: 3,
              border: 1,
              borderColor: 'divider',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: 6,
                borderColor: 'primary.main',
              },
            }}
          >
            <CardContent sx={{ flexGrow: 1, p: { xs: 2.5, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                <Typography variant="h6" component="h2" fontWeight={700} sx={{ flexGrow: 1 }}>
                  {rutina.nombre}
                </Typography>
                <IconButton 
                  size="small" 
                  onClick={() => onView(rutina)}
                  sx={{ ml: 1 }}
                >
                  <VisibilityIcon fontSize="small" />
                </IconButton>
              </Box>
              
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ 
                  mb: 2,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  minHeight: 40,
                }}
              >
                {rutina.descripcion || 'Sin descripción'}
              </Typography>
              
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FitnessCenterIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  <Chip
                    label={`${rutina.total_ejercicios} ejercicio${rutina.total_ejercicios !== 1 ? 's' : ''}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarMonthIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {new Date(rutina.creada_en).toLocaleDateString('es-AR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
            
            <CardActions sx={{ 
              px: { xs: 2.5, sm: 3 }, 
              pb: { xs: 2.5, sm: 3 }, 
              pt: 2,
              borderTop: 1,
              borderColor: 'divider',
              gap: 1,
            }}>
              <Button 
                size="small" 
                startIcon={<EditIcon />} 
                onClick={() => onEdit(rutina)}
                fullWidth
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  py: 1,
                }}
              >
                Editar
              </Button>
              <IconButton
                size="medium"
                color="error"
                onClick={() => handleDelete(rutina.id, rutina.nombre)}
                sx={{
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                }}
              >
                <DeleteIcon />
              </IconButton>
            </CardActions>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

export default RutinasList;
