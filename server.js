const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/upload', (req, res) => {
    try {
        const { resumeText, jdText } = req.body;
        const resume = (resumeText || "").toLowerCase();
        const jd = (jdText || "").toLowerCase();

        // 1. Skill Bank for Categories
        const skillBank = {
            "Frontend": ["react", "javascript", "html", "css", "tailwind", "next.js"],
            "Backend": ["node.js", "express", "python", "java", "sql", "mongodb", "postgresql"],
            "Soft Skills": ["problem solving", "communication", "leadership", "agile"],
            "Other Tech": ["git", "github", "docker", "aws", "ai", "nosql"]
        };

        let matchedSkills = [];
        let categoryScores = {};

        // 2. Calculate Category Matches
        Object.keys(skillBank).forEach(cat => {
            const matches = skillBank[cat].filter(s => resume.includes(s));
            matchedSkills.push(...matches);
            // Logic: if they have at least 1 skill in a cat, show progress (max 100%)
            categoryScores[cat] = Math.min(100, Math.round((matches.length / 2) * 100));
        });

        // 3. Overall Scoring & JD Matching
        const jdWords = jd.split(/\W+/).filter(w => w.length > 4);
        const uniqueJd = [...new Set(jdWords)];
        const intersect = uniqueJd.filter(word => resume.includes(word));
        
        // Skill Gaps (Words in JD but not in Resume)
        const gaps = uniqueJd.filter(word => !resume.includes(word)).slice(0, 4);

        let finalScore = Math.round((intersect.length / uniqueJd.length) * 100);
        finalScore = Math.min(98, Math.max(5, finalScore));

        // 4. Heuristics (Your logic)
        let feedback = [];
        if (!/project|built|developed/i.test(resume)) feedback.push("💡 Add practical projects.");
        if (!/\d+%|increased|optimized/i.test(resume)) feedback.push("🎯 Add quantifiable metrics.");

        res.json({
            score: finalScore,
            skills: [...new Set(matchedSkills)],
            gaps: gaps,
            categories: categoryScores,
            jdCount: uniqueJd.length,
            matchedCount: intersect.length,
            feedback: feedback.length > 0 ? feedback : ["✨ Looking professional!"]
        });

    } catch (err) {
        res.status(500).json({ error: "Server Error" });
    }
});

app.listen(3000, () => console.log('Server running on port 3000'));