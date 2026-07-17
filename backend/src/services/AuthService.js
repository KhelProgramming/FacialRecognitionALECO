const prisma = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthService {
    static async loginAdmin(username, password) {

        // fetching lang to, checking lang if admin ba yung nag lo-login.
        const admin = await prisma.admin.findUnique({
            where: { username: username }
        });

        if (!admin) {
            throw new Error('Invalid Credentials.');
        }

        // verify lang if tama yung password. (naka hashed yung password btw.)
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            throw new Error('Invalid Credentials.');
        }
        
        // JWT token to para always logged in ang user after makapag-login.
        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            process.env.JWT_SECRET,
            { expiresIn: '24h'}
        );

        return token;
    }

}

module.exports = AuthService;