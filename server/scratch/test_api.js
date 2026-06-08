const axios = require('axios');

const testCreateListing = async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/food', {
      name: "Test Food",
      description: "Test Description",
      quantity: "5kg",
      expiryDate: "2026-12-31",
      foodType: "cooked_rice",
      hoursSinceCooked: 2,
      isEmergency: false
    }, {
      headers: {
        'x-auth-token': 'YOUR_TOKEN_HERE' // I need a token
      }
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
};

// testCreateListing();
