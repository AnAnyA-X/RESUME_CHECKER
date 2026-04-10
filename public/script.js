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
    console.log("--- High-IQ Analysis Started ---");
    
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }

        const dataBuffer = fs.readFileSync(req.file.path);
        
        try {
            const data = await pdfParse(dataBuffer);
            const text = (data.text || "").toLowerCase();

            // 1. MEGA SKILL BANK (Categorized)
            const skillBank = {
                frontend: ['react', 'next.js', 'tailwind', 'vue', 'angular', 'html5', 'css3', 'javascript'],
                backend: ['node.js', 'express', 'django', 'flask', 'spring boot', 'go', 'python'],
                database: ['postgresql', 'mongodb', 'mysql', 'redis', 'firebase', 'sql'],
                tools: ['docker', 'kubernetes', 'aws', 'azure', 'git', 'github', 'jira'],
                softSkills: ['leadership', 'communication', 'agile', 'scrum', 'problem solving']
            };

            // 2. EXTRACTION LOGIC (Recruiter Trait: Categorization)
            let foundSkills = [];
            let totalPossibleSkills = 0;

            for (const category in skillBank) {
                const matches = skillBank[category].filter(skill => text.includes(skill));
                foundSkills.push(...matches);
                totalPossibleSkills += skillBank[category].length;
            }

            // 3. HEURISTIC FEEDBACK (Recruiter Trait: Pattern Recognition)
            let feedback = [];
            
            // Regex for Tech vs Creative Headers
            const hasProjects = /project|developed|built|github|experience|portfolio/i.test(text);
            const hasEducation = /education|university|college|btech|degree|school/i.test(text);
            const hasMetrics = /\d+%|\d+\s?kb|increased|reduced|saved|optimized/i.test(text);

            if (!hasProjects) feedback.push('💡 Analysis: Missing evidence of practical implementation (Projects/Experience).');
            if (!hasEducation) feedback.push('💡 Analysis: Educational background not clearly detected.');
            if (!hasMetrics) feedback.push('🎯 Recruiter Hint: Add quantifiable metrics (e.g., "Improved performance by 20%").');
            
            if (text.length < 600) feedback.push('📏 Content: Resume is a bit thin. Expand on your role responsibilities.');

            // 4. SMART SCORING
            // We weigh found skills and "Recruiter Traits" together
            let baseScore = (foundSkills.length / 15) * 100; // Aiming for 15 key skills for a perfect score
            if (hasMetrics) baseScore += 10; // Bonus for impact
            if (hasProjects) baseScore += 10; // Bonus for projects

            const finalScore = Math.min(Math.round(baseScore), 98); // Cap at 98% for realism

            // Send Result
            res.json({ 
                score: finalScore, 
                found: [...new Set(foundSkills)], // Unique skills only
                feedback: feedback.length > 0 ? feedback : ["✨ ATS Analysis: Your resume follows professional standards!"]
            });

        } catch (pdfErr) {
            res.status(500).send("Could not read this PDF. Is it a scanned image?");
        }

        // Cleanup: Delete the file
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

    } catch (err) {
        console.error("🔥 Global Error:", err.message);
        res.status(500).send("Server Error: " + err.message);
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running: http://localhost:${PORT}`);
});