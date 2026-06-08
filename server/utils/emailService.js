const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendClaimNotification = async (donorEmail, donorName, foodName, ngoName) => {
    const mailOptions = {
        from: `"Food-chain Platform" <${process.env.EMAIL_USER}>`,
        to: donorEmail,
        subject: '🚀 Your Food Listing has been Claimed!',
        html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #166534;">Hello ${donorName},</h2>
                <p>Great news! Your food listing "<strong>${foodName}</strong>" has just been claimed by <strong>${ngoName}</strong>.</p>
                <p>Please ensure the food is ready for pickup. They will contact you shortly or arrive at your location.</p>
                <br/>
                <p>Thank you for helping us reduce food waste!</p>
                <hr/>
                <footer style="font-size: 0.8em; color: #777;">
                    This is an automated message from the Food-chain Platform.
                </footer>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Claim notification email sent to:', donorEmail);
    } catch (error) {
        console.error('Error sending claim email:', error);
    }
};

exports.sendPickupConfirmation = async (ngoEmail, ngoName, foodName, donorName) => {
    const mailOptions = {
        from: `"Food-chain Platform" <${process.env.EMAIL_USER}>`,
        to: ngoEmail,
        subject: '✅ Pickup Confirmed - Thank You!',
        html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #166534;">Hello ${ngoName},</h2>
                <p>We've confirmed that you have successfully picked up "<strong>${foodName}</strong>" from <strong>${donorName}</strong>.</p>
                <p>The transaction has been recorded on the blockchain for full transparency.</p>
                <br/>
                <p>Keep up the great work in serving the community!</p>
                <hr/>
                <footer style="font-size: 0.8em; color: #777;">
                    This is an automated message from the Food-chain Platform.
                </footer>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Pickup confirmation email sent to:', ngoEmail);
    } catch (error) {
        console.error('Error sending confirmation email:', error);
    }
};
