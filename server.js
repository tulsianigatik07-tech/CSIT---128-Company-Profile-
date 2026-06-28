/**
 * server.js — NVIDIA Company Profile Server
 * Node.js Express backend using MySQL database.
 */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 1. Get Company Profile details from MySQL
app.get("/api/company", async (req, res) => {
  try {
    const [companyRows] = await db.query("SELECT * FROM company LIMIT 1");
    const [aboutRows] = await db.query("SELECT * FROM about LIMIT 1");
    const [servicesRows] = await db.query("SELECT * FROM services");
    const [teamRows] = await db.query("SELECT * FROM team");

    if (companyRows.length === 0) {
      return res.status(404).json({ error: "Company data not found in MySQL." });
    }

    const services = servicesRows.map((service) => ({
      ...service,
      features: service.features ? service.features.split(",") : []
    }));

    res.json({
      company: {
        ...companyRows[0],
        socialLinks: {
          linkedin: "#",
          twitter: "#",
          github: "#",
          youtube: "#"
        }
      },
      about: {
        ...aboutRows[0],
        values: [
          { icon: "⚡", title: "One Team", description: "We operate as one team with a shared goal. Each person contributes to wins that belong to all of us." },
          { icon: "🧠", title: "Intellectual Honesty", description: "We debate vigorously, surface hard truths early, and change course when the data demands it." },
          { icon: "🚀", title: "Velocity", description: "We work with a sense of urgency. Speed matters because the technology frontier waits for no one." },
          { icon: "🔬", title: "Innovation First", description: "We allocate most of our energy to invention. If we're not pushing the boundary, someone else will." }
        ],
        milestones: [
          { year: "1993", event: "NVIDIA founded by Jensen Huang, Chris Malachowsky, and Curtis Priem in Santa Clara, California." },
          { year: "1999", event: "Invented the GPU. The GeForce 256 introduces hardware T&L and redefines what a graphics card can do." },
          { year: "2006", event: "Launched CUDA — the parallel computing platform that would change AI and scientific computing forever." },
          { year: "2016", event: "Unveiled the Pascal architecture and DGX-1, the world's first AI supercomputer in a box." },
          { year: "2020", event: "Ampere architecture launches with RTX 30 series. Real-time ray tracing becomes mainstream." },
          { year: "2022", event: "Hopper H100 debuts — the most powerful accelerator ever built, purpose-built for large language models." },
          { year: "2024", event: "Blackwell architecture announced. NVIDIA becomes the most valuable company in history at $3.3T." }
        ]
      },
      services,
      team: teamRows
    });
  } catch (error) {
    console.error("MySQL error in /api/company:", error);
    res.status(500).json({ error: "Failed to load company data from MySQL." });
  }
});

// 2. Get all approved comments from MySQL
app.get("/api/comments", async (req, res) => {
  try {
    const [comments] = await db.query(
      "SELECT * FROM comments WHERE approved = TRUE ORDER BY timestamp DESC"
    );

    res.json(comments);
  } catch (error) {
    console.error("MySQL error in /api/comments:", error);
    res.status(500).json({ error: "Failed to load comments from MySQL." });
  }
});

// 3. Add a new comment into MySQL
app.post("/api/comments", async (req, res) => {
  try {
    const { name, role, product, rating, comment } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: "Name must be at least 2 characters." });
    }
    if (!role || role.trim().length < 3) {
      return res.status(400).json({ error: "Role must be at least 3 characters." });
    }
    if (!product || product.trim() === "") {
      return res.status(400).json({ error: "Please select a product." });
    }
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5." });
    }
    if (!comment || comment.trim().length < 20) {
      return res.status(400).json({ error: "Comment must be at least 20 characters." });
    }

    const [result] = await db.query(
      `INSERT INTO comments 
       (name, role, product, rating, comment, approved) 
       VALUES (?, ?, ?, ?, ?, TRUE)`,
      [name.trim(), role.trim(), product.trim(), parseInt(rating), comment.trim()]
    );

    const newComment = {
      id: result.insertId,
      name: name.trim(),
      role: role.trim(),
      product: product.trim(),
      rating: parseInt(rating),
      comment: comment.trim(),
      timestamp: new Date().toISOString(),
      approved: true
    };

    res.status(201).json(newComment);
  } catch (error) {
    console.error("MySQL error in POST /api/comments:", error);
    res.status(500).json({ error: "Failed to save comment to MySQL." });
  }
});

// 4. Save contact form into MySQL
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: "Name must be at least 2 characters." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (!subject || subject.trim().length < 5) {
      return res.status(400).json({ error: "Subject must be at least 5 characters." });
    }

    if (!message || message.trim().length < 20) {
      return res.status(400).json({ error: "Message must be at least 20 characters." });
    }

    await db.query(
      "INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim(), subject.trim(), message.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Message saved successfully to MySQL database."
    });
  } catch (error) {
    console.error("MySQL error in POST /api/contact:", error);
    res.status(500).json({ error: "Failed to save contact message to MySQL." });
  }
});

// 5. Update comment
app.put("/api/comments/:id", async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { id } = req.params;

    await db.query(
      "UPDATE comments SET rating = ?, comment = ? WHERE id = ?",
      [rating, comment, id]
    );

    res.json({ success: true, message: "Comment updated successfully in MySQL." });
  } catch (error) {
    console.error("MySQL error in PUT /api/comments/:id:", error);
    res.status(500).json({ error: "Failed to update comment in MySQL." });
  }
});

// 6. Delete comment
app.delete("/api/comments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM comments WHERE id = ?", [id]);

    res.json({ success: true, message: "Comment deleted successfully from MySQL." });
  } catch (error) {
    console.error("MySQL error in DELETE /api/comments/:id:", error);
    res.status(500).json({ error: "Failed to delete comment from MySQL." });
  }
});

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// Start server
app.listen(PORT, () => {
  console.log("===================================================");
  console.log("🚀 NVIDIA Company Profile Server running at:");
  console.log(`👉 http://localhost:${PORT}`);
  console.log("✅ Connected to MySQL database");
  console.log("===================================================");
});
