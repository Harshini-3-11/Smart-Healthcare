const db = require('../config/db');

const diseaseRules = [
  {
    disease: 'Diabetes Type 2',
    symptoms: ['frequent urination','excessive thirst','fatigue','blurred vision','slow healing','weight loss','increased hunger','numbness in feet'],
    riskFactors: (v) => v.blood_sugar > 126 || v.bmi > 30,
    risk_level: 'high', specialist: 'Endocrinologist',
    recommendations: 'Consult an endocrinologist immediately. Monitor blood sugar regularly. Follow a low-sugar diet. Exercise 30 min/day. Check HbA1c levels.'
  },
  {
    disease: 'Hypertension',
    symptoms: ['headache','dizziness','chest pain','shortness of breath','nosebleed','palpitations','blurred vision','fatigue'],
    riskFactors: (v) => { if (!v.blood_pressure) return false; const p = v.blood_pressure.split('/'); return parseInt(p[0]) > 140 || parseInt(p[1]) > 90; },
    risk_level: 'high', specialist: 'Cardiologist',
    recommendations: 'Reduce sodium intake. Exercise regularly. Take prescribed medication. Monitor BP daily. Reduce stress and alcohol.'
  },
  {
    disease: 'Common Cold / Flu',
    symptoms: ['fever','cough','runny nose','sore throat','body aches','fatigue','sneezing','headache','chills'],
    riskFactors: (v) => v.temperature > 37.5,
    risk_level: 'low', specialist: 'General Practitioner',
    recommendations: 'Rest and stay hydrated. Take OTC fever reducers. Use steam inhalation. Consult doctor if symptoms worsen after 5 days.'
  },
  {
    disease: 'Anemia',
    symptoms: ['fatigue','weakness','pale skin','shortness of breath','dizziness','cold hands','brittle nails','headache'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Hematologist',
    recommendations: 'Increase iron-rich foods (spinach, red meat, lentils). Take iron supplements as prescribed. Get complete blood count tested.'
  },
  {
    disease: 'Cardiac Risk',
    symptoms: ['chest pain','shortness of breath','palpitations','sweating','nausea','left arm pain','jaw pain','fatigue'],
    riskFactors: (v) => v.heart_rate > 100 || v.cholesterol > 240,
    risk_level: 'critical', specialist: 'Cardiologist',
    recommendations: 'URGENT: Seek immediate medical attention! Avoid strenuous activity. Take prescribed heart medications. Get ECG done immediately.'
  },
  {
    disease: 'Obesity-related Condition',
    symptoms: ['joint pain','fatigue','shortness of breath','sleep apnea','back pain','excessive sweating'],
    riskFactors: (v) => v.bmi > 30,
    risk_level: 'medium', specialist: 'General Practitioner',
    recommendations: 'Adopt a calorie-controlled diet. Exercise 150 min/week. Consult a nutritionist. Consider lifestyle changes and behavioral therapy.'
  },
  {
    disease: 'Thyroid Disorder',
    symptoms: ['fatigue','weight changes','cold sensitivity','hair loss','depression','constipation','dry skin','muscle weakness'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Endocrinologist',
    recommendations: 'Get TSH blood test. Consult an endocrinologist. Take prescribed thyroid medication consistently. Monitor thyroid levels regularly.'
  },
  {
    disease: 'Respiratory Infection',
    symptoms: ['cough','chest tightness','fever','difficulty breathing','wheezing','mucus','fatigue'],
    riskFactors: (v) => v.temperature > 38,
    risk_level: 'medium', specialist: 'Pulmonologist',
    recommendations: 'Rest and hydrate. Use prescribed inhalers if asthmatic. Steam inhalation helps. Seek care if breathing worsens significantly.'
  },
  {
    disease: 'Migraine',
    symptoms: ['severe headache','nausea','vomiting','light sensitivity','sound sensitivity','visual disturbances','dizziness'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Neurologist',
    recommendations: 'Rest in a dark quiet room. Stay hydrated. Take prescribed migraine medications. Identify and avoid triggers like stress, certain foods.'
  },
  {
    disease: 'Dengue Fever',
    symptoms: ['high fever','severe headache','joint pain','muscle pain','rash','eye pain','nausea','vomiting','fatigue'],
    riskFactors: (v) => v.temperature > 39,
    risk_level: 'high', specialist: 'Infectious Disease Specialist',
    recommendations: 'Seek immediate medical care. Stay hydrated. Monitor platelet count. Avoid aspirin/ibuprofen. Use only paracetamol for fever.'
  },
  {
    disease: 'Gastroenteritis',
    symptoms: ['nausea','vomiting','diarrhea','stomach cramps','fever','abdominal pain','loss of appetite'],
    riskFactors: (v) => v.temperature > 38,
    risk_level: 'medium', specialist: 'Gastroenterologist',
    recommendations: 'Stay hydrated with ORS. Eat bland foods (BRAT diet). Avoid dairy and fatty foods. See doctor if symptoms last over 3 days.'
  },
  {
    disease: 'Urinary Tract Infection',
    symptoms: ['burning urination','frequent urination','cloudy urine','pelvic pain','fever','back pain','strong urine odor'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Urologist',
    recommendations: 'Drink plenty of water. Antibiotics required — consult a doctor. Avoid holding urine. Take cranberry supplements.'
  },
  {
    disease: 'Arthritis',
    symptoms: ['joint pain','joint stiffness','swelling','reduced range of motion','back pain','fatigue','morning stiffness'],
    riskFactors: (v) => v.bmi > 25,
    risk_level: 'medium', specialist: 'Rheumatologist',
    recommendations: 'Physical therapy recommended. Anti-inflammatory medications. Low-impact exercises. Hot/cold therapy for joint pain relief.'
  },
  {
    disease: 'Anxiety / Stress Disorder',
    symptoms: ['excessive worry','restlessness','rapid heartbeat','sweating','trembling','insomnia','difficulty concentrating','fatigue'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Psychiatrist',
    recommendations: 'Consult a mental health professional. Practice mindfulness and deep breathing. Maintain regular sleep schedule. Reduce caffeine intake.'
  },
  {
    disease: 'Pneumonia',
    symptoms: ['high fever','chest pain','difficulty breathing','cough with mucus','fatigue','chills','shortness of breath','rapid breathing'],
    riskFactors: (v) => v.temperature > 38.5,
    risk_level: 'critical', specialist: 'Pulmonologist',
    recommendations: 'SEEK IMMEDIATE MEDICAL ATTENTION. Antibiotics required. Hospitalization may be needed. Complete bed rest. Lots of fluids.'
  },
  {
    disease: 'Appendicitis',
    symptoms: ['severe abdominal pain','nausea','vomiting','fever','loss of appetite','pain near navel','rigid abdomen'],
    riskFactors: () => false,
    risk_level: 'critical', specialist: 'General Surgeon',
    recommendations: 'EMERGENCY — Go to ER immediately. This is a surgical emergency. Do NOT eat or drink anything. Call ambulance now.'
  },
  {
    disease: 'Kidney Disease',
    symptoms: ['swelling in legs','fatigue','decreased urine output','back pain','nausea','vomiting','frequent urination'],
    riskFactors: (v) => v.blood_sugar > 126,
    risk_level: 'high', specialist: 'Nephrologist',
    recommendations: 'Consult a nephrologist. Reduce protein and salt intake. Control blood pressure and blood sugar. Stay hydrated. Avoid NSAIDs.'
  },
  {
    disease: 'Liver Disease',
    symptoms: ['jaundice','abdominal pain','nausea','fatigue','loss of appetite','dark urine','pale stools','swelling'],
    riskFactors: () => false,
    risk_level: 'high', specialist: 'Hepatologist',
    recommendations: 'Avoid alcohol completely. Consult hepatologist immediately. Get liver function tests (LFT). Follow a liver-friendly diet.'
  },
  {
    disease: 'Skin Allergy / Dermatitis',
    symptoms: ['rash','itching','redness','swelling','dry skin','hives','blistering'],
    riskFactors: () => false,
    risk_level: 'low', specialist: 'Dermatologist',
    recommendations: 'Avoid known allergens. Use antihistamines for relief. Apply prescribed topical creams. Moisturize regularly. Consult a dermatologist.'
  },
  {
    disease: 'Depression',
    symptoms: ['persistent sadness','loss of interest','fatigue','sleep disturbances','appetite changes','hopelessness','difficulty concentrating','weight changes'],
    riskFactors: () => false,
    risk_level: 'medium', specialist: 'Psychiatrist',
    recommendations: 'Seek professional help from a psychiatrist or therapist. Exercise regularly. Maintain social connections. Avoid isolation. Medication may be prescribed.'
  }
];

function runPrediction(symptoms, vitals) {
  const symptomList = symptoms.map(s => s.toLowerCase().trim());
  const scores = diseaseRules.map(rule => {
    const matches = rule.symptoms.filter(s =>
      symptomList.some(i => i.includes(s) || s.includes(i))
    ).length;
    const vitalBoost = rule.riskFactors(vitals) ? 2 : 0;
    const total = matches + vitalBoost;
    const confidence = Math.min(95, Math.round((total / (rule.symptoms.length + 2)) * 100));
    return { disease: rule.disease, confidence, risk_level: rule.risk_level, recommendations: rule.recommendations, specialist: rule.specialist, matches };
  });
  return scores.sort((a, b) => b.confidence - a.confidence);
}

exports.predictDisease = async (req, res) => {
  try {
    const { symptoms, blood_pressure, blood_sugar, bmi, heart_rate, cholesterol, temperature, oxygen_saturation } = req.body;
    if (!symptoms || symptoms.length === 0) return res.status(400).json({ message: 'Please select at least one symptom.' });

    const vitals = { blood_pressure, blood_sugar: parseFloat(blood_sugar) || 0, bmi: parseFloat(bmi) || 0, heart_rate: parseInt(heart_rate) || 0, cholesterol: parseFloat(cholesterol) || 0, temperature: parseFloat(temperature) || 0 };
    const scores = runPrediction(symptoms, vitals);
    const top = scores[0];
    const alts = scores.slice(1, 4).filter(s => s.confidence > 5);

    if (top.confidence < 5) {
      return res.json({ predicted_disease: 'No significant match found', confidence_score: 0, risk_level: 'low', recommendations: 'Symptoms are non-specific. Please consult a general physician for proper evaluation.', alternative_predictions: [], specialist: 'General Practitioner' });
    }

    await db.execute(
      `INSERT INTO disease_predictions (user_id, input_symptoms, predicted_disease, confidence_score, risk_level, recommendations, alternative_predictions, vitals_used)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, JSON.stringify(symptoms), top.disease, top.confidence, top.risk_level, top.recommendations, JSON.stringify(alts), JSON.stringify(vitals)]
    );

    res.json({
      predicted_disease: top.disease,
      confidence_score: top.confidence,
      risk_level: top.risk_level,
      recommendations: top.recommendations,
      specialist: top.specialist,
      alternative_predictions: alts.map(a => ({ disease: a.disease, confidence: a.confidence, risk_level: a.risk_level }))
    });
  } catch (err) {
    console.error('Prediction error:', err.message);
    res.status(500).json({ message: 'Prediction failed: ' + err.message });
  }
};

exports.getPredictionHistory = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM disease_predictions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history: ' + err.message });
  }
};
