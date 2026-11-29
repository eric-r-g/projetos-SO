import { Box, Typography, createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import { useState } from 'react';

import ChartPaginacaoAlgoritmo from "../../Components/ChartPaginacaoAlgoritmo/ChartPaginacaoAlgoritmo.jsx";
import ChartPaginacaoComparacao from "../../Components/ChartPaginacaoComparacao/ChartPaginacaoComparacao.jsx";
import TextTerminal from '../../Components/TextTerminal.jsx';
import NavigationBar from '../../Components/NavigationBar/NavigationBar.jsx';
import Footer from '../../Components/Footer/Footer.jsx';
import InputPaginacao from '../../Components/InputPaginacao/InputPaginacao.jsx';

import "./Pager.css"

function Pager() {
    const [simulationData, setSimulationData] = useState(null);

    const darkTheme = createTheme({
        palette: {
            mode: 'dark',
            background: {
                default: '#121212',
                paper: '#1e1e1e',
            },
        }
    });

    const handleSimulationComplete = (newData) => {
        setSimulationData(newData);
    };

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box>
                <NavigationBar active="paginacao" />
                <Box sx={{ textAlign: 'center', marginBottom: '2rem', marginTop: '2rem' }}>
                    <TextTerminal variant="h2" text="Paginação" />
                </Box>
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2rem',
                    width: '100%',
                    maxWidth: '1200px',
                    margin: '0 auto',
                    marginBottom: '2rem',
                }}>
                    <Box className="input">
                        <InputPaginacao onSimulationComplete={handleSimulationComplete} />
                    </Box>

                    {simulationData && simulationData.selecionado && (
                        <>

                            <Box className="contentBox">
                                <Box className="cardContent">
                                    <ChartPaginacaoAlgoritmo
                                        data={simulationData.selecionado}
                                        trace={simulationData.trace}
                                    />
                                </Box>
                            </Box>

                            <Box className="charts" sx={{ width: '100%' }}>
                                <ChartPaginacaoComparacao methods={simulationData.todos} />
                            </Box>
                        </>
                    )}
                </Box>
            </Box>
            <Footer />
        </ThemeProvider>
    );
}

export default Pager;