const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "frontend")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

// Pricing route
app.post("/calculate-price", (req, res) => {
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "Request body is required" });
    }

    const { wheelSize, serviceType, wheelType, colorType } = req.body;

    if (!wheelSize || !serviceType || !wheelType || !colorType) {
        return res.status(400).json({ error: "wheelSize, serviceType, wheelType and colorType are required" });
    }

    // Base price
    let basePrice = 0;
    if (wheelSize <= 18) basePrice = serviceType === "off_car" ? 120 : 160;
    else if (wheelSize === 19) basePrice = serviceType === "off_car" ? 140 : 180;
    else if (wheelSize === 20) basePrice = serviceType === "off_car" ? 160 : 200;
    else basePrice = serviceType === "off_car" ? 180 : 220;

    // Wheel type addon
    const wheelTypeAddons = { alloy: 0, forged: 20, chrome: 30 };
    const wheelAddon = wheelTypeAddons[wheelType] || 0;

    // Color addon
    const colorAddons = { standard: 0, special: 30, candy: 40 };
    const colorAddon = colorAddons[colorType] || 0;

    const pricePerWheel = basePrice + wheelAddon + colorAddon;
    const totalPrice = pricePerWheel * 4;

    res.json({
        pricePerWheel,
        totalPrice,
        breakdown: { basePrice, wheelAddon, colorAddon }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
