@echo off
echo ============================================
echo  Food-Chain Blockchain Node with Persistence
echo ============================================
echo.

set STATE_FILE=chain-data\blockchain-state.json

if exist %STATE_FILE% (
    echo [INFO] Found saved blockchain state. Loading from: %STATE_FILE%
    echo [INFO] All previous transactions and balances will be restored.
    echo.
    npx hardhat node --state %STATE_FILE%
) else (
    echo [INFO] No saved state found. Starting fresh blockchain.
    echo [INFO] State will be saved to: %STATE_FILE%
    echo.
    npx hardhat node --state %STATE_FILE%
)
