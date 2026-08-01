const db = require('../config/db');

const doctorMap = [
  { name: 'Dr. Aisha Khan', specialization: 'General Practitioner' },
  { name: 'Dr. Michael Chen', specialization: 'Cardiologist' },
  { name: 'Dr. Priya Sharma', specialization: 'Neurologist' },
  { name: 'Dr. Daniel Foster', specialization: 'Endocrinologist' },
  { name: 'Dr. Sofia Alvarez', specialization: 'Dermatologist' },
  { name: 'Dr. Nathan Brooks', specialization: 'Pulmonologist' },
  { name: 'Dr. Emma Patel', specialization: 'Gynecologist' }
];

function cleanText(value) {
  return (value || '').trim();
}

function findDoctorByKeywords(input) {
  const text = input.toLowerCase();

  for (const doctor of doctorMap) {
    const match = doctor.specialization.toLowerCase();
    if (text.includes(match.toLowerCase()) || text.includes(doctor.name.toLowerCase())) {
      return doctor;
    }
  }

  if (text.includes('heart') || text.includes('cardio')) return doctorMap[1];
  if (text.includes('head') || text.includes('brain') || text.includes('migraine')) return doctorMap[2];
  if (text.includes('skin') || text.includes('rash')) return doctorMap[4];
  if (text.includes('breath') || text.includes('lungs')) return doctorMap[5];
  if (text.includes('women') || text.includes('pregnancy') || text.includes('gyn')) return doctorMap[6];

  return doctorMap[0];
}

function suggestDate() {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().split('T')[0];
}

async function handleChat(req, res) {
  try {
    const message = cleanText(req.body?.message || '');

    if (!message) {
      return res.status(400).json({ success: false, message: 'Please ask a question or request an appointment.' });
    }

    const lower = message.toLowerCase();

    if (lower.includes('last appointment') || lower.includes('previous appointment') || lower.includes('my last visit')) {
      const [rows] = await db.execute(
        'SELECT * FROM appointments WHERE user_id=? ORDER BY appointment_date DESC, appointment_time DESC LIMIT 1',
        [req.user.id]
      );

      if (!rows.length) {
        return res.json({
          success: true,
          reply: 'You do not have any previous appointment yet. I can help you book your first appointment.'
        });
      }

      const appointment = rows[0];
      return res.json({
        success: true,
        reply: `Your most recent appointment was with ${appointment.doctor_name} (${appointment.specialization || 'General Care'}) on ${appointment.appointment_date} at ${appointment.appointment_time}. Status: ${appointment.status}.`
      });
    }

    if (lower.includes('book') || lower.includes('schedule') || lower.includes('appointment') || lower.includes('consult')) {
      const date = suggestDate();
      const doctor = findDoctorByKeywords(message);
      const time = '10:30';

      await db.execute(
        'INSERT INTO appointments (user_id, doctor_name, specialization, appointment_date, appointment_time, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [req.user.id, doctor.name, doctor.specialization, date, time, `Booked by AI assistant from chat: ${message}`, 'scheduled']
      );

      return res.json({
        success: true,
        reply: `I booked a follow-up appointment for you with ${doctor.name} (${doctor.specialization}) on ${date} at ${time}. You can review it in the Appointments page.`
      });
    }

    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
      return res.json({
        success: true,
        reply: 'Hello! I can help you schedule a healthcare appointment or check your last appointment history.'
      });
    }

    return res.json({
      success: true,
      reply: 'I can help with appointment booking or checking your last visit. Try: “Book a cardiology appointment” or “Show my last appointment”.'
    });
  } catch (err) {
    console.error('AI assistant error:', err.message);
    return res.status(500).json({ success: false, message: 'AI assistant failed: ' + err.message });
  }
}

module.exports = { handleChat };
