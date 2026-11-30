const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Increase limit for base64 images
app.use(express.json({ limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const defaultData = {
    threads: [
        {
            id: 104829,
            name: "Ghost_Root",
            subject: "5chan Mainframe Online",
            comment: ">be me\n>deployed real backend server\n>every device can now see posts\n\nWelcome to /sec/ - 5chan.",
            image: "",
            time: new Date().toISOString().replace('T', ' ').substring(0, 19),
            replies: [
                {
                    id: 104830,
                    name: "Anonymous",
                    comment: ">>104829\n>real backend\nSolid. Cross-device sync is live.",
                    time: new Date().toISOString().replace('T', ' ').substring(0, 19)
                }
            ]
        }
    ]
};

function readDB() {
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        return defaultData;
    }
}

function writeDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Get all threads
app.get('/api/threads', (req, res) => {
    const db = readDB();
    res.json(db.threads);
});

// Create new thread
app.post('/api/threads', (req, res) => {
    const { name, subject, comment, image } = req.body;
    if (!comment || !comment.trim()) {
        return res.status(400).json({ error: 'Comment is required' });
    }

    const db = readDB();
    const newThread = {
        id: Math.floor(100000 + Math.random() * 900000),
        name: (name && name.trim()) ? name.trim().substring(0, 40) : 'Anonymous',
        subject: (subject && subject.trim()) ? subject.trim().substring(0, 80) : '',
        comment: comment.trim().substring(0, 4000),
        image: image || '',
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        replies: []
    };

    db.threads.unshift(newThread);
    writeDB(db);
    res.status(201).json(newThread);
});

// Add reply to thread
app.post('/api/threads/:id/replies', (req, res) => {
    const threadId = parseInt(req.params.id, 10);
    const { name, comment } = req.body;
    if (!comment || !comment.trim()) {
        return res.status(400).json({ error: 'Reply comment is required' });
    }

    const db = readDB();
    const thread = db.threads.find(t => t.id === threadId);
    if (!thread) {
        return res.status(404).json({ error: 'Thread not found' });
    }

    const newReply = {
        id: Math.floor(100000 + Math.random() * 900000),
        name: (name && name.trim()) ? name.trim().substring(0, 40) : 'Anonymous',
        comment: comment.trim().substring(0, 3000),
        time: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    thread.replies.push(newReply);
    writeDB(db);
    res.status(201).json(newReply);
});

app.listen(PORT, () => {
    console.log(`5chan server running on http://localhost:${PORT}`);
});
