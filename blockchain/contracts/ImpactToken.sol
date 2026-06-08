// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ImpactToken
 * @dev ERC-20 Token for rewarding food donors.
 * Tokens are minted by the FoodDonation contract upon successful pickup.
 */
contract ImpactToken is ERC20, Ownable {
    address public donationContract;

    constructor() ERC20("ImpactToken", "IMP") Ownable(msg.sender) {}

    /**
     * @dev Sets the authorized donation contract that can mint tokens.
     */
    function setDonationContract(address _donationContract) external onlyOwner {
        donationContract = _donationContract;
    }

    /**
     * @dev Mints tokens to a donor. Can only be called by the donation contract.
     */
    function mintReward(address _to, uint256 _amount) external {
        require(msg.sender == donationContract, "Only donation contract can mint");
        _mint(_to, _amount);
    }
}
