const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

const LoginAdmin = async (req, res) => {
    const { username, password } = req.body;

    try {
        const admin = await prisma.admin.findUnique({
            where: { username: username }
        });

        if (!admin){
            return res.status(401).json({ error: "Invalid username or password."});
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid username or password."});
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log(`Admin ${username} successfully logged in.`);

        res.status(200).json({
            message: 'Authentication successful',
            token: token
        });
    } catch (err) {
        console.error('Login process failed:', err);
        res.status(500).json({ error: "Internal server error. "});
    }
};

module.exports = { LoginAdmin };