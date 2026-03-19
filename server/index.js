/**
 * PetVet Backend Server - 在线宠物医疗咨询平台
 */

const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// Data stores
const doctors = new Map();
const consultations = new Map();
const pets = new Map();
const hospitals = new Map();
const prescriptions = new Map();

// Sample data
const sampleDoctors = [
    { id: 'doc-001', name: '张医生', specialty: '内科专家', hospital: '北京宠物医院', experience: 10, rating: 5.0, reviews: 328, price: 29, status: 'online', avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150' },
    { id: 'doc-002', name: '李医生', specialty: '外科专家', hospital: '上海宠物中心医院', experience: 15, rating: 5.0, reviews: 512, price: 49, status: 'online', avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=150' }
];

const sampleHospitals = [
    { id: 'hosp-001', name: '北京宠物医院', address: '朝阳区建国路128号', distance: 2.3, rating: 4.8, phone: '010-12345678' },
    { id: 'hosp-002', name: '上海宠物中心医院', address: '浦东新区世纪大道100号', distance: 3.5, rating: 4.9, phone: '021-88888888' }
];

const samplePets = [
    { id: 'pet-001', name: 'Max', species: 'dog', breed: '金毛', age: '3岁2个月', vaccines: 3, checkups: 2, prescriptions: 1, avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100' }
];

sampleDoctors.forEach(d => doctors.set(d.id, d));
sampleHospitals.forEach(h => hospitals.set(h.id, h));
samplePets.forEach(p => pets.set(p.id, p));

// API Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.get('/api/doctors', (req, res) => {
    const allDoctors = Array.from(doctors.values());
    res.json({ success: true, data: allDoctors });
});

app.get('/api/doctors/:id', (req, res) => {
    const doctor = doctors.get(req.params.id);
    doctor ? res.json({ success: true, data: doctor }) : res.status(404).json({ success: false });
});

app.get('/api/hospitals', (req, res) => res.json({ success: true, data: Array.from(hospitals.values()) }));

app.get('/api/pets', (req, res) => res.json({ success: true, data: Array.from(pets.values()) }));

app.post('/api/consultations', (req, res) => {
    const consultation = { id: `cons-${Date.now()}`, ...req.body, status: 'pending', createdAt: new Date().toISOString() };
    consultations.set(consultation.id, consultation);
    io.emit('newConsultation', consultation);
    res.status(201).json({ success: true, data: consultation });
});

app.post('/api/ai/diagnose', (req, res) => {
    const { symptoms } = req.body;
    res.json({ success: true, data: { symptoms, possibleConditions: ['肠胃炎', '食物中毒', '应激反应'], suggestion: '建议尽快就医' }});
});

// WebSocket
io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);
    socket.on('joinConsultation', (id) => socket.join(`consultation:${id}`));
    socket.on('message', (data) => io.to(`consultation:${data.consultationId}`).emit('message', data));
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../index.html')));

const PORT = process.env.PORT || 3005;
server.listen(PORT, () => console.log(`🏥 PetVet Server running on port ${PORT}`));

module.exports = { app, server, io };
