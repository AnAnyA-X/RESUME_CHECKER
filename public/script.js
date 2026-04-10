const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json()); // Crucial for reading JSON bodies

// 1. Serve the frontend files
app.use(express.static(path.join(__dirname, 'public')));

// 2. SAFETY: Auto-create the 'uploads' folder
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
    console.log("📁 Created 'uploads' folder automatically.");
}

const upload = multer({ dest: 'uploads/' });

// 4. The Main Upload Route
app.post('/upload', upload.single('resume'), async (req, res) => {
    console.log("--- High-IQ Analysis Started ---");
    
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }

        // Grab jdText from the body (if provided)
        const jdText = req.body.jdText || ""; 

        const dataBuffer = fs.readFileSync(req.file.path);
        
        try {
            const data = await pdfParse(dataBuffer);
            // Changed this to 'resumeContent' to avoid naming conflicts on Line 75
            const resumeContent = (data.text || "").toLowerCase();

            // 1. MEGA SKILL BANK
            const skillBank = {
                frontend: ['react', 'next.js', 'tailwind', 'vue', 'angular', 'html5', 'css3', 'javascript'],
                backend: ['node.js', 'express', 'django', 'flask', 'spring boot', 'go', 'python'],
                database: ['postgresql', 'mongodb', 'mysql', 'redis', 'firebase', 'sql'],
                tools: ['docker', 'kubernetes', 'aws', 'azure', 'git', 'github', 'jira'],
                softSkills: ['leadership', 'communication', 'agile', 'scrum', 'problem solving']
            };

            // 2. EXTRACTION LOGIC
            let foundSkills = [];
            for (const category in skillBank) {
                // Now using resumeContent
                const matches = skillBank[category].filter(skill => resumeContent.includes(skill));
                foundSkills.push(...matches);
            }

            // 3. HEURISTIC FEEDBACK
            let feedback = [];
            
            // Now using resumeContent for all regex tests
            const hasProjects = /project|developed|built|github|experience|portfolio/i.test(resumeContent);
            const hasEducation = /education|university|college|btech|degree|school/i.test(resumeContent);
            const hasMetrics = /\d+%|\d+\s?kb|increased|reduced|saved|optimized/i.test(resumeContent);

            if (!hasProjects) feedback.push('💡 Analysis: Missing evidence of practical implementation (Projects/Experience).');
            if (!hasEducation) feedback.push('💡 Analysis: Educational background not clearly detected.');
            if (!hasMetrics) feedback.push('🎯 Recruiter Hint: Add quantifiable metrics (e.g., "Improved performance by 20%").');
            
            if (resumeContent.length < 600) feedback.push('📏 Content: Resume is a bit thin. Expand on your role responsibilities.');

            // 4. SMART SCORING
            let finalScore = 0;

            if (jdText && jdText.length > 20) {
                const jdWords = jdText.toLowerCase().split(/\W+/).filter(w => w.length > 4);
                const uniqueJdWords = [...new Set(jdWords)];
                const matches = uniqueJdWords.filter(word => resumeContent.includes(word));
                
                let matchPercentage = (matches.length / uniqueJdWords.length) * 100;
                
                if (hasMetrics) matchPercentage += 10; 
                if (hasProjects) matchPercentage += 10;

                finalScore = Math.round(matchPercentage);
            } else {
                let skillScore = (foundSkills.length / 12) * 100; 
                if (hasMetrics) skillScore += 5;
                if (hasProjects) skillScore += 5;
                
                finalScore = Math.round(skillScore);
            }

            finalScore = Math.max(0, Math.min(finalScore, 98));

            res.json({ 
                score: finalScore, 
                skills: [...new Set(foundSkills)], 
                feedback: feedback.length > 0 ? feedback : ["✨ ATS Analysis: Your resume follows professional standards!"]
            });

        } catch (pdfErr) {
            console.error("PDF Error:", pdfErr);
            res.status(500).send("Could not read this PDF.");
        }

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