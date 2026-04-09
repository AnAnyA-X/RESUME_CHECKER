const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());

// 1. Serve the frontend files
app.use(express.static(path.join(__dirname, 'public')));

// 2. SAFETY: Auto-create the 'uploads' folder so it never errors
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
    console.log("📁 Created 'uploads' folder automatically.");
}

// 3. Configure Multer
const upload = multer({ dest: 'uploads/' });

// 4. The Main Upload Route
app.post('/upload', upload.single('resume'), async (req, res) => {
    console.log("--- Request Received ---");
    
    try {
        if (!req.file) {
            console.log("❌ No file received");
            return res.status(400).send('No file uploaded.');
        }

        console.log("✅ File received:", req.file.originalname);

        // Read the PDF file
        const dataBuffer = fs.readFileSync(req.file.path);
        
        try {
            const data = await pdfParse(dataBuffer);
            const text = (data.text || "").toLowerCase();

            // Scoring Logic
            const keywords = ['java', 'python', 'react', 'node', 'sql', 'project', 'internship', 'javascript', 'html', 'css'];
            let foundKeywords = keywords.filter(word => text.includes(word));
            
            // Feedback Logic
            let feedback = [];
            if (!text.includes('project')) feedback.push('Missing "Projects" section.');
            if (!text.includes('internship')) feedback.push('Add "Internship" details.');
            if (text.length < 500) feedback.push('Resume content is very short.');

            // Send Result
            res.json({ 
                score: foundKeywords.length, 
                total: keywords.length,
                found: foundKeywords,
                feedback: feedback.length > 0 ? feedback : ["Resume looks great!"]
            });

        } catch (pdfErr) {
            console.log("❌ PDF Parse Error:", pdfErr.message);
            res.status(500).send("Could not read this PDF. Is it a scanned image?");
        }

        // Cleanup: Delete the file after processing
        fs.unlinkSync(req.file.path);

    } catch (err) {
        console.error("🔥 Global Error:", err.message);
        res.status(500).send("Server Error: " + err.message);
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running: http://localhost:${PORT}`);
});