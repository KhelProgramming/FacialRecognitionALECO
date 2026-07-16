const AuthService = require('../services/AuthService');

const LoginAdmin = async (req, res) => {

    const { username, password } = req.body;

    try {

        // tapon ng info sa service.
        const token = await AuthService.loginAdmin(username, password);

        // balik sa frontend yung success message along with the token.
        return res.status(200).json({
            message: 'Authentication successful',
            token: token
        });

    } catch (error) {

        if (error.message === "Invalid Credentials.") {
            return res.status(401).json({ error: "Invalid username or password." });
        }

        return res.status(500).json({ error: "Internal Server Error."});

    }
}

module.exports = { LoginAdmin };