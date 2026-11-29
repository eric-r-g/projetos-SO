import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
);

function ChartComandoArmazenamento({ passoData }) {
    if (!passoData) return <p>Carregando gráfico...</p>;

    const totalMemoria = passoData.ocupado + passoData.livre;

    const blocosAlocados = (passoData.blocos || [])
        .filter((b) => b.id !== -1 && b.sz > 0)
        .sort((a, b) => a.ini - b.ini);

    const getColorById = (id) => {
        const hue = (id * 137.508) % 360;
        return `hsla(${hue.toFixed(1)}, 75%, 55%, 0.88)`;
    };

    const segmentos = [];
    let cursor = 0;

    blocosAlocados.forEach((bloco) => {
        if (bloco.ini > cursor) {
            segmentos.push({
                tipo: 'livre',
                ini: cursor,
                sz: bloco.ini - cursor,
            });
        }

        segmentos.push({
            tipo: 'alocado',
            id: bloco.id,
            ini: bloco.ini,
            sz: bloco.sz,
        });

        cursor = bloco.ini + bloco.sz;
    });

    if (cursor < totalMemoria) {
        segmentos.push({
            tipo: 'livre',
            ini: cursor,
            sz: totalMemoria - cursor,
        });
    }

    const datasets = segmentos.map((seg) => {
        const isLivre = seg.tipo === 'livre';
        const corBloco = isLivre ? 'rgba(255, 255, 255, 0.08)' : getColorById(seg.id);

        return {
            label: isLivre ? `Livre (${seg.sz}B)` : `ID ${seg.id} (${seg.sz}B)`,
            data: [seg.sz],
            backgroundColor: corBloco,
            meta: seg,
        };
    });

    const chartData = {
        labels: ['Memória'],
        datasets,
    };

    const chartOptions = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: {
                right: 12,
            },
        },
        scales: {
            x: {
                stacked: true,
                min: 0,
                max: totalMemoria,
                title: {
                    display: true,
                    text: `Endereços de Memória`,
                    color: '#ffffff',
                },
                ticks: {
                    color: '#ffffff',
                    stepSize: totalMemoria <= 64 ? 4 : undefined,
                },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
            },
            y: {
                stacked: true,
                display: false,
            },
        },
        plugins: {
            legend: {
                display: true,
                labels: {
                    color: '#ffffff',
                },
            },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const seg = context.dataset.meta;
                        const fim = seg.ini + seg.sz;
                        if (seg.tipo === 'livre') {
                            return `Buraco Livre: ${seg.ini} até ${fim} (${seg.sz} bytes)`;
                        }
                        return `Bloco ${seg.id}: ${seg.ini}B até ${fim}B `;
                    },
                },
            },
        },
    };

    return (
        <div style={{ position: 'relative', height: '140px', width: '100%', maxWidth: '100%' }}>
            <Bar data={chartData} options={chartOptions} />
        </div>
    );
}

export default ChartComandoArmazenamento;