const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const AuthRoutes = require('./routes/AuthRoutes');
const AttendanceRoutes = require('./routes/AttendanceRoutes');
const EmployeeRoutes = require('./routes/EmployeeRoutes');
const CameraRoutes = require('./routes/CameraRoutes');

const TransitSocketService = require('./sockets/TransitSocketService');

const app = express();
const server = http.createServer(app);

const io = new Server(server, { cors: { origin: '*', methods: ["GET", "POST"] }});
app.set('io', io);

new TransitSocketService(io);

app.use(cors());
app.use(express.json());

app.use('/api/admin', AuthRoutes);
app.use('/api/attendance', AttendanceRoutes);
app.use('/api/employees', EmployeeRoutes);
app.use('/api/cameras', CameraRoutes);

const PORT = 3000;
server.listen(PORT, () => {
    console.log('GGEZ SERVER IS RUNNING MAH NIGROS!');
})