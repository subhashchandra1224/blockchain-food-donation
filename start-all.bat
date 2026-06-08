@echo off
echo ================================================
echo   Food-Chain - Full Application Startup
echo ================================================
echo.
echo This will start:
echo   1. Hardhat Blockchain Node (with persistent state)
echo   2. Backend Server (port 5000)
echo   3. Frontend Dev Server (port 5173)
echo.
echo Open 3 separate terminals and run:
echo.
echo   TERMINAL 1 (Blockchain):
echo   cd blockchain
echo   npx hardhat node --state chain-data/blockchain-state.json
echo.
echo   TERMINAL 2 (Backend):
echo   cd server
echo   node index.js
echo.
echo   TERMINAL 3 (Frontend):
echo   cd client
echo   npm run dev
echo.
echo   After starting blockchain (Terminal 1), run in a 4th terminal:
echo   cd blockchain
echo   npx hardhat run scripts/deploy-once.js --network localhost
echo.
echo ================================================
pause
