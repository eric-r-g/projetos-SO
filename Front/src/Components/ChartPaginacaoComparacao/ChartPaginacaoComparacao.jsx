import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
    layouts,
} from 'chart.js';
import { Card, CardHeader, Box } from '@mui/material';
import { getAlgoLabel } from '../../utils/simularIntervalosFrames';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function ChartPaginacaoComparacao({ methods }) {
    if (!methods || methods.length === 0) return null;

    const labels = methods.map((method) => getAlgoLabel(method.algo));

    const comparisonData = {
        labels,
        datasets: [
            {
                label: 'Faltas de Página',
                data: methods.map((method) => method['Faltas']),
                backgroundColor: 'rgba(255, 99, 132, 0.8)',
            },
            {
                label: 'Evicções',
                data: methods.map((method) => method['Evicções']),
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
            },
            {
                label: 'Escritas em Disco',
                data: methods.map((method) => method['Escritas em disco']),
                backgroundColor: 'rgba(255, 206, 86, 0.8)',
            },
        ],
    };

    const options = {
        responsive: true,
        layout: {
            padding: {
                bottom: 20
            }
        },
        scales: {
            x: {
                ticks: { color: '#ffffff' },
            },
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Quantidade',
                    color: '#ffffff',
                },
                ticks: {
                    color: '#ffffff',
                    stepSize: 1,
                },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
            },
        },
        plugins: {
            legend: {
                display: true,
                labels: {
                    color: '#ffffff',
                },
            },
        },
    };

    return (
        <Card sx={{ border: '2px solid #1e1e1e', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardHeader
                title={`Comparação de desempenho (${methods[0]?.frames} frames)`}
                sx={{ backgroundColor: '#121212' }}
            />
            <Box sx={{ p: 2, width: '100%', boxSizing: 'border-box' }}>
                <Bar data={comparisonData} options={options} />
            </Box>
        </Card>
    );
}

export default ChartPaginacaoComparacao;