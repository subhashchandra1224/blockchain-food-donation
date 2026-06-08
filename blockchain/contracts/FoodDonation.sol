// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ImpactToken.sol";

contract FoodDonation {
    struct Food {
        uint256 id;
        string name;
        string quantity;
        address donor;
        address ngo;
        bool requested;
        bool completed;
        uint256 timestamp;
    }

    uint256 public foodCount;
    mapping(uint256 => Food) public foods;
    mapping(address => uint256) public impactCredits;
    
    ImpactToken public impactToken;

    event FoodAdded(uint256 indexed id, string name, address indexed donor);
    event FoodRequested(uint256 indexed id, address indexed ngo);
    event FoodCollected(uint256 indexed id, address indexed ngo, address indexed donor);

    constructor(address _tokenAddress) {
        impactToken = ImpactToken(_tokenAddress);
    }

    function addFood(string memory _name, string memory _quantity) public {
        foodCount++;
        foods[foodCount] = Food(
            foodCount,
            _name,
            _quantity,
            msg.sender,
            address(0),
            false,
            false,
            block.timestamp
        );
        emit FoodAdded(foodCount, _name, msg.sender);
    }

    function requestFood(uint256 _id) public {
        Food storage food = foods[_id];
        require(_id > 0 && _id <= foodCount, "Invalid food ID");
        require(!food.requested, "Food already requested");
        require(!food.completed, "Food already collected");
        
        food.ngo = msg.sender;
        food.requested = true;
        
        emit FoodRequested(_id, msg.sender);
    }

    function confirmPickup(uint256 _id) public {
        Food storage food = foods[_id];
        require(_id > 0 && _id <= foodCount, "Invalid food ID");
        require(food.requested, "Food not requested");
        require(!food.completed, "Food already collected");
        
        food.completed = true;
        impactCredits[food.donor] += 10; 
        
        // MINT ACTUAL ERC-20 TOKENS (10 tokens per donation)
        impactToken.mintReward(food.donor, 10 * 10**18);
        
        emit FoodCollected(_id, food.ngo, food.donor);
    }

    function getFood(uint256 _id) public view returns (Food memory) {
        return foods[_id];
    }

    function getImpactCredits(address _user) public view returns (uint256) {
        return impactCredits[_user];
    }
}
