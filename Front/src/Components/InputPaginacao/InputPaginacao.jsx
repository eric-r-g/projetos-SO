import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Stack,
    MenuItem,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';

import CloudUploadIcon from '@mui/icons-material/CloudUpload';

function InputPaginacao({ onSimulationComplete }) {
    const [algoritmo, setAlgoritmo] = useState("");
    const [frames, setFrames] = useState(0);
    const TODOS_ALGOS = ['fifo', 'lru', 'optimal', 'clock', 'nru', 'lfu', 'mfu'];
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
        const numFrames = Number(frames);
        if (!Number.isInteger(numFrames) || numFrames < 1) {
            setError("O número de frames deve ser um inteiro maior ou igual a 1.");
            return;
        }

        const traceLimpo = manualText
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line.length > 0)
            .join('\n');

        if (!traceLimpo) {
            setError("Insira as referências manualmente ou envie um arquivo .trace / .txt.");
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const resultadosTodos = [];

            for (const algoAtual of TODOS_ALGOS) {
                const configText = `algo:${algoAtual}\nframes:${numFrames}`;

                const configResponse = await fetch('http://localhost:8080/pager/config', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'text/plain' },
                    body: configText,
                });

                if (!configResponse.ok) {
                    throw new Error(`Falha ao enviar as configurações para ${algoAtual}.`);
                }

                const pagesResponse = await fetch('http://localhost:8080/pager/pages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: traceLimpo,
                });

                if (!pagesResponse.ok) {
                    throw new Error(`Falha ao simular o algoritmo ${algoAtual}.`);
                }

                const rawText = await pagesResponse.text();
                const fixedJsonText = rawText.replace(/\b(HIT|MISS)\b/g, '"$1"');
                const data = JSON.parse(fixedJsonText);
                console.log(data)
                resultadosTodos.push({
                    algo: algoAtual,
                    frames: numFrames,
                    ...data,
                });
            }

            const resultadoSelecionado = resultadosTodos.find((r) => r.algo === algoritmo);

            if (onSimulationComplete) {
                onSimulationComplete({
                    selecionado: resultadoSelecionado,
                    todos: resultadosTodos,
                    trace: traceLimpo,
                });
            }
        } catch (err) {
            setError(err.message || 'Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseError = () => setError('');

    return (
        <Paper elevation={3} sx={{ p: 4, borderRadius: 2, width: '100%', boxSizing: 'border-box' }}>
            <Typography variant="h5" sx={{ mb: 4 }}>
                CONFIGURAÇÃO
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'start', gap: 3, mb: 4 }}>
                <TextField
                    label="Algoritmos"
                    select
                    value={algoritmo}
                    onChange={(e) => setAlgoritmo(e.target.value)}
                    sx={{ width: 250 }}
                >
                    <MenuItem value="fifo">FIFO</MenuItem>
                    <MenuItem value="lru">LRU</MenuItem>
                    <MenuItem value="optimal">Ótimo</MenuItem>
                    <MenuItem value="clock">Clock</MenuItem>
                    <MenuItem value="nru">NRU</MenuItem>
                    <MenuItem value="lfu">LFU</MenuItem>
                    <MenuItem value="mfu">MFU</MenuItem>
                </TextField>
                <TextField
                    label="Frames"
                    type="number"
                    value={frames}
                    onChange={(e) => setFrames(e.target.value)}
                    sx={{ width: 250 }}
                    slotProps={{
                        htmlInput: {
                            min: 0,
                            step: 1,
                        },
                    }}
                />
            </Box>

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
                                placeholder="Exemplo de entrada:&#10;1&#10;2&#10;3&#10;4&#10;1&#10;2&#10;5&#10;1"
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
                                    FILE UPLOAD (.trace, .txt)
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
                                        {fileName ? `Arquivo: ${fileName}` : "Arraste um arquivo .txt/.trace ou clique para selecionar."}
                                    </Typography>
                                    <input
                                        type="file"
                                        accept=".trace, .txt"
                                        hidden
                                        id="file-upload"
                                        onChange={handleFileUpload}
                                    />
                                </Button>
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

export default InputPaginacao;