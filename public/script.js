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

           
           // 4. SMART SCORING (Dynamic Recruiter Logic)
            let finalScore = 0;
            const text = (data.text || "").toLowerCase(); // Ensure text is defined

            // Check for JD-specific matching first
            if (jdText && jdText.length > 20) {
                // High-IQ Logic: Calculate word-for-word intersection
                const jdWords = jdText.toLowerCase().split(/\W+/).filter(w => w.length > 4);
                const uniqueJdWords = [...new Set(jdWords)];
                const matches = uniqueJdWords.filter(word => text.includes(word));
                
                // Base match on the percentage of JD words found in Resume
                let matchPercentage = (matches.length / uniqueJdWords.length) * 100;
                
                // Add Recruiter Heuristic Bonuses
                if (hasMetrics) matchPercentage += 10; 
                if (hasProjects) matchPercentage += 10;

                finalScore = Math.round(matchPercentage);
            } else {
                // Fallback Logic: Score based on the global Skill Bank
                let skillScore = (foundSkills.length / 12) * 100; // Aiming for 12 skills
                if (hasMetrics) skillScore += 5;
                if (hasProjects) skillScore += 5;
                
                finalScore = Math.round(skillScore);
            }

            // Cap at 98% (Recruiters know 100% is impossible in reality!)
            finalScore = Math.max(0, Math.min(finalScore, 98));

            // Send Result
            res.json({ 
                score: finalScore, 
                skills: [...new Set(foundSkills)], // Using 'skills' to match your HTML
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