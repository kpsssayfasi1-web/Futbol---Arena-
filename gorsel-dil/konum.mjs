// konum-uret.mjs yazar, elle değiştirme
export const KONUM = {
 "1": "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
 "2": "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5",
 "3": "r2q1rk1/ppp2ppp/2np1n2/1B2p1B1/1b2P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 2 8",
 "4": "r2q1rk1/ppp2ppp/3p1n2/1B1Np1B1/1b1nP1b1/3P1N2/PPP2PPP/R2Q1RK1 w - - 4 9",
 "5": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP1b1/3P1N2/PPP2PPP/R2Q1RK1 w - - 2 11",
 "6": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP1b1/3P1N2/PPPQ1PPP/R4RK1 b - - 3 11",
 "7": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP3/3P1b2/PPPQ1PPP/R4RK1 w - - 0 12",
 "8": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP3/3P1b2/PPPQ1PPP/R4RK1 w - - 0 12",
 "9": "r2q1rk1/ppp2p1p/3p1p2/3Np3/3nP3/3P1b2/PPPQ1PPP/R4RK1 w - - 0 13",
 "10": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/3nP3/3P1b2/PPP2PPP/R4RK1 b - - 1 13",
 "11": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4P3/3P1b2/PPP1nPPP/R4RK1 w - - 2 14",
 "12": "r2q1rk1/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2PKP/R4R2 w - - 0 17",
 "13": "r2q2rk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R5RK w - - 4 19",
 "14": "r2q2rk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R5RK w - - 4 19",
 "15": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R6K w - - 0 20",
 "16": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R6K w - - 0 20",
 "17": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/6RK b - - 1 20",
 "18": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/6RK b - - 1 20",
 "19": "r4q1k/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/6RK w - - 2 21",
 "20": "r4q1k/ppp2p1p/3p1Q2/8/4Pp2/3P4/PPP2P1P/6RK b - - 0 21",
 "21": "r6k/ppp2pQp/3p4/8/4Pp2/3P4/PPP2P1P/6RK b - - 0 22",
 "22": "r6k/ppp2pQp/3p4/8/4Pp2/3P4/PPP2P1P/6RK b - - 0 22"
};
export const HAMLELER = [
 {
  "san": "e4",
  "nereden": "e2",
  "nereye": "e4",
  "alinan": false,
  "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"
 },
 {
  "san": "e5",
  "nereden": "e7",
  "nereye": "e5",
  "alinan": false,
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"
 },
 {
  "san": "Nf3",
  "nereden": "g1",
  "nereye": "f3",
  "alinan": false,
  "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2"
 },
 {
  "san": "Nf6",
  "nereden": "g8",
  "nereye": "f6",
  "alinan": false,
  "fen": "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3"
 },
 {
  "san": "Nc3",
  "nereden": "b1",
  "nereye": "c3",
  "alinan": false,
  "fen": "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 3 3"
 },
 {
  "san": "Nc6",
  "nereden": "b8",
  "nereye": "c6",
  "alinan": false,
  "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4"
 },
 {
  "san": "Bb5",
  "nereden": "f1",
  "nereye": "b5",
  "alinan": false,
  "fen": "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 5 4"
 },
 {
  "san": "Bb4",
  "nereden": "f8",
  "nereye": "b4",
  "alinan": false,
  "fen": "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5"
 },
 {
  "san": "O-O",
  "nereden": "e1",
  "nereye": "g1",
  "alinan": false,
  "fen": "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 7 5"
 },
 {
  "san": "O-O",
  "nereden": "e8",
  "nereye": "g8",
  "alinan": false,
  "fen": "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 8 6"
 },
 {
  "san": "d3",
  "nereden": "d2",
  "nereye": "d3",
  "alinan": false,
  "fen": "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 6"
 },
 {
  "san": "d6",
  "nereden": "d7",
  "nereye": "d6",
  "alinan": false,
  "fen": "r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7"
 },
 {
  "san": "Bg5",
  "nereden": "c1",
  "nereye": "g5",
  "alinan": false,
  "fen": "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/1b2P3/2NP1N2/PPP2PPP/R2Q1RK1 b - - 1 7"
 },
 {
  "san": "Bg4",
  "nereden": "c8",
  "nereye": "g4",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/2np1n2/1B2p1B1/1b2P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 2 8"
 },
 {
  "san": "Nd5",
  "nereden": "c3",
  "nereye": "d5",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/2np1n2/1B1Np1B1/1b2P1b1/3P1N2/PPP2PPP/R2Q1RK1 b - - 3 8"
 },
 {
  "san": "Nd4",
  "nereden": "c6",
  "nereye": "d4",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/1B1Np1B1/1b1nP1b1/3P1N2/PPP2PPP/R2Q1RK1 w - - 4 9"
 },
 {
  "san": "Nxb4",
  "nereden": "d5",
  "nereye": "b4",
  "alinan": true,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/1B2p1B1/1N1nP1b1/3P1N2/PPP2PPP/R2Q1RK1 b - - 0 9"
 },
 {
  "san": "Nxb5",
  "nereden": "d4",
  "nereye": "b5",
  "alinan": true,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/1n2p1B1/1N2P1b1/3P1N2/PPP2PPP/R2Q1RK1 w - - 0 10"
 },
 {
  "san": "Nd5",
  "nereden": "b4",
  "nereye": "d5",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/1n1Np1B1/4P1b1/3P1N2/PPP2PPP/R2Q1RK1 b - - 1 10"
 },
 {
  "san": "Nd4",
  "nereden": "b5",
  "nereye": "d4",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP1b1/3P1N2/PPP2PPP/R2Q1RK1 w - - 2 11"
 },
 {
  "san": "Qd2",
  "nereden": "d1",
  "nereye": "d2",
  "alinan": false,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP1b1/3P1N2/PPPQ1PPP/R4RK1 b - - 3 11"
 },
 {
  "san": "Bxf3",
  "nereden": "g4",
  "nereye": "f3",
  "alinan": true,
  "fen": "r2q1rk1/ppp2ppp/3p1n2/3Np1B1/3nP3/3P1b2/PPPQ1PPP/R4RK1 w - - 0 12"
 },
 {
  "san": "Bxf6",
  "nereden": "g5",
  "nereye": "f6",
  "alinan": true,
  "fen": "r2q1rk1/ppp2ppp/3p1B2/3Np3/3nP3/3P1b2/PPPQ1PPP/R4RK1 b - - 0 12"
 },
 {
  "san": "gxf6",
  "nereden": "g7",
  "nereye": "f6",
  "alinan": true,
  "fen": "r2q1rk1/ppp2p1p/3p1p2/3Np3/3nP3/3P1b2/PPPQ1PPP/R4RK1 w - - 0 13"
 },
 {
  "san": "Qh6",
  "nereden": "d2",
  "nereye": "h6",
  "alinan": false,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/3nP3/3P1b2/PPP2PPP/R4RK1 b - - 1 13"
 },
 {
  "san": "Ne2+",
  "nereden": "d4",
  "nereye": "e2",
  "alinan": false,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4P3/3P1b2/PPP1nPPP/R4RK1 w - - 2 14"
 },
 {
  "san": "Kh1",
  "nereden": "g1",
  "nereye": "h1",
  "alinan": false,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4P3/3P1b2/PPP1nPPP/R4R1K b - - 3 14"
 },
 {
  "san": "Bxg2+",
  "nereden": "f3",
  "nereye": "g2",
  "alinan": true,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4P3/3P4/PPP1nPbP/R4R1K w - - 0 15"
 },
 {
  "san": "Kxg2",
  "nereden": "h1",
  "nereye": "g2",
  "alinan": true,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4P3/3P4/PPP1nPKP/R4R2 b - - 0 15"
 },
 {
  "san": "Nf4+",
  "nereden": "e2",
  "nereye": "f4",
  "alinan": false,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/3Np3/4Pn2/3P4/PPP2PKP/R4R2 w - - 1 16"
 },
 {
  "san": "Nxf4",
  "nereden": "d5",
  "nereye": "f4",
  "alinan": true,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/4p3/4PN2/3P4/PPP2PKP/R4R2 b - - 0 16"
 },
 {
  "san": "exf4",
  "nereden": "e5",
  "nereye": "f4",
  "alinan": true,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2PKP/R4R2 w - - 0 17"
 },
 {
  "san": "Kh1",
  "nereden": "g2",
  "nereye": "h1",
  "alinan": false,
  "fen": "r2q1rk1/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R4R1K b - - 1 17"
 },
 {
  "san": "Kh8",
  "nereden": "g8",
  "nereye": "h8",
  "alinan": false,
  "fen": "r2q1r1k/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R4R1K w - - 2 18"
 },
 {
  "san": "Rg1",
  "nereden": "f1",
  "nereye": "g1",
  "alinan": false,
  "fen": "r2q1r1k/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R5RK b - - 3 18"
 },
 {
  "san": "Rg8",
  "nereden": "f8",
  "nereye": "g8",
  "alinan": false,
  "fen": "r2q2rk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R5RK w - - 4 19"
 },
 {
  "san": "Rxg8+",
  "nereden": "g1",
  "nereye": "g8",
  "alinan": true,
  "fen": "r2q2Rk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R6K b - - 0 19"
 },
 {
  "san": "Qxg8",
  "nereden": "d8",
  "nereye": "g8",
  "alinan": true,
  "fen": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R6K w - - 0 20"
 },
 {
  "san": "Rg1",
  "nereden": "a1",
  "nereye": "g1",
  "alinan": false,
  "fen": "r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/6RK b - - 1 20"
 },
 {
  "san": "Qf8",
  "nereden": "g8",
  "nereye": "f8",
  "alinan": false,
  "fen": "r4q1k/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/6RK w - - 2 21"
 },
 {
  "san": "Qxf6+",
  "nereden": "h6",
  "nereye": "f6",
  "alinan": true,
  "fen": "r4q1k/ppp2p1p/3p1Q2/8/4Pp2/3P4/PPP2P1P/6RK b - - 0 21"
 },
 {
  "san": "Qg7",
  "nereden": "f8",
  "nereye": "g7",
  "alinan": false,
  "fen": "r6k/ppp2pqp/3p1Q2/8/4Pp2/3P4/PPP2P1P/6RK w - - 1 22"
 },
 {
  "san": "Qxg7#",
  "nereden": "f6",
  "nereye": "g7",
  "alinan": true,
  "fen": "r6k/ppp2pQp/3p4/8/4Pp2/3P4/PPP2P1P/6RK b - - 0 22"
 }
];
export const LEGAL = 'rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7';
