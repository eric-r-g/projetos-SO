import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const getPageColor = (pageId) => {
    const hue = ((Number(pageId) + 1) * 137.508) % 360;
    return `hsla(${hue.toFixed(1)}, 75%, 55%, 0.88)`;
};

function ChartPaginacao({ passo }) {
    if (!passo || !passo.framesSnapshot) return <p>Carregando gráfico...</p>;

    const { framesSnapshot, algo } = passo;

    const labels = framesSnapshot.map((f) => {
        const ptr = f.isClockPointer ? 'ponteiro > ' : '';
        if (f.pageId === null) return `${ptr}Frame ${f.frameIdx + 1}: [ Vazio ]`;
        return `${ptr}Frame ${f.frameIdx + 1}: Página ${f.pageId}`;
    });

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Estado do Frame',
                data: framesSnapshot.map((f) => (f.pageId !== null ? 1 : 0.12)),
                backgroundColor: framesSnapshot.map((f) =>
                    f.pageId !== null ? getPageColor(f.pageId) : 'rgba(255, 255, 255, 0.08)'
                ),
            },
        ],
    };

    const chartOptions = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                min: 0,
                max: 1,
                display: false,
            },
            y: {
                ticks: {
                    color: '#ffffff',
                    font: {
                        size: 14,
                        weight: 'bold',
                    },
                },
                grid: { display: false },
            },
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const f = framesSnapshot[context.dataIndex];
                        if (f.pageId === null) return 'Frame vazio (.)';

                        const detalhes = [`Página ${f.pageId}`];
                        if (algo === 'clock' || algo === 'nru') detalhes.push(`R=${f.refBit}`);
                        detalhes.push(`M=${f.modBit}`);
                        if (algo === 'lfu' || algo === 'mfu') detalhes.push(`Acessos=${f.freq}`);
                        if (f.isModifiedNow) detalhes.push('(Referenciada neste passo)');

                        return detalhes.join(' | ');
                    },
                },
            },
        },
    };

    const chartHeight = Math.max(140, framesSnapshot.length * 52);

    return (
        <div style={{ position: 'relative', height: `${chartHeight}px`, width: '100%' }}>
            <Bar data={chartData} options={chartOptions} />
        </div>
    );
}

export default ChartPaginacao;