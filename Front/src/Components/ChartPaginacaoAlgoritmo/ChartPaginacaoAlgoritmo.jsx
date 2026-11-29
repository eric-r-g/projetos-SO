import { useState, useRef, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, Box, Typography, Divider, Button } from '@mui/material';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';

import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

import ChartPaginacao from '../ChartPaginacao/ChartPaginacao';
import { gerarPassosPaginacao, getAlgoLabel } from '../../utils/simularIntervalosFrames';

function ChartPaginacaoAlgoritmo({ data, trace }) {
    const swiperRef = useRef(null);
    const [activeStep, setActiveStep] = useState(0);

    const passos = useMemo(() => {
        if (!data || !trace) return [];
        return gerarPassosPaginacao(data.algo, data.frames, trace);
    }, [data, trace]);

    useEffect(() => {
        setActiveStep(0);
        swiperRef.current?.slideTo(0, 0);
    }, [passos]);

    if (!data || passos.length === 0) return null;

    const isBeginning = activeStep === 0;
    const isEnd = activeStep === passos.length - 1;

    const formatarTituloPasso = (passo) => {
        const rw = passo.ref.isWrite ? 'W' : 'R';
        const resultado =
            passo.status === 'HIT'
                ? 'ACERTO (HIT)'
                : passo.evictedPage !== null
                    ? `FALTA (remove Pág ${passo.evictedPage}${passo.wroteToDisk ? ' + Escrita em Disco' : ''})`
                    : 'FALTA (frame livre)';

        return `${getAlgoLabel(data.algo)}: Passo ${passo.stepIndex + 1} | ${resultado}`;
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Swiper
                modules={[Navigation]}
                spaceBetween={20}
                slidesPerView={1}
                observer={true}
                observeParents={true}
                onSwiper={(swiper) => {
                    swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => {
                    setActiveStep(swiper.activeIndex);
                }}
            >
                {passos.map((passo, index) => {
                    const taxaFaltasPct = (passo.taxaFaltas * 100).toFixed(2);
                    const isHit = passo.status === 'HIT';

                    return (
                        <Box>
                            <SwiperSlide key={index}>
                                <Card
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        border: '2px solid #1e1e1e',
                                    }}
                                >
                                    <CardHeader
                                        title={formatarTituloPasso(passo)}
                                        sx={{
                                            backgroundColor: '#121212',
                                        }}
                                    />
                                    <Box sx={{ p: 2, width: '100%', boxSizing: 'border-box' }}>
                                        <ChartPaginacao passo={passo} />
                                    </Box>
                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '1rem',
                                                marginTop: '1rem',
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6">Faltas de Página</Typography>
                                                <Typography variant="h4">{passo.faltas}</Typography>
                                            </Box>
                                            <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#f0f0f0' }} />
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6">Taxa de Faltas</Typography>
                                                <Typography variant="h4">{taxaFaltasPct}%</Typography>
                                            </Box>
                                            <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#f0f0f0' }} />
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6">Evicções</Typography>
                                                <Typography variant="h4">{passo.eviccoes}</Typography>
                                            </Box>
                                            <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#f0f0f0' }} />
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6">Escritas em Disco</Typography>
                                                <Typography variant="h4">{passo.escritasDisco}</Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </SwiperSlide>
                        </Box>
                    );
                })}
            </Swiper>

            <Box className="buttonsBox" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 2, pb: 2 }}>
                <Button
                    disabled={isBeginning}
                    onClick={() => swiperRef.current?.slidePrev()}
                >
                    <ArrowBackIosIcon />
                </Button>

                <Typography variant="body1">
                    {activeStep + 1} / {passos.length}
                </Typography>

                <Button
                    disabled={isEnd}
                    onClick={() => swiperRef.current?.slideNext()}
                >
                    <ArrowForwardIosIcon />
                </Button>
            </Box>
        </Box>
    );
}

export default ChartPaginacaoAlgoritmo;