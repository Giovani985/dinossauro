// ==================== QUEBRA-CABEÇA / JOGO DA MEMÓRIA ====================
    const MEMORY_DINOS = ['🦖', '🦕', '🦈', '🥚', '🌋', '🦴', '🌴', '☄️'];
    let memoryCards = [];
    let flippedIndices = [];
    let matchedPairs = 0;
    let memoryLock = false;

    function openPuzzleModal() {
        if (state.isSleeping) return;
        closeSubMenu();
        document.getElementById('modal-puzzle').classList.remove('hidden');
        initPuzzle();
    }

    function closePuzzleModal() {
        document.getElementById('modal-puzzle').classList.add('hidden');
    }

    function initPuzzle() {
        // Duplica os 8 ícones para formar 16 cartas (8 pares) e embaralha
        const deck = [...MEMORY_DINOS, ...MEMORY_DINOS].sort(() => Math.random() - 0.5);
        memoryCards = deck.map((emoji, index) => ({
            id: index,
            emoji: emoji,
            flipped: false,
            matched: false
        }));
        flippedIndices = [];
        matchedPairs = 0;
        memoryLock = false;
        document.getElementById('puzzle-status').textContent = 'Pares: 0 / 8';
        renderPuzzleGrid();
    }

    function renderPuzzleGrid() {
        const grid = document.getElementById('puzzle-grid');
        grid.innerHTML = '';

        memoryCards.forEach((card, idx) => {
            const btn = document.createElement('button');
            const isRevealed = card.flipped || card.matched;

            btn.className = `rounded-xl text-3xl sm:text-4xl flex items-center justify-center font-bold transition-all duration-200 shadow-md ${
                card.matched
                    ? 'bg-emerald-500 text-white border-2 border-emerald-200 scale-95'
                    : isRevealed
                        ? 'bg-amber-100 text-slate-900 border-2 border-amber-400'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-amber-300 border-2 border-indigo-400'
            }`;

            btn.innerHTML = isRevealed ? card.emoji : '❓';
            btn.onclick = () => flipMemoryCard(idx);
            grid.appendChild(btn);
        });
    }

    function flipMemoryCard(idx) {
        if (memoryLock) return;
        const card = memoryCards[idx];
        if (card.flipped || card.matched) return;

        card.flipped = true;
        flippedIndices.push(idx);
        playSynthTone(520, 'sine', 0.1);
        renderPuzzleGrid();

        if (flippedIndices.length === 2) {
            memoryLock = true;
            const [firstIdx, secondIdx] = flippedIndices;
            const firstCard = memoryCards[firstIdx];
            const secondCard = memoryCards[secondIdx];

            if (firstCard.emoji === secondCard.emoji) {
                // Acertou o par!
                firstCard.matched = true;
                secondCard.matched = true;
                matchedPairs++;
                flippedIndices = [];
                memoryLock = false;
                document.getElementById('puzzle-status').textContent = `Pares: ${matchedPairs} / 8`;
                playSynthTone(660, 'sine', 0.12);
                setTimeout(() => playSynthTone(880, 'sine', 0.18), 110);
                renderPuzzleGrid();

                // Verifica se finalizou todos os pares
                if (matchedPairs === MEMORY_DINOS.length) {
                    state.coins += 2;
                    state.pets[state.activeDino].fun = Math.min(100, state.pets[state.activeDino].fun + 25);
                    updateStatsUI();
                    document.getElementById('puzzle-status').textContent = '🎉 Finalizado! +2 Moedas 🪙!';
                    playSynthTone(987.77, 'sine', 0.35);
                }
            } else {
                // Errou: vira as cartas de volta após 0.8 segundo
                setTimeout(() => {
                    firstCard.flipped = false;
                    secondCard.flipped = false;
                    flippedIndices = [];
                    memoryLock = false;
                    renderPuzzleGrid();
                }, 800);
            }
        }
    }
