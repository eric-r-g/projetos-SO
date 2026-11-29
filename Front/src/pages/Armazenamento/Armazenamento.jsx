import { useState, useRef } from "react";
import { Box, CssBaseline, createTheme, ThemeProvider, Typography, Button } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import 'swiper/css';

import Input from '../../Components/InputArmazenamento/InputArmazenamento.jsx';
import NavigationBar from '../../Components/NavigationBar/NavigationBar.jsx';
import Footer from "../../Components/Footer/Footer.jsx";
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ChartArmazenamento from "../../Components/ChartArmazenamento/ChartArmazenamento.jsx";
import "./Armazenamento.css";

function Armazenamento() {
    const swiperRef = useRef(null);
    const [comandos, setComandos] = useState([]);
    const [listaDePassos, setListaDePassos] = useState([]);
    const [isBeginning, setIsBeginning] = useState(true);
    const [isEnd, setIsEnd] = useState(true);
    const [indexChart, setIndexChart] = useState(0);

    const darkTheme = createTheme({
        palette: {
            mode: 'dark',
            background: {
                default: '#121212',
                paper: '#1e1e1e',
            },
        }
    });

    const handleSimulationComplete = (data, textoRoteiro = '') => {
        const passos = Array.isArray(data) ? data : [];

        const listaComandos = textoRoteiro
            .split('\n')
            .map((linha) => linha.trim())
            .filter((linha) => {
                if (!linha || linha.startsWith('#')) return false;
                const lower = linha.toLowerCase();
                return lower !== 'show' && lower !== 'stats';
            });

        setListaDePassos(passos);
        setComandos(listaComandos);
        setIndexChart(0);
        setIsBeginning(true);
        setIsEnd(passos.length <= 1);

        setTimeout(() => {
            swiperRef.current?.slideTo(0);
        }, 0);
    };

    const handleSlideChange = (swiper) => {
        setIsBeginning(swiper.isBeginning);
        setIsEnd(swiper.isEnd);
        setIndexChart(swiper.activeIndex);
    };

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box>
                <NavigationBar active="armazenamento" />
                <Box className="titulo">
                    <Typography variant="h2">ALOCAÇÃO DE MEMÓRIA</Typography>
                    <Box className="image">
                        <img src="./hd.svg" className="hd" />
                        <img src="./cd.png" className="cd" />
                        <img src="./agulha.svg" className="agulha" />
                    </Box>
                </Box>

                <Box className="input">
                    <Input onSimulationComplete={handleSimulationComplete} />
                </Box>

                {listaDePassos.length > 0 && (
                    <Box className="contentBox">
                        <Box className="cardContent">
                            <Swiper
                                modules={[Navigation]}
                                spaceBetween={20}
                                slidesPerView={1}
                                observer={true}
                                observeParents={true}
                                onSwiper={(swiper) => {
                                    swiperRef.current = swiper;
                                    setIsBeginning(swiper.isBeginning);
                                    setIsEnd(swiper.isEnd);
                                }}
                                onSlideChange={handleSlideChange}
                            >
                                {listaDePassos.map((passo, index) => (
                                    <SwiperSlide key={index}>
                                        <ChartArmazenamento
                                            passoData={passo}
                                            passoAnterior={index > 0 ? listaDePassos[index - 1] : null}
                                            passoIndex={index}
                                            totalPassos={listaDePassos.length}
                                            comandoAtual={comandos[index] || ''}
                                        />
                                    </SwiperSlide>
                                ))}
                            </Swiper>

                            <Box className="buttonsBox" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 2, pb: 2 }}>

                                <Button
                                    disabled={isBeginning}
                                    onClick={() => swiperRef.current?.slidePrev()}
                                >
                                    <ArrowBackIosIcon />
                                </Button>

                                <Typography variant="body1">
                                    {indexChart + 1} / {listaDePassos.length}
                                </Typography>

                                <Button
                                    disabled={isEnd}
                                    onClick={() => swiperRef.current?.slideNext()}
                                >
                                    <ArrowForwardIosIcon />
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                )}
            </Box>
            <Footer />
        </ThemeProvider>
    );
}

export default Armazenamento;