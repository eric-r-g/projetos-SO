const ALGO_LABELS = {
    fifo: 'FIFO',
    lru: 'LRU',
    optimal: 'Ótimo',
    clock: 'Clock',
    nru: 'NRU',
    lfu: 'LFU',
    mfu: 'MFU',
};

export function getAlgoLabel(algo) {
    return ALGO_LABELS[algo] || algo?.toUpperCase() || '';
}

export function gerarPassosPaginacao(algo, numFrames, traceText) {
    if (!traceText || !numFrames) return [];

    const refs = traceText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
        .map((l) => {
            const parts = l.split(/\s+/);
            return {
                pageId: Number(parts[0]),
                isWrite: (parts[1] || 'R').toUpperCase() === 'W',
            };
        });

    const frames = Array.from({ length: numFrames }, (_, idx) => ({
        frameIdx: idx,
        pageId: null,
        loadedAt: -1,
        lastUsed: -1,
        refBit: 0,
        modBit: 0,
        freq: 0,
    }));

    let clockPtr = 0;
    const passos = [];

    let faltas = 0;
    let eviccoes = 0;
    let escritasDisco = 0;

    refs.forEach((ref, step) => {
        if (algo === 'nru' && step > 0 && step % 4 === 0) {
            frames.forEach((f) => { f.refBit = 0; });
        }

        const existing = frames.find((f) => f.pageId === ref.pageId);
        let status = 'HIT';
        let targetFrameIdx = -1;
        let evictedPage = null;
        let wroteToDisk = false;

        if (existing) {
            targetFrameIdx = existing.frameIdx;
            existing.lastUsed = step;
            existing.refBit = 1;
            existing.freq += 1;
            if (ref.isWrite) existing.modBit = 1;
        } else {
            status = 'MISS';
            faltas += 1;

            let target = frames.find((f) => f.pageId === null);

            if (!target) {
                eviccoes += 1;
                if (algo === 'fifo') {
                    target = [...frames].sort((a, b) => a.loadedAt - b.loadedAt)[0];
                } else if (algo === 'lru') {
                    target = [...frames].sort((a, b) => a.lastUsed - b.lastUsed)[0];
                } else if (algo === 'optimal') {
                    target = [...frames].sort((a, b) => {
                        const nextA = refs.slice(step + 1).findIndex((r) => r.pageId === a.pageId);
                        const nextB = refs.slice(step + 1).findIndex((r) => r.pageId === b.pageId);
                        const distA = nextA === -1 ? Infinity : nextA;
                        const distB = nextB === -1 ? Infinity : nextB;
                        if (distB !== distA) return distB - distA;
                        return a.loadedAt - b.loadedAt;
                    })[0];
                } else if (algo === 'clock') {
                    while (frames[clockPtr].refBit === 1) {
                        frames[clockPtr].refBit = 0;
                        clockPtr = (clockPtr + 1) % numFrames;
                    }
                    target = frames[clockPtr];
                    clockPtr = (clockPtr + 1) % numFrames;
                } else if (algo === 'nru') {
                    target = [...frames].sort((a, b) => {
                        const classA = 2 * a.refBit + a.modBit;
                        const classB = 2 * b.refBit + b.modBit;
                        if (classA !== classB) return classA - classB;
                        return a.loadedAt - b.loadedAt;
                    })[0];
                } else if (algo === 'lfu') {
                    target = [...frames].sort((a, b) => {
                        if (a.freq !== b.freq) return a.freq - b.freq;
                        return a.loadedAt - b.loadedAt;
                    })[0];
                } else if (algo === 'mfu') {
                    target = [...frames].sort((a, b) => {
                        if (b.freq !== a.freq) return b.freq - a.freq;
                        return a.loadedAt - b.loadedAt;
                    })[0];
                }

                evictedPage = target.pageId;
                if (target.modBit === 1) {
                    escritasDisco += 1;
                    wroteToDisk = true;
                }
            }

            targetFrameIdx = target.frameIdx;
            target.pageId = ref.pageId;
            target.loadedAt = step;
            target.lastUsed = step;
            target.refBit = 1;
            target.modBit = ref.isWrite ? 1 : 0;
            target.freq = 1;
        }

        const snapshotFrames = frames.map((f) => ({
            frameIdx: f.frameIdx,
            pageId: f.pageId,
            refBit: f.refBit,
            modBit: f.modBit,
            freq: f.freq,
            isModifiedNow: f.frameIdx === targetFrameIdx,
            isClockPointer: algo === 'clock' && f.frameIdx === clockPtr,
        }));

        passos.push({
            stepIndex: step,
            totalPassos: refs.length,
            ref,
            status,
            evictedPage,
            wroteToDisk,
            algo,
            numFrames,
            framesSnapshot: snapshotFrames,
            faltas,
            taxaFaltas: faltas / (step + 1),
            eviccoes,
            escritasDisco,
        });
    });

    return passos;
}