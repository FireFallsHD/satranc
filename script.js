// Satranç taşları için Unicode karakterler
const PIECES = {
    'white': {
        'king': '♔',
        'queen': '♕',
        'rook': '♖',
        'bishop': '♗',
        'knight': '♘',
        'pawn': '♙'
    },
    'black': {
        'king': '♚',
        'queen': '♛',
        'rook': '♜',
        'bishop': '♝',
        'knight': '♞',
        'pawn': '♟'
    }
};

class ChessGame {
    constructor() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.gameOver = false;
        this.botMode = false;
        this.botColor = 'black';
        this.init();
    }

    initializeBoard() {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Siyah taşlar
        board[0][0] = { type: 'rook', color: 'black' };
        board[0][1] = { type: 'knight', color: 'black' };
        board[0][2] = { type: 'bishop', color: 'black' };
        board[0][3] = { type: 'queen', color: 'black' };
        board[0][4] = { type: 'king', color: 'black' };
        board[0][5] = { type: 'bishop', color: 'black' };
        board[0][6] = { type: 'knight', color: 'black' };
        board[0][7] = { type: 'rook', color: 'black' };
        for (let i = 0; i < 8; i++) {
            board[1][i] = { type: 'pawn', color: 'black' };
        }

        // Beyaz taşlar
        board[7][0] = { type: 'rook', color: 'white' };
        board[7][1] = { type: 'knight', color: 'white' };
        board[7][2] = { type: 'bishop', color: 'white' };
        board[7][3] = { type: 'queen', color: 'white' };
        board[7][4] = { type: 'king', color: 'white' };
        board[7][5] = { type: 'bishop', color: 'white' };
        board[7][6] = { type: 'knight', color: 'white' };
        board[7][7] = { type: 'rook', color: 'white' };
        for (let i = 0; i < 8; i++) {
            board[6][i] = { type: 'pawn', color: 'white' };
        }

        return board;
    }

    init() {
        this.renderBoard();
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('botModeBtn').addEventListener('click', () => this.toggleBotMode());
    }

    renderBoard() {
        const boardElement = document.getElementById('chessboard');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    square.textContent = PIECES[piece.color][piece.type];
                    square.classList.add('piece');
                }

                square.addEventListener('click', () => this.handleSquareClick(row, col));
                boardElement.appendChild(square);
            }
        }

        this.updateUI();
    }

    handleSquareClick(row, col) {
        if (this.gameOver) return;
        
        // Bot modu açıksa ve bot'un sırasıysa, kullanıcı hamle yapamaz
        if (this.botMode && this.currentPlayer === this.botColor) return;

        const piece = this.board[row][col];
        const squareElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);

        // Eğer bir kare seçiliyse ve tıklanan kare o kare ise, seçimi kaldır
        if (this.selectedSquare && this.selectedSquare.row === row && this.selectedSquare.col === col) {
            this.clearSelection();
            return;
        }

        // Eğer bir kare seçiliyse ve tıklanan kare geçerli bir hamle ise, hamleyi yap
        if (this.selectedSquare) {
            const moves = this.getValidMoves(this.selectedSquare.row, this.selectedSquare.col);
            const move = moves.find(m => m.row === row && m.col === col);
            
            if (move) {
                this.makeMove(this.selectedSquare.row, this.selectedSquare.col, row, col);
                this.clearSelection();
            } else if (piece && piece.color === this.currentPlayer) {
                // Farklı bir kendi taşını seç
                this.selectSquare(row, col);
            } else {
                this.clearSelection();
            }
        } else if (piece && piece.color === this.currentPlayer) {
            // Yeni bir taş seç
            this.selectSquare(row, col);
        }
    }

    selectSquare(row, col) {
        this.clearSelection();
        this.selectedSquare = { row, col };
        
        const squareElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        squareElement.classList.add('selected');

        const moves = this.getValidMoves(row, col);
        moves.forEach(move => {
            const moveSquare = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
            if (this.board[move.row][move.col]) {
                moveSquare.classList.add('possible-capture');
            } else {
                moveSquare.classList.add('possible-move');
            }
        });
    }

    clearSelection() {
        this.selectedSquare = null;
        document.querySelectorAll('.square').forEach(sq => {
            sq.classList.remove('selected', 'possible-move', 'possible-capture');
        });
    }

    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        const moves = [];
        const directions = {
            rook: [[-1,0], [1,0], [0,-1], [0,1]],
            bishop: [[-1,-1], [-1,1], [1,-1], [1,1]],
            queen: [[-1,0], [1,0], [0,-1], [0,1], [-1,-1], [-1,1], [1,-1], [1,1]],
            king: [[-1,0], [1,0], [0,-1], [0,1], [-1,-1], [-1,1], [1,-1], [1,1]],
            knight: [[-2,-1], [-2,1], [-1,-2], [-1,2], [1,-2], [1,2], [2,-1], [2,1]],
            pawn: piece.color === 'white' 
                ? [[-1,0], [-2,0], [-1,-1], [-1,1]]
                : [[1,0], [2,0], [1,-1], [1,1]]
        };

        if (piece.type === 'pawn') {
            // Piyon hareketleri
            const dir = piece.color === 'white' ? -1 : 1;
            const startRow = piece.color === 'white' ? 6 : 1;

            // İleri hareket
            if (this.isValidPosition(row + dir, col) && !this.board[row + dir][col]) {
                moves.push({ row: row + dir, col: col });
                
                // İlk hamlede 2 kare ileri
                if (row === startRow && !this.board[row + 2*dir][col]) {
                    moves.push({ row: row + 2*dir, col: col });
                }
            }

            // Çapraz yeme
            for (let dc of [-1, 1]) {
                if (this.isValidPosition(row + dir, col + dc)) {
                    const target = this.board[row + dir][col + dc];
                    if (target && target.color !== piece.color) {
                        moves.push({ row: row + dir, col: col + dc });
                    }
                }
            }
        } else if (piece.type === 'knight') {
            // At hareketleri
            directions.knight.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidPosition(newRow, newCol)) {
                    const target = this.board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                }
            });
        } else if (piece.type === 'king') {
            // Şah hareketleri (sadece 1 kare)
            directions.king.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidPosition(newRow, newCol)) {
                    const target = this.board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        // Şah kendini şah altında bırakan hamle yapamaz
                        if (!this.wouldBeInCheck(row, col, newRow, newCol, piece.color)) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
            });
        } else {
            // Kale, fil, vezir hareketleri (çoklu kare)
            const dirs = directions[piece.type];
            dirs.forEach(([dr, dc]) => {
                for (let i = 1; i < 8; i++) {
                    const newRow = row + dr * i;
                    const newCol = col + dc * i;
                    
                    if (!this.isValidPosition(newRow, newCol)) break;
                    
                    const target = this.board[newRow][newCol];
                    if (!target) {
                        moves.push({ row: newRow, col: newCol });
                    } else {
                        if (target.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break;
                    }
                }
            });
        }

        // Şah altında kalan hamleleri filtrele
        return moves.filter(move => {
            return !this.wouldBeInCheck(row, col, move.row, move.col, piece.color);
        });
    }

    wouldBeInCheck(fromRow, fromCol, toRow, toCol, color) {
        // Geçici olarak hamleyi yap
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = null;

        const inCheck = this.isInCheck(color);

        // Hamleyi geri al
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;

        return inCheck;
    }

    isInCheck(color) {
        // Şahın konumunu bul
        let kingRow = -1, kingCol = -1;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingRow = row;
                    kingCol = col;
                    break;
                }
            }
            if (kingRow !== -1) break;
        }

        if (kingRow === -1) return false;

        // Rakip taşların şahı tehdit edip etmediğini kontrol et
        const opponentColor = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = this.getRawMoves(row, col, true);
                    if (moves.some(m => m.row === kingRow && m.col === kingCol)) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    getRawMoves(row, col, ignoreCheck = false) {
        const piece = this.board[row][col];
        if (!piece) return [];

        const moves = [];
        const directions = {
            rook: [[-1,0], [1,0], [0,-1], [0,1]],
            bishop: [[-1,-1], [-1,1], [1,-1], [1,1]],
            queen: [[-1,0], [1,0], [0,-1], [0,1], [-1,-1], [-1,1], [1,-1], [1,1]],
            king: [[-1,0], [1,0], [0,-1], [0,1], [-1,-1], [-1,1], [1,-1], [1,1]],
            knight: [[-2,-1], [-2,1], [-1,-2], [-1,2], [1,-2], [1,2], [2,-1], [2,1]],
            pawn: piece.color === 'white' 
                ? [[-1,0], [-2,0], [-1,-1], [-1,1]]
                : [[1,0], [2,0], [1,-1], [1,1]]
        };

        if (piece.type === 'pawn') {
            const dir = piece.color === 'white' ? -1 : 1;
            const startRow = piece.color === 'white' ? 6 : 1;

            if (this.isValidPosition(row + dir, col) && !this.board[row + dir][col]) {
                moves.push({ row: row + dir, col: col });
                if (row === startRow && !this.board[row + 2*dir][col]) {
                    moves.push({ row: row + 2*dir, col: col });
                }
            }

            for (let dc of [-1, 1]) {
                if (this.isValidPosition(row + dir, col + dc)) {
                    const target = this.board[row + dir][col + dc];
                    if (target && target.color !== piece.color) {
                        moves.push({ row: row + dir, col: col + dc });
                    }
                }
            }
        } else if (piece.type === 'knight') {
            directions.knight.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidPosition(newRow, newCol)) {
                    const target = this.board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                }
            });
        } else if (piece.type === 'king') {
            directions.king.forEach(([dr, dc]) => {
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidPosition(newRow, newCol)) {
                    const target = this.board[newRow][newCol];
                    if (!target || target.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                }
            });
        } else {
            const dirs = directions[piece.type];
            dirs.forEach(([dr, dc]) => {
                for (let i = 1; i < 8; i++) {
                    const newRow = row + dr * i;
                    const newCol = col + dc * i;
                    
                    if (!this.isValidPosition(newRow, newCol)) break;
                    
                    const target = this.board[newRow][newCol];
                    if (!target) {
                        moves.push({ row: newRow, col: newCol });
                    } else {
                        if (target.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break;
                    }
                }
            });
        }

        return moves;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const captured = this.board[toRow][toCol];

        // Hamleyi kaydet
        this.moveHistory.push({
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: { ...piece },
            captured: captured ? { ...captured } : null
        });

        // Hamleyi yap
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Piyon terfisi (basitleştirilmiş - otomatik vezir)
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.board[toRow][toCol] = { type: 'queen', color: piece.color };
        }

        // Sırayı değiştir
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

        // Oyun durumunu kontrol et
        this.checkGameStatus();

        this.renderBoard();
        this.updateMoveHistory();

        // Bot modu açıksa ve bot'un sırasıysa, bot hamle yapsın
        if (this.botMode && this.currentPlayer === this.botColor && !this.gameOver) {
            setTimeout(() => this.makeBotMove(), 500);
        }
    }

    checkGameStatus() {
        const inCheck = this.isInCheck(this.currentPlayer);
        const hasValidMoves = this.hasValidMoves(this.currentPlayer);

        if (inCheck && !hasValidMoves) {
            this.gameOver = true;
            const winner = this.currentPlayer === 'white' ? 'Siyah' : 'Beyaz';
            document.getElementById('gameStatus').textContent = `Şah Mat! ${winner} Kazandı!`;
        } else if (!inCheck && !hasValidMoves) {
            this.gameOver = true;
            document.getElementById('gameStatus').textContent = 'Berabere (Pat)!';
        } else if (inCheck) {
            document.getElementById('gameStatus').textContent = 'Şah!';
        } else {
            document.getElementById('gameStatus').textContent = 'Oyun Devam Ediyor';
        }
    }

    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = this.getValidMoves(row, col);
                    if (moves.length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    updateUI() {
        const playerText = this.currentPlayer === 'white' ? 'Beyaz' : 'Siyah';
        document.getElementById('currentPlayer').textContent = playerText;

        // Şah altındaki kareyi vurgula
        document.querySelectorAll('.square').forEach(sq => {
            sq.classList.remove('in-check');
        });

        if (this.isInCheck(this.currentPlayer)) {
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = this.board[row][col];
                    if (piece && piece.type === 'king' && piece.color === this.currentPlayer) {
                        const kingSquare = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                        if (kingSquare) {
                            kingSquare.classList.add('in-check');
                        }
                    }
                }
            }
        }
    }

    updateMoveHistory() {
        const moveList = document.getElementById('moveList');
        moveList.innerHTML = '';

        this.moveHistory.forEach((move, index) => {
            const moveItem = document.createElement('div');
            moveItem.className = 'move-item';
            const from = String.fromCharCode(97 + move.from.col) + (8 - move.from.row);
            const to = String.fromCharCode(97 + move.to.col) + (8 - move.to.row);
            const captured = move.captured ? ` (${move.captured.type} yendi)` : '';
            moveItem.textContent = `${index + 1}. ${from} → ${to}${captured}`;
            moveList.appendChild(moveItem);
        });

        moveList.scrollTop = moveList.scrollHeight;
    }

    undo() {
        if (this.moveHistory.length === 0 || this.gameOver) return;

        const lastMove = this.moveHistory.pop();
        this.board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
        this.board[lastMove.to.row][lastMove.to.col] = lastMove.captured;

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.gameOver = false;

        this.renderBoard();
        this.updateMoveHistory();
        document.getElementById('gameStatus').textContent = 'Oyun Devam Ediyor';
    }

    toggleBotMode() {
        this.botMode = !this.botMode;
        const btn = document.getElementById('botModeBtn');
        btn.textContent = `Bot Modu: ${this.botMode ? 'Açık' : 'Kapalı'}`;
        btn.classList.toggle('active', this.botMode);
        
        // Eğer bot modu açıldıysa ve bot'un sırasıysa, bot hamle yapsın
        if (this.botMode && this.currentPlayer === this.botColor && !this.gameOver) {
            setTimeout(() => this.makeBotMove(), 500);
        }
    }

    makeBotMove() {
        if (this.gameOver || this.currentPlayer !== this.botColor) return;

        // Açılış teorisi - ilk 10 hamlede önceden tanımlanmış açılışları kullan
        const openingMove = this.getOpeningMove();
        if (openingMove) {
            this.makeMove(openingMove.from.row, openingMove.from.col, openingMove.to.row, openingMove.to.col);
            return;
        }

        const bestMove = this.findBestMove();
        if (bestMove) {
            this.makeMove(bestMove.from.row, bestMove.from.col, bestMove.to.row, bestMove.to.col);
        } else {
            // Eğer hiç hamle bulunamazsa, en azından rastgele bir güvenli hamle yap
            const allMoves = this.getAllMoves(this.botColor);
            const safeMoves = allMoves.filter(move => 
                !this.wouldBeInCheck(
                    move.from.row, move.from.col,
                    move.to.row, move.to.col,
                    this.botColor
                )
            );
            
            if (safeMoves.length > 0) {
                const randomMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];
                this.makeMove(randomMove.from.row, randomMove.from.col, randomMove.to.row, randomMove.to.col);
            } else if (allMoves.length > 0) {
                // Hiç güvenli hamle yoksa, en azından bir hamle yap (zorunlu durum)
                const randomMove = allMoves[Math.floor(Math.random() * allMoves.length)];
                this.makeMove(randomMove.from.row, randomMove.from.col, randomMove.to.row, randomMove.to.col);
            }
        }
    }

    getOpeningMove() {
        // İlk 10 hamlede açılış teorisi kullan
        if (this.moveHistory.length >= 10) return null;
        
        const moveCount = this.moveHistory.length;
        const isBlack = this.botColor === 'black';
        
        // İlk hamle (siyah için)
        if (moveCount === 0 && isBlack) {
            // Beyazın ilk hamlesine göre cevap ver
            if (this.moveHistory.length === 0) {
                // Beyaz henüz hamle yapmadıysa, e4'e karşı e5 veya c5 (Sicilian)
                // Şimdilik e5 ile başla (klasik)
                return { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } }; // e5
            }
        }
        
        // Hamle geçmişini analiz et
        if (this.moveHistory.length > 0) {
            const lastMove = this.moveHistory[this.moveHistory.length - 1];
            const lastMoveNotation = this.getMoveNotation(lastMove);
            
            // Beyazın hamlelerine göre açılış seç
            if (isBlack) {
                // 1. e4 e5
                if (moveCount === 1 && lastMoveNotation === 'e2e4') {
                    return { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } }; // e5
                }
                
                // 2. Nf3 Nc6 (Klasik)
                if (moveCount === 2 && lastMoveNotation === 'g1f3') {
                    return { from: { row: 0, col: 1 }, to: { row: 2, col: 2 } }; // Nc6
                }
                
                // 3. Four Knights: Nc3 Nf6
                if (moveCount === 3 && lastMoveNotation === 'b1c3') {
                    return { from: { row: 0, col: 6 }, to: { row: 2, col: 5 } }; // Nf6
                }
                
                // 4. Bb5 (Ruy Lopez) - Caro-Kann veya French
                if (moveCount === 3 && lastMoveNotation === 'f1b5') {
                    // Caro-Kann: c6
                    if (this.moveHistory[0].to.row === 3 && this.moveHistory[0].to.col === 4) {
                        return { from: { row: 1, col: 2 }, to: { row: 2, col: 2 } }; // c6
                    }
                }
                
                // 1. e4 c6 (Caro-Kann)
                if (moveCount === 1 && lastMoveNotation === 'e2e4') {
                    // Rastgele Caro-Kann veya e5 seç
                    const useCaroKann = Math.random() > 0.5;
                    if (useCaroKann) {
                        return { from: { row: 1, col: 2 }, to: { row: 2, col: 2 } }; // c6 (Caro-Kann)
                    } else {
                        return { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } }; // e5
                    }
                }
                
                // 1. d4 d5 (Queen's Gambit tarzı)
                if (moveCount === 1 && lastMoveNotation === 'd2d4') {
                    return { from: { row: 1, col: 3 }, to: { row: 3, col: 3 } }; // d5
                }
                
                // 1. Nf3 - Modern
                if (moveCount === 1 && lastMoveNotation === 'g1f3') {
                    return { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } }; // e5 veya c5
                }
            }
        }
        
        // Açılış prensipleri: merkez kontrolü, taş geliştirme
        if (moveCount < 6) {
            const allMoves = this.getAllMoves(this.botColor);
            const safeMoves = allMoves.filter(move => {
                // VEZİRİ AÇILIŞTA OYNATMA - Çok erken vezir oynamak kötü
                const piece = this.board[move.from.row][move.from.col];
                if (piece && piece.type === 'queen' && moveCount < 8) {
                    return false; // İlk 8 hamlede vezir oynatma
                }
                return !this.wouldBeInCheck(
                    move.from.row, move.from.col,
                    move.to.row, move.to.col,
                    this.botColor
                );
            });
            
            // Öncelik sırası:
            // 1. Merkez piyonları (e5, d5, c5)
            // 2. At geliştirme (Nc6, Nf6)
            // 3. Fil geliştirme (Bc5, Bf5)
            // 4. Rok yapma (castling)
            // VEZİR ASLA ERKEN OYNATILMAMALI!
            
            // Merkez piyon hamleleri
            const centerPawnMoves = safeMoves.filter(move => {
                const piece = this.board[move.from.row][move.from.col];
                return piece && piece.type === 'pawn' && 
                       (move.to.col === 3 || move.to.col === 4) &&
                       (move.to.row === 3 || move.to.row === 4);
            });
            
            if (centerPawnMoves.length > 0) {
                return centerPawnMoves[0];
            }
            
            // At geliştirme (merkeze yakın)
            const knightMoves = safeMoves.filter(move => {
                const piece = this.board[move.from.row][move.from.col];
                return piece && piece.type === 'knight' &&
                       (move.to.row === 2 || move.to.row === 5) &&
                       (move.to.col >= 2 && move.to.col <= 5);
            });
            
            if (knightMoves.length > 0) {
                return knightMoves[0];
            }
            
            // Fil geliştirme
            const bishopMoves = safeMoves.filter(move => {
                const piece = this.board[move.from.row][move.from.col];
                return piece && piece.type === 'bishop' &&
                       move.to.row >= 2 && move.to.row <= 5;
            });
            
            if (bishopMoves.length > 0) {
                return bishopMoves[0];
            }
            
            // Vezir hamlelerini filtrele - açılışta vezir oynatma
            const nonQueenMoves = safeMoves.filter(move => {
                const piece = this.board[move.from.row][move.from.col];
                return piece && piece.type !== 'queen';
            });
            
            if (nonQueenMoves.length > 0) {
                return nonQueenMoves[0];
            }
        }
        
        return null;
    }
    
    getMoveNotation(move) {
        const fromCol = String.fromCharCode(97 + move.from.col);
        const fromRow = (8 - move.from.row).toString();
        const toCol = String.fromCharCode(97 + move.to.col);
        const toRow = (8 - move.to.row).toString();
        return fromCol + fromRow + toCol + toRow;
    }

    findBestMove() {
        const allMoves = this.getAllMoves(this.botColor);
        if (allMoves.length === 0) return null;

        // 1200 elo seviyesi: Basit ama etkili minimax (2 derinlik)
        const depth = 2;
        let bestMove = null;
        let bestScore = -Infinity;
        
        // Güvenli hamleleri filtrele
        const safeMoves = allMoves.filter(move => 
            !this.wouldBeInCheck(
                move.from.row, move.from.col,
                move.to.row, move.to.col,
                this.botColor
            )
        );
        
        const movesToEvaluate = safeMoves.length > 0 ? safeMoves : allMoves;
        
        // Hamleleri sırala: taş yeme hamlelerini önce değerlendir
        const capturingMoves = movesToEvaluate.filter(m => this.board[m.to.row][m.to.col] !== null);
        const quietMoves = movesToEvaluate.filter(m => this.board[m.to.row][m.to.col] === null);
        const sortedMoves = [...capturingMoves, ...quietMoves].slice(0, 30); // En fazla 30 hamle değerlendir
        
        // Her hamleyi minimax ile değerlendir
        for (const move of sortedMoves) {
            const originalBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
            this.makeMoveOnBoard(move.from.row, move.from.col, move.to.row, move.to.col);
            
            const score = this.minimax(depth - 1, false, -Infinity, Infinity);
            this.board = originalBoard;
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }
        
        // Eğer hiç hamle bulunamazsa, güvenli bir hamle seç
        if (!bestMove && safeMoves.length > 0) {
            return safeMoves[0];
        }
        
        return bestMove;
    }
    
    minimax(depth, isMaximizing, alpha, beta) {
        // Terminal durum
        if (depth === 0) {
            return this.evaluatePosition();
        }
        
        const currentColor = isMaximizing ? this.botColor : (this.botColor === 'white' ? 'black' : 'white');
        let allMoves = this.getAllMoves(currentColor);
        
        if (allMoves.length === 0) {
            if (this.isInCheck(currentColor)) {
                return isMaximizing ? -50000 : 50000; // Şah mat
            }
            return 0; // Pat
        }
        
        // Güvenli hamleleri filtrele
        const safeMoves = allMoves.filter(move => 
            !this.wouldBeInCheck(move.from.row, move.from.col, move.to.row, move.to.col, currentColor)
        );
        
        if (safeMoves.length === 0) {
            allMoves = allMoves; // Zorunlu durum
        } else {
            allMoves = safeMoves;
        }
        
        // Performans: taş yeme hamlelerini önceliklendir
        const capturingMoves = allMoves.filter(m => this.board[m.to.row][m.to.col] !== null);
        const quietMoves = allMoves.filter(m => this.board[m.to.row][m.to.col] === null);
        const sortedMoves = [...capturingMoves, ...quietMoves].slice(0, 20);
        
        if (isMaximizing) {
            let maxScore = -Infinity;
            for (const move of sortedMoves) {
                const originalBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
                this.makeMoveOnBoard(move.from.row, move.from.col, move.to.row, move.to.col);
                
                const score = this.minimax(depth - 1, false, alpha, beta);
                this.board = originalBoard;
                
                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break;
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (const move of sortedMoves) {
                const originalBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
                this.makeMoveOnBoard(move.from.row, move.from.col, move.to.row, move.to.col);
                
                const score = this.minimax(depth - 1, true, alpha, beta);
                this.board = originalBoard;
                
                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);
                if (beta <= alpha) break;
            }
            return minScore;
        }
    }
    
    evaluatePosition() {
        // 1200 elo seviyesi: Basit ama etkili değerlendirme
        // Standart satranç taş değerleri: Piyon=1, At/Fil=3, Kale=5, Vezir=9
        const pieceValues = {
            'pawn': 100,      // 1 puan
            'knight': 300,    // 3 puan
            'bishop': 300,    // 3 puan
            'rook': 500,      // 5 puan
            'queen': 900,     // 9 puan
            'king': 20000     // Oyun biter
        };
        
        let score = 0;
        const opponentColor = this.botColor === 'white' ? 'black' : 'white';
        
        // 1. Taş değerleri (en önemli)
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    const value = pieceValues[piece.type];
                    if (piece.color === this.botColor) {
                        score += value;
                    } else {
                        score -= value;
                    }
                }
            }
        }
        
        // 2. Şah durumu
        if (this.isInCheck(this.botColor)) {
            score -= 200;
        }
        if (this.isInCheck(opponentColor)) {
            score += 200;
        }
        
        // 3. Taş güvenliği (tehdit altındaki taşlar)
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    const value = pieceValues[piece.type];
                    if (piece.color === this.botColor) {
                        if (this.isSquareUnderAttack(row, col, opponentColor)) {
                            // Tehdit altındaki taşlar için ceza
                            if (piece.type === 'queen') {
                                score -= 800; // Vezir tehdit altında - çok kötü
                            } else if (piece.type === 'king') {
                                score -= 1000; // Şah tehdit altında
                            } else {
                                score -= value * 0.4;
                            }
                        }
                    } else {
                        if (this.isSquareUnderAttack(row, col, this.botColor)) {
                            // Rakip taşları tehdit etmek iyi
                            if (piece.type === 'queen') {
                                score += 400; // Rakip veziri tehdit etmek çok iyi
                            } else {
                                score += value * 0.2;
                            }
                        }
                    }
                }
            }
        }
        
        // 4. Merkez kontrolü (basit)
        const centerSquares = [[3,3], [3,4], [4,3], [4,4]];
        for (const [r, c] of centerSquares) {
            const piece = this.board[r][c];
            if (piece && piece.color === this.botColor) {
                score += 15;
            } else if (piece && piece.color === opponentColor) {
                score -= 15;
            }
        }
        
        // 5. Piyon yapısı (basit)
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'pawn') {
                    if (piece.color === this.botColor) {
                        // İleri piyonlar iyi
                        if (this.botColor === 'white') {
                            score += (7 - row) * 3;
                        } else {
                            score += row * 3;
                        }
                    } else {
                        if (opponentColor === 'white') {
                            score -= (7 - row) * 3;
                        } else {
                            score -= row * 3;
                        }
                    }
                }
            }
        }
        
        return score;
    }
    
    makeMoveOnBoard(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Piyon terfisi
        if (piece && piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.board[toRow][toCol] = { type: 'queen', color: piece.color };
        }
    }
    
    findBestMoveSimple() {
        const allMoves = this.getAllMoves(this.botColor);
        if (allMoves.length === 0) return null;

        // Standart satranç taş değerleri: Piyon=1, At/Fil=3, Kale=5, Vezir=9
        const pieceValues = {
            'pawn': 100,      // 1 puan
            'knight': 300,    // 3 puan
            'bishop': 300,    // 3 puan
            'rook': 500,      // 5 puan
            'queen': 900,     // 9 puan
            'king': 20000     // Oyun biter
        };

        let bestMove = null;
        let bestScore = -Infinity;

        // Önce tüm hamleleri güvenli hamleler ve tehlikeli hamleler olarak ayır
        const safeMoves = [];
        const dangerousMoves = [];

        for (const move of allMoves) {
            const wouldBeInCheck = this.wouldBeInCheck(
                move.from.row, move.from.col,
                move.to.row, move.to.col,
                this.botColor
            );
            
            if (wouldBeInCheck) {
                dangerousMoves.push(move);
            } else {
                safeMoves.push(move);
            }
        }

        // Sadece güvenli hamleleri değerlendir (tehlikeli hamleler sadece zorunlu durumlarda)
        const movesToEvaluate = safeMoves.length > 0 ? safeMoves : dangerousMoves;

        // Her hamleyi değerlendir
        for (const move of movesToEvaluate) {
            let score = 0;
            const piece = this.board[move.from.row][move.from.col];
            const captured = this.board[move.to.row][move.to.col];
            
            // Geçici tahta durumu oluştur
            const tempBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
            tempBoard[move.to.row][move.to.col] = tempBoard[move.from.row][move.from.col];
            tempBoard[move.from.row][move.from.col] = null;
            const originalBoard = this.board;
            const opponentColor = this.botColor === 'white' ? 'black' : 'white';

            // 1. TAŞ DEĞİŞİMİ DEĞERLENDİRMESİ (ÇOK ÖNEMLİ!)
            if (captured) {
                const capturedValue = pieceValues[captured.type];
                const movingPieceValue = pieceValues[piece.type];
                
                // ÖNCE: Rakibin bu taşı geri alıp alamayacağını kontrol et
                this.board = tempBoard;
                const canBeRecaptured = this.isSquareUnderAttack(move.to.row, move.to.col, opponentColor);
                this.board = originalBoard;
                
                // Eğer taşımız yedikten sonra geri alınabilirse, daha dikkatli ol
                if (canBeRecaptured) {
                    // Rakibin en iyi cevabını simüle et
                    const opponentMoves = this.getAllMoves(opponentColor);
                    let worstOutcome = Infinity;
                    
                    for (const oppMove of opponentMoves) {
                        if (oppMove.to.row === move.to.row && oppMove.to.col === move.to.col) {
                            // Rakip taşımızı geri alabilir
                            const recaptureValue = pieceValues[piece.type];
                            worstOutcome = Math.min(worstOutcome, -recaptureValue);
                        }
                    }
                    
                    // Eğer taşımız geri alınabilirse, sadece çok iyi trade'ler yap
                    if (worstOutcome < Infinity) {
                        const netGain = capturedValue - movingPieceValue;
                        if (netGain > 100) {
                            // Sadece önemli bir kazanç varsa yap
                            score += netGain * 3;
                        } else {
                            // Kötü trade, kesinlikle yapma
                            score -= movingPieceValue * 2;
                        }
                    } else {
                        // Geri alınamaz, normal değerlendirme
                        if (capturedValue > movingPieceValue) {
                            score += (capturedValue - movingPieceValue) * 10;
                        } else if (capturedValue === movingPieceValue) {
                            score += capturedValue;
                        } else {
                            const loss = movingPieceValue - capturedValue;
                            score -= loss * 10; // Kötü trade, kesinlikle kaçın
                        }
                    }
                } else {
                    // Geri alınamaz, güvenli yeme
                    if (capturedValue > movingPieceValue) {
                        score += (capturedValue - movingPieceValue) * 10;
                    } else if (capturedValue === movingPieceValue) {
                        score += capturedValue;
                    } else {
                        // Küçük kayıp bile olsa, geri alınamayacaksa dikkatli ol
                        const loss = movingPieceValue - capturedValue;
                        if (loss > 20) {
                            score -= loss * 8; // Kötü trade, kaçın
                        }
                    }
                }
            }

            // 2. KENDİ TAŞLARINI KORUMA
            // Hamle yaptıktan sonra taşın tehdit altında olup olmadığını kontrol et
            this.board = tempBoard;
            
            // Taşın tehdit altında olup olmadığını kontrol et
            const isUnderAttack = this.isSquareUnderAttack(move.to.row, move.to.col, opponentColor);
            this.board = originalBoard;

            if (isUnderAttack) {
                const pieceValue = pieceValues[piece.type];
                
                // VEZİR İÇİN ÖZEL KORUMA - ÇOK ÖNEMLİ!
                if (piece.type === 'queen') {
                    // Veziri tehdit altına sokmak KESİNLİKLE YASAK!
                    score -= 10000; // Çok büyük ceza
                    
                    // Sadece vezir zaten tehdit altındaysa ve çok değerli bir şey kazanıyorsak
                    const wasAlreadyThreatened = this.isSquareUnderAttack(move.from.row, move.from.col, opponentColor);
                    if (wasAlreadyThreatened && captured) {
                        const capturedValue = pieceValues[captured.type];
                        // Sadece vezir veya şah yiyorsak risk al
                        if (capturedValue >= 900) {
                            score += (capturedValue - pieceValue) * 2;
                        } else {
                            // Değersiz taş için veziri riske atma
                            score -= 5000;
                        }
                    } else if (!wasAlreadyThreatened) {
                        // Vezir güvendeydi, şimdi tehdit altında - KESİNLİKLE YAPMA
                        score -= 20000;
                    }
                } else {
                    // Diğer taşlar için normal koruma
                    score -= pieceValue * 1.5;
                    
                    if (captured) {
                        const capturedValue = pieceValues[captured.type];
                        const wasAlreadyThreatened = this.isSquareUnderAttack(move.from.row, move.from.col, opponentColor);
                        if (wasAlreadyThreatened && capturedValue > pieceValue * 1.5) {
                            score += (capturedValue - pieceValue) * 1.5;
                        } else if (!wasAlreadyThreatened) {
                            score -= pieceValue * 2;
                        }
                    }
                }
            } else {
                // Güvenli pozisyon, bonus
                // Vezir için ekstra bonus
                if (piece.type === 'queen') {
                    score += 50; // Veziri güvende tutmak çok önemli
                } else {
                    score += pieceValues[piece.type] * 0.15;
                }
            }

            // 3. RAKİP TAŞLARINI TEHDİT ETME
            // Hamle yaptıktan sonra rakibin hangi taşlarını tehdit edebileceğimizi kontrol et
            this.board = tempBoard;
            const threats = this.getThreatenedPieces(this.botColor, opponentColor);
            this.board = originalBoard;

            for (const threat of threats) {
                score += pieceValues[threat.type] * 0.3; // Tehdit etmek iyi
            }

            // 4. MERKEZ KONTROLÜ
            const centerRows = [3, 4];
            const centerCols = [3, 4];
            if (centerRows.includes(move.to.row) && centerCols.includes(move.to.col)) {
                score += 15;
            }

            // 5. PİYON İLERLEMESİ
            if (piece.type === 'pawn') {
                if (this.botColor === 'black') {
                    score += (7 - move.to.row) * 3; // Siyah için aşağı ilerleme
                } else {
                    score += move.to.row * 3; // Beyaz için yukarı ilerleme
                }
                
                // Piyon terfisi yakınsa bonus
                if ((this.botColor === 'white' && move.to.row === 0) || 
                    (this.botColor === 'black' && move.to.row === 7)) {
                    score += 500; // Terfi çok değerli
                }
            }

            // 6. ŞAH TEHDİDİ
            this.board = tempBoard;
            const opponentInCheck = this.isInCheck(opponentColor);
            this.board = originalBoard;

            if (opponentInCheck) {
                score += 200; // Şah vermek çok iyi
            }

            // 7. KENDİ TAŞLARIMIZI TEHDİTTEN KURTARMA
            // Eğer taşımız tehdit altındaysa ve onu kurtarıyorsak bonus
            const wasThreatened = this.isSquareUnderAttack(move.from.row, move.from.col, opponentColor);
            if (wasThreatened) {
                if (!isUnderAttack) {
                    // Vezir kurtarma çok önemli!
                    if (piece.type === 'queen') {
                        score += 5000; // Veziri kurtardık - ÇOK ÖNEMLİ!
                    } else {
                        score += pieceValues[piece.type] * 1.2;
                    }
                } else {
                    // Taşımız tehdit altındaydı, hala tehdit altında - kötü
                    if (piece.type === 'queen') {
                        score -= 3000; // Vezir hala tehdit altında - çok kötü
                    } else {
                        score -= pieceValues[piece.type] * 0.3;
                    }
                }
            }
            
            // 7.5. VEZİR ÖZEL KORUMA - Veziri korumak için ekstra kontrol
            if (piece.type === 'queen') {
                // Veziri güvenli bir yere taşıyoruz
                if (!isUnderAttack) {
                    score += 100; // Vezir güvende - bonus
                }
                
                // Veziri tehdit altındaki kareye taşımak KESİNLİKLE YASAK
                if (isUnderAttack && !wasThreatened) {
                    score -= 50000; // Veziri gereksiz yere riske atma!
                }
            }
            
            // 8. TAŞLARIMIZI KORUMA - Tehdit altındaki taşları korumak öncelikli
            // Tüm taşlarımızı kontrol et
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const myPiece = this.board[r][c];
                    if (myPiece && myPiece.color === this.botColor && !(r === move.from.row && c === move.from.col)) {
                        if (this.isSquareUnderAttack(r, c, opponentColor)) {
                            // Bu taşımız tehdit altında
                            // Eğer bu hamle onu koruyorsa bonus
                            this.board = tempBoard;
                            const stillThreatened = this.isSquareUnderAttack(r, c, opponentColor);
                            this.board = originalBoard;
                            
                            if (!stillThreatened) {
                                // Vezir koruma çok önemli!
                                if (myPiece.type === 'queen') {
                                    score += 3000; // Veziri koruduk - ÇOK ÖNEMLİ!
                                } else {
                                    score += pieceValues[myPiece.type] * 0.8;
                                }
                            }
                        }
                    }
                }
            }

            // 9. ŞAH ALTINDA KALMA (ÇOK KÖTÜ)
            const wouldBeInCheck = this.wouldBeInCheck(
                move.from.row, move.from.col,
                move.to.row, move.to.col,
                this.botColor
            );
            if (wouldBeInCheck) {
                score -= 50000; // Şah altında kalmak çok kötü - kesinlikle yapma
            }
            
            // 10. GEREKSIZ TAŞ VERMEYİ ENGELLE (ama çok katı olma)
            // Eğer taş yemiyorsak ve taşımız tehdit altına giriyorsa, tercih etme
            if (!captured && isUnderAttack && !wasThreatened) {
                // Taşımız güvendeydi, şimdi tehdit altında ve hiçbir şey kazanmıyoruz
                if (piece.type === 'queen') {
                    score -= 20000; // Veziri gereksiz yere riske atma - KESİNLİKLE YAPMA!
                } else {
                    score -= pieceValues[piece.type] * 0.5;
                }
            }
            
            // 11. DEĞERSİZ TAŞ YEME - Sadece değerli taşlar için risk al
            if (captured && isUnderAttack) {
                const capturedValue = pieceValues[captured.type];
                const pieceValue = pieceValues[piece.type];
                
                // Eğer yediğimiz taş, kaybedeceğimiz taştan çok daha az değerliyse, kaçın
                if (capturedValue < pieceValue * 0.7) {
                    score -= (pieceValue - capturedValue) * 5; // Kötü trade ama çok katı değil
                }
            }
            
            // 12. EN AZINDAN BİR HAMLE YAPABİLMEK İÇİN - Çok negatif skorları düzelt
            // Eğer hamle çok negatif skorlanıyorsa ama başka seçenek yoksa, en azından yapılabilir yap
            if (score < -10000 && movesToEvaluate.length === 1) {
                score = -100; // Zorunlu hamle, çok kötü olsa bile yapılmalı
            }

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        // Eğer hiç iyi hamle yoksa, en azından güvenli bir hamle seç
        // Eşik değerini düşürdük - çok katı olmasın
        if (!bestMove || bestScore < -100000) {
            const validMoves = safeMoves.length > 0 ? safeMoves : allMoves.filter(move => 
                !this.wouldBeInCheck(
                    move.from.row, move.from.col,
                    move.to.row, move.to.col,
                    this.botColor
                )
            );
            if (validMoves.length > 0) {
                // Önce taşlarımızı koruyan hamleleri tercih et
                const defensiveMoves = validMoves.filter(move => {
                    const piece = this.board[move.from.row][move.from.col];
                    const wasThreatened = this.isSquareUnderAttack(move.from.row, move.from.col, 
                        this.botColor === 'white' ? 'black' : 'white');
                    return wasThreatened;
                });
                
                if (defensiveMoves.length > 0) {
                    // Taş koruma hamlelerinden güvenli olanları seç
                    const safeDefensive = defensiveMoves.filter(move => {
                        const tempBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
                        tempBoard[move.to.row][move.to.col] = tempBoard[move.from.row][move.from.col];
                        tempBoard[move.from.row][move.from.col] = null;
                        const originalBoard = this.board;
                        this.board = tempBoard;
                        const isUnderAttack = this.isSquareUnderAttack(move.to.row, move.to.col,
                            this.botColor === 'white' ? 'black' : 'white');
                        this.board = originalBoard;
                        return !isUnderAttack;
                    });
                    
                    if (safeDefensive.length > 0) {
                        return safeDefensive[Math.floor(Math.random() * safeDefensive.length)];
                    }
                    return defensiveMoves[Math.floor(Math.random() * defensiveMoves.length)];
                }
                
                // Taş koruma yoksa, güvenli taş yeme hamlelerini tercih et
                const safeCapturingMoves = validMoves.filter(move => {
                    const captured = this.board[move.to.row][move.to.col];
                    if (!captured) return false;
                    
                    const tempBoard = this.board.map(row => row.map(cell => cell ? {...cell} : null));
                    tempBoard[move.to.row][move.to.col] = tempBoard[move.from.row][move.from.col];
                    tempBoard[move.from.row][move.from.col] = null;
                    const originalBoard = this.board;
                    this.board = tempBoard;
                    const isUnderAttack = this.isSquareUnderAttack(move.to.row, move.to.col,
                        this.botColor === 'white' ? 'black' : 'white');
                    this.board = originalBoard;
                    return !isUnderAttack;
                });
                
                if (safeCapturingMoves.length > 0) {
                    return safeCapturingMoves[Math.floor(Math.random() * safeCapturingMoves.length)];
                }
                
                // Son çare: güvenli hamlelerden birini seç
                return validMoves[Math.floor(Math.random() * validMoves.length)];
            }
        }

        // Eğer hala bestMove yoksa, en azından ilk güvenli hamleyi seç
        if (!bestMove && safeMoves.length > 0) {
            return {
                from: { row: safeMoves[0].from.row, col: safeMoves[0].from.col },
                to: { row: safeMoves[0].to.row, col: safeMoves[0].to.col }
            };
        }
        
        // Son çare: ilk hamleyi seç
        if (!bestMove && allMoves.length > 0) {
            return {
                from: { row: allMoves[0].from.row, col: allMoves[0].from.col },
                to: { row: allMoves[0].to.row, col: allMoves[0].to.col }
            };
        }

        return bestMove;
    }

    isSquareUnderAttack(row, col, byColor) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === byColor) {
                    const moves = this.getRawMoves(r, c, true);
                    if (moves.some(m => m.row === row && m.col === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    getThreatenedPieces(attackerColor, defenderColor) {
        const threatened = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === defenderColor) {
                    if (this.isSquareUnderAttack(row, col, attackerColor)) {
                        threatened.push(piece);
                    }
                }
            }
        }
        return threatened;
    }

    getAllMoves(color) {
        const moves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    for (const move of validMoves) {
                        moves.push({
                            from: { row, col },
                            to: { row: move.row, col: move.col }
                        });
                    }
                }
            }
        }
        return moves;
    }

    reset() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.gameOver = false;
        this.renderBoard();
        document.getElementById('gameStatus').textContent = 'Oyun Devam Ediyor';
        
        // Bot modu açıksa ve bot beyaz oynuyorsa (başlangıçta beyaz oynar)
        if (this.botMode && this.currentPlayer === this.botColor) {
            setTimeout(() => this.makeBotMove(), 500);
        }
    }
}

// Oyunu başlat - DOM yüklendikten sonra
document.addEventListener('DOMContentLoaded', () => {
    window.game = new ChessGame();
});

