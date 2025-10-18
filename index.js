import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import { authenticator } from "otplib";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs"); // Enable EJS
app.use(express.static("public")); // Optional, for CSS/images later

const API_KEY = process.env.GAMEFLIP_API_KEY;
const API_SECRET = process.env.GAMEFLIP_API_SECRET;
const BASE_URL = "https://production-gameflip.fingershock.com/api/v1";

// Route to show profile and listings
app.get("/", async (req, res) => {
  try {
    const totp = authenticator.generate(API_SECRET);
    const headers = {
      "Content-Type": "application/json",
      "Authorization": `GFAPI ${API_KEY}:${totp}`,
    };

    // Fetch profile
    const profileRes = await axios.get(`${BASE_URL}/account/me/profile`, { headers });
    const profile = profileRes.data.data || profileRes.data;

    // Fetch listings
    const listingsRes = await axios.get(`${BASE_URL}/listing`, {
      headers,
      params: { owner: profile.owner },
    });

   const listings = listingsRes.data.data || [];

    // Render EJS view
    res.render("index", { profile, listings });
  } catch (error) {
    console.error("Error:", error.response ? error.response.data : error.message);
    res.render("error", { error: error.response ? error.response.data : error.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
