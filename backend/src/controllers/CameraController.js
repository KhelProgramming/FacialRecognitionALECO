const prisma = require('../config/database');

const getActiveCameras = async (req, res) => {
    try {
        const cameras = await prisma.cameraConfiguration.findMany({
            where: { isActive: true }
        });
        return res.status(200).json(cameras);
    } catch (error) {
        console.error("[CAMERA API ERROR]", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

module.exports = { getActiveCameras };