const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// ইমেজ রিসিভ করার জন্য লিমিট বাড়ানো হলো
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // এটাও অ্যাড করলাম সেফটির জন্য

// ফোল্ডার সেটআপ
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, '.')));
app.use('/models', express.static(path.join(__dirname, 'models')));

// ==========================================
// ইমেজ সেভ করার API (Fixed)
// ==========================================
app.post('/save-capture', (req, res) => {
    const { image, name } = req.body;

    if (!image) {
        return res.status(400).send("No image data received");
    }

    const base64Data = image.replace(/^data:image\/png;base64,/, "");
    
    // ১. captures ফোল্ডার আছে কিনা চেক করা, না থাকলে বানানো
    const captureDir = path.join(__dirname, 'captures');
    if (!fs.existsSync(captureDir)){
        fs.mkdirSync(captureDir);
        console.log("Created 'captures' folder automatically.");
    }

    // ২. ফাইলের নাম এবং পাথ সেট করা
    const fileName = `${name}_${Date.now()}.png`;
    const savePath = path.join(captureDir, fileName);

    // ৩. ফাইল সেভ করা
    fs.writeFile(savePath, base64Data, 'base64', (err) => {
        if (err) {
            console.error("Save Error:", err); // কনসোলে এরর ডিটেইলস দেখাবে
            res.status(500).send('Error saving image: ' + err.message);
        } else {
            console.log(`Saved successfully: ${fileName}`);
            res.send('Image Saved Successfully');
        }
    });
});

app.listen(3000, () => {
    console.log('System Ready: http://localhost:3000');
});