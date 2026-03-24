document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const statusDiv = document.getElementById('status');
    const restartBtn = document.getElementById('restart-btn');

    const BOARD_SIZE = 15;
    let board = []; // 2D array: 0 for empty, 1 for black, 2 for white
    let currentPlayer = 1; // 1 is black, 2 is white
    let gameActive = true;

    // 定義星位
    const starPoints = [
        [3, 3], [3, 11],
        [7, 7],
        [11, 3], [11, 11]
    ];

    // 初始化遊戲
    function initGame() {
        board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
        currentPlayer = 1;
        gameActive = true;
        
        statusDiv.innerHTML = `目前輪到：<span id="current-player" class="black-turn">黑子</span>`;
        renderBoard();
    }

    // 更新狀態顯示
    function updateStatus() {
        if (!gameActive) return;
        const cpSpan = document.getElementById('current-player');
        if (!cpSpan) return;

        if (currentPlayer === 1) {
            cpSpan.textContent = '黑子';
            cpSpan.className = 'black-turn';
        } else {
            cpSpan.textContent = '白子';
            cpSpan.className = 'white-turn';
        }
    }

    // 渲染棋盤
    function renderBoard() {
        boardElement.innerHTML = '';
        for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // 檢查是否為星位
                if (starPoints.some(p => p[0] === row && p[1] === col)) {
                    cell.classList.add('star-point');
                }
                
                cell.addEventListener('click', () => handleCellClick(row, col));

                // 渲染已經在上面的棋子 (如果有)
                if (board[row][col] !== 0) {
                    addPiece(cell, board[row][col]);
                }

                boardElement.appendChild(cell);
            }
        }
    }

    // 處理點擊邏輯
    function handleCellClick(row, col) {
        if (!gameActive || board[row][col] !== 0) return;

        // 放置棋子
        board[row][col] = currentPlayer;
        
        // 找到對應的 DOM 元素
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        addPiece(cell, currentPlayer);

        // 檢查勝利
        if (checkWin(row, col, currentPlayer)) {
            handleWin(currentPlayer);
        } else {
            // 切換玩家
            currentPlayer = currentPlayer === 1 ? 2 : 1;
            updateStatus();
        }
    }

    // 新增棋子 DOM
    function addPiece(cell, player) {
        const piece = document.createElement('div');
        piece.classList.add('piece');
        piece.classList.add(player === 1 ? 'black' : 'white');
        cell.appendChild(piece);
        cell.classList.add('has-piece');
    }

    // 處理勝利
    function handleWin(player) {
        gameActive = false;
        const winnerName = player === 1 ? '黑子' : '白子';
        const winClass = player === 1 ? 'win-text-black' : 'win-text-white';
        statusDiv.innerHTML = `🎉 遊戲結束！獲勝者：<span class="${winClass}">${winnerName}</span>`;
    }

    // 檢查是否獲勝 (需要連續 5 顆子)
    function checkWin(row, col, player) {
        const directions = [
            [1, 0],   // 水平
            [0, 1],   // 垂直
            [1, 1],   // 主對角線 (正斜線)
            [1, -1]   // 副對角線 (反斜線)
        ];

        for (let [dx, dy] of directions) {
            let count = 1;
            let winningPieces = [{row, col}];
            
            // 正向檢查
            for (let step = 1; step < 5; step++) {
                const r = row + step * dy;
                const c = col + step * dx;
                if (isValid(r, c) && board[r][c] === player) {
                    count++;
                    winningPieces.push({row: r, col: c});
                } else {
                    break;
                }
            }

            // 反向檢查
            for (let step = 1; step < 5; step++) {
                const r = row - step * dy;
                const c = col - step * dx;
                if (isValid(r, c) && board[r][c] === player) {
                    count++;
                    winningPieces.push({row: r, col: c});
                } else {
                    break;
                }
            }

            // 遊戲規則是達到或等於 5 子就算贏，如果是超過 5 子（長連）一般五子棋規則有多種變體，
            // 由於只要求基本勝負功能，這裡以 >= 5 為判定勝利，這也是最常見且直接的做法。
            if (count >= 5) {
                highlightWinningPieces(winningPieces);
                return true;
            }
        }
        return false;
    }

    function isValid(row, col) {
        return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
    }

    // 給獲勝的棋子加上動畫
    function highlightWinningPieces(pieces) {
        pieces.forEach(p => {
            const cell = document.querySelector(`.cell[data-row="${p.row}"][data-col="${p.col}"]`);
            if(cell) {
                const piece = cell.querySelector('.piece');
                if(piece) piece.classList.add('win');
            }
        });
    }

    // 綁定重新開始按鈕事件
    restartBtn.addEventListener('click', initGame);

    // 啟動遊戲
    initGame();
});
