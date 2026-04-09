const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json()); // Essential for reading the pasted text
app.use(express.static('public'));

app.post('/analyze-text', (req, res) => {
    const { resumeText, jdText } = req.body;

    if (!resumeText || resumeText.length < 10) {
        return res.status(400).json({ error: "Please paste your resume text." });
    }

    const resume = resumeText.toLowerCase();
    const jd = jdText ? jdText.toLowerCase() : "";

    // 1. Defined Skills to look for
    const skillBank = ['javascript', 'react', 'node', 'python', 'sql', 'java', 'html', 'css', 'mongodb', 'aws', 'docker'];
    let foundSkills = skillBank.filter(skill => resume.includes(skill));

    // 2. Matching Logic
    let matchScore = 0;
    if (jd.length > 20) {
        // Find how many words from the JD appear in the Resume
        const jdWords = jd.split(/\W+/).filter(w => w.length > 4);
        const uniqueJdWords = [...new Set(jdWords)];
        const matches = uniqueJdWords.filter(word => resume.includes(word));
        matchScore = Math.round((matches.length / uniqueJdWords.length) * 100);
    } else {
        // Fallback to skill-based score if JD is empty
        matchScore = Math.round((foundSkills.length / skillBank.length) * 100);
    }

    // 3. Feedback
    let feedback = [];
    if (!resume.includes("project")) feedback.push("Add a 'Projects' section to showcase your work.");
    if (!resume.includes("education")) feedback.push("Ensure your University name is clearly mentioned.");
    if (foundSkills.length < 3) feedback.push("Try adding more technical keywords related to your stack.");

    res.json({
        score: Math.min(matchScore, 98), // Cap at 98 for realism
        skills: foundSkills,
        feedback: feedback
    });
});

app.listen(3000, () => console.log("🚀 Text Analyzer running at http://localhost:3000"));