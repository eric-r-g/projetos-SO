import { Card, CardContent, CardHeader, Box, Typography, Divider } from '@mui/material';
import ChartComandoArmazenamento from "../ChartComandoArmazenamento/ChartComandoArmazenamento";

function isEstadoIgual(atual, anterior) {
    if (!atual || !anterior) return false;
    if (
        atual.ocupado !== anterior.ocupado ||
        atual.livre !== anterior.livre ||
        atual.buracos !== anterior.buracos
    ) {
        return false;
    }

    const blocosAtual = (atual.blocos || []).filter((b) => b.id !== -1 && b.sz > 0);
    const blocosAnterior = (anterior.blocos || []).filter((b) => b.id !== -1 && b.sz > 0);

    if (blocosAtual.length !== blocosAnterior.length) return false;

    return blocosAtual.every((b, i) =>
        b.id === blocosAnterior[i].id &&
        b.ini === blocosAnterior[i].ini &&
        b.sz === blocosAnterior[i].sz
    );
}

function getMensagemErro(comandoAtual, passoData) {
    const partes = (comandoAtual || '').trim().split(/\s+/);
    const op = (partes[0] || '').toLowerCase();

    if (op === 'alloc') {
        const tamanho = partes[1] || '?';
        return `Erro: sem espaço contínuo para ${tamanho} bytes`;
    }
    if (op === 'freeid') {
        return `Erro: ID ${partes[1] || ''} inexistente ou já liberado`;
    }
    if (op === 'freeaddr') {
        return `Erro: endereço @${partes[1] || ''} não é o início de um bloco alocado`;
    }
    return 'Erro: operação inválida';
}

function ChartArmazenamento({ passoData, passoAnterior, passoIndex, totalPassos, comandoAtual }) {
    if (!passoData) return null;

    const cmd = (comandoAtual || '').trim().toLowerCase();
    const isComandoSemErroDeEstado = cmd.startsWith('init') || cmd.startsWith('defrag');

    const isErro =
        passoIndex > 0 &&
        !isComandoSemErroDeEstado &&
        isEstadoIgual(passoData, passoAnterior);

    const usoEfetivoPct = (passoData["uso efetivo"] * 100).toFixed(2);

    const tituloCard = isErro
        ? `Passo ${passoIndex + 1} ${comandoAtual ? ` (${comandoAtual})` : ''}  ${getMensagemErro(comandoAtual, passoData)}`
        : `Passo ${passoIndex + 1} ${comandoAtual ? ` (${comandoAtual})` : ''}`;

    return (
        <Card sx={{ border: '2px solid #1e1e1e', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardHeader
                title={tituloCard}
                sx={{
                    backgroundColor: "#121212",
                    color: "#ffffff"
                }}
            />
            <Box sx={{ pt: 2, px: 2, width: '100%', boxSizing: 'border-box' }}>
                <ChartComandoArmazenamento passoData={passoData} />
            </Box>
            <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', mt: 1, textAlign: 'center' }}>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">Ocupado</Typography>
                        <Typography variant="h5">{passoData.ocupado}B / {passoData.ocupado + passoData.livre}B</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#333' }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">Livre</Typography>
                        <Typography variant="h5">{passoData.livre}B</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#333' }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">Buracos (Frag. Ext.)</Typography>
                        <Typography variant="h5">{passoData.buracos}</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#333' }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">Maior Buraco</Typography>
                        <Typography variant="h5">{passoData["maior buraco"]}B</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ borderRightWidth: 2, borderColor: '#333' }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">Uso Efetivo</Typography>
                        <Typography variant="h5">{usoEfetivoPct}%</Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default ChartArmazenamento;