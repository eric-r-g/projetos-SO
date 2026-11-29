import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Stack,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';

import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import "./InputArmazenamento.css"

function Input({ onSimulationComplete }) {
    const [manualText, setManualText] = useState('');
    const [fileName, setFileName] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFileName(file.name);

            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                setManualText(content);
            };
            reader.readAsText(file);
        }
    };

    const handleClear = () => {
        setManualText('');
        setFileName('');
        const fileInput = document.getElementById('file-upload');
        if (fileInput) fileInput.value = '';
    };

    const handleSubmit = async () => {
        if (!manualText.trim()) {
            setError("Insira os processos manualmente ou envie um arquivo .txt.");
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8080/allocator/cmds', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: manualText,
            });

            if (!response.ok) {
                throw new Error('Falha ao enviar os comandos para simulação.');
            }

            const data = await response.json();
            console.log(data)

            if (onSimulationComplete) {
                onSimulationComplete(data, manualText);
            }

        } catch (err) {
            setError(err.message || 'Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseError = () => setError('');

    return (
        <Paper elevation={3} className='contentPaper'>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0 auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%', gap: 6, mb: 4 }}>
                    <Box sx={{ flex: 1 }}>
                        <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                ENTRADA DE TEXTO MANUAL
                            </Typography>

                            <TextField
                                multiline
                                rows={9}
                                placeholder="Exemplo de entrada:&#10;init 64&#10;alloc 10 first&#10;alloc 8 first&#10;freeid 2&#10;alloc 6 best"
                                value={manualText}
                                onChange={(e) => setManualText(e.target.value)}
                                variant="outlined"
                                disabled={isLoading}
                                sx={{ width: 521 }}
                            />
                            <Box sx={{ display: 'flex', mt: 1 }}>
                                <Button size="small" variant="contained" color="primary" onClick={handleClear} disableElevation disabled={isLoading}>
                                    Limpar Texto
                                </Button>
                            </Box>
                        </Grid>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                    FILE UPLOAD (.TXT)
                                </Typography>

                                <Button
                                    component="label"
                                    disabled={isLoading}
                                    sx={{
                                        width: 500,
                                        height: '250px',
                                        border: '2px dashed #1976d2',
                                        borderRadius: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        color: '#1976d2',
                                        '&:hover': {
                                            border: '2px dashed #1565c0',
                                        },
                                        '&.Mui-disabled': {
                                            borderColor: 'action.disabled',
                                            color: 'action.disabled'
                                        }
                                    }}
                                >
                                    <CloudUploadIcon sx={{ fontSize: 60, mb: 2 }} />
                                    <Typography variant="body1" sx={{ textTransform: 'none' }}>
                                        {fileName ? `Arquivo: ${fileName}` : "Arraste um arquivo .txt ou clique para selecionar."}
                                    </Typography>
                                    <input
                                        type="file"
                                        accept=".txt"
                                        hidden
                                        id="file-upload"
                                        onChange={handleFileUpload}
                                    />
                                </Button>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                                    Apenas arquivos de texto puro (.txt) são suportados.
                                </Typography>
                            </Grid>
                        </Grid>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, width: '100%' }}>
                    <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 4 }}>
                        <Button
                            variant="contained"
                            color="inherit"
                            onClick={handleClear}
                            disabled={isLoading}
                        >
                            Resetar
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSubmit}
                            size="large"
                            disabled={isLoading}
                            startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : null}
                        >
                            {isLoading ? 'Simulando...' : 'Simular'}
                        </Button>
                    </Stack>
                </Box>

            </Box>

            <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseError} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
                    {error}
                </Alert>
            </Snackbar>
        </Paper>
    );
}

export default Input;