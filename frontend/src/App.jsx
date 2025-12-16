import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  IconButton,
  AppBar,
  Toolbar,
  Fade,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import RutinasList from './components/RutinasList';
import RutinaForm from './components/RutinaForm';
import RutinaDetail from './components/RutinaDetail';
import { getRutinas, buscarRutinas } from './services/api';

function App({ toggleTheme, mode }) {
  const [rutinas, setRutinas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [view, setView] = useState('list'); // 'list', 'create', 'edit', 'detail'
  const [selectedRutina, setSelectedRutina] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadRutinas = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getRutinas();
      setRutinas(response.data);
    } catch (err) {
      setError('Error al cargar las rutinas: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      loadRutinas();
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await buscarRutinas(term);
      setRutinas(response.data);
    } catch (err) {
      setError('Error al buscar rutinas: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRutinas();
  }, []);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleCreate = () => {
    setSelectedRutina(null);
    setView('create');
  };

  const handleEdit = (rutina) => {
    setSelectedRutina(rutina);
    setView('edit');
  };

  const handleView = (rutina) => {
    setSelectedRutina(rutina);
    setView('detail');
  };

  const handleBack = () => {
    setView('list');
    setSelectedRutina(null);
    loadRutinas();
  };

  const handleSuccess = (message) => {
    setSuccess(message);
    setView('list');
    setSelectedRutina(null);
    loadRutinas();
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        color="transparent"
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar>
          <FitnessCenterIcon sx={{ mr: 2, color: 'primary.main' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            GymRoutines
          </Typography>
          <IconButton onClick={toggleTheme} sx={{ color: 'text.primary' }}>
            {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4, md: 6 }, px: { xs: 2, sm: 3, md: 4 } }}>
        <Fade in timeout={500}>
          <Box>
            {view === 'list' && (
              <Box sx={{ mb: { xs: 3, sm: 4 } }}>
                <Typography 
                  variant="h3" 
                  component="h1" 
                  gutterBottom 
                  sx={{ 
                    mb: 1,
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                    fontWeight: 800,
                  }}
                >
                  Mis Rutinas
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ fontSize: { xs: '0.95rem', sm: '1rem' } }}>
                  Gestiona tus rutinas de entrenamiento de forma simple y efectiva
                </Typography>
              </Box>
            )}

            {error && (
              <Alert 
                severity="error" 
                sx={{ mb: 3, borderRadius: 2 }} 
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}

            {success && (
              <Alert 
                severity="success" 
                sx={{ mb: 3, borderRadius: 2 }} 
                onClose={() => setSuccess(null)}
              >
                {success}
              </Alert>
            )}

            {view === 'list' && (
              <>
                <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
                  <Box
                    sx={{
                      width: '100%',
                      maxWidth: 1040,
                      display: 'flex',
                      gap: 2,
                      alignItems: 'stretch',
                      flexDirection: { xs: 'column', sm: 'row' },
                    }}
                  >
                    <TextField
                      fullWidth
                      variant="outlined"
                      placeholder="Buscar rutinas..."
                      value={searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<AddIcon />}
                      onClick={handleCreate}
                      sx={{
                        whiteSpace: 'nowrap',
                        px: 4,
                        py: 1.75,
                        fontWeight: 600,
                        boxShadow: 2,
                        '&:hover': {
                          boxShadow: 4,
                          transform: 'translateY(-1px)',
                        },
                        transition: 'all 0.2s',
                        minWidth: { sm: 180 },
                      }}
                    >
                      Nueva Rutina
                    </Button>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Box sx={{ width: '100%', maxWidth: 1040 }}>
                    {loading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <CircularProgress size={48} />
                      </Box>
                    ) : (
                      <RutinasList
                        rutinas={rutinas}
                        onEdit={handleEdit}
                        onView={handleView}
                        onDelete={handleSuccess}
                        setError={setError}
                      />
                    )}
                  </Box>
                </Box>
              </>
            )}

            {(view === 'create' || view === 'edit') && (
              <RutinaForm
                rutina={selectedRutina}
                onSuccess={handleSuccess}
                onCancel={handleBack}
                setError={setError}
              />
            )}

            {view === 'detail' && (
              <RutinaDetail
                rutinaId={selectedRutina.id}
                onBack={handleBack}
                onEdit={handleEdit}
                setError={setError}
              />
            )}
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}

export default App;
