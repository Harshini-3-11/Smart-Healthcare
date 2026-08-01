const db = require('../config/db');

// ─── Disease Rule Engine ───────────────────────────────────────
const diseaseRules = {
  'Common Cold': {
    symptoms: ['runny nose','sneezing','sore throat','cough','mild fever','congestion','headache','stuffy nose'],
    severity: 'low', specialist: 'General Practitioner',
    description: 'A viral infection of the upper respiratory tract causing mild symptoms.',
    recommendation: 'Rest, stay hydrated, and use OTC cold medicines. See a doctor if symptoms worsen after 7 days.'
  },
  'Influenza (Flu)': {
    symptoms: ['high fever','body aches','fatigue','cough','headache','chills','sore throat','muscle pain','weakness'],
    severity: 'medium', specialist: 'General Practitioner',
    description: 'A contagious respiratory illness caused by influenza viruses affecting the nose, throat, and lungs.',
    recommendation: 'Rest and stay hydrated. Antiviral medications work best within 48 hours. Seek care if fever exceeds 39°C.'
  },
  'Diabetes Type 2': {
    symptoms: ['frequent urination','excessive thirst','blurred vision','fatigue','slow healing','weight loss','numbness in feet','increased hunger'],
    severity: 'high', specialist: 'Endocrinologist',
    description: 'A chronic metabolic condition affecting how your body processes blood glucose.',
    recommendation: 'Immediate medical consultation required. Blood glucose testing and HbA1c test needed.'
  },
  'Hypertension': {
    symptoms: ['headache','dizziness','chest pain','shortness of breath','nosebleed','vision problems','palpitations','neck pain'],
    severity: 'high', specialist: 'Cardiologist',
    description: 'Persistently high blood pressure that can lead to heart disease, stroke, and kidney damage.',
    recommendation: 'Consult a cardiologist promptly. Monitor blood pressure daily. Reduce salt intake and stress.'
  },
  'Migraine': {
    symptoms: ['severe headache','nausea','vomiting','light sensitivity','sound sensitivity','visual disturbances','dizziness','throbbing pain'],
    severity: 'medium', specialist: 'Neurologist',
    description: 'Recurring severe headaches often accompanied by sensory disturbances lasting hours to days.',
    recommendation: 'See a neurologist. Identify and avoid triggers. Pain relief medications and triptans may help.'
  },
  'Gastroenteritis': {
    symptoms: ['nausea','vomiting','diarrhea','stomach cramps','fever','abdominal pain','loss of appetite','bloating'],
    severity: 'medium', specialist: 'Gastroenterologist',
    description: 'Inflammation of the stomach and intestines usually caused by viral or bacterial infection.',
    recommendation: 'Stay hydrated with ORS solutions. Eat bland foods. See a doctor if symptoms last more than 3 days.'
  },
  'Allergic Rhinitis': {
    symptoms: ['sneezing','runny nose','itchy eyes','watery eyes','nasal congestion','itchy throat','postnasal drip'],
    severity: 'low', specialist: 'Allergist',
    description: 'Inflammation of the nasal passages triggered by allergens like pollen, dust, or pet dander.',
    recommendation: 'Avoid allergens. Antihistamines and nasal corticosteroids help. See an allergist for allergy testing.'
  },
  'Pneumonia': {
    symptoms: ['high fever','chest pain','difficulty breathing','cough with mucus','fatigue','chills','shortness of breath','rapid breathing'],
    severity: 'critical', specialist: 'Pulmonologist',
    description: 'Serious lung infection causing the air sacs to fill with fluid or pus.',
    recommendation: '🚨 SEEK IMMEDIATE MEDICAL ATTENTION. Requires antibiotics and possibly hospitalization.'
  },
  'Anxiety Disorder': {
    symptoms: ['excessive worry','restlessness','rapid heartbeat','sweating','trembling','insomnia','difficulty concentrating','fatigue','irritability'],
    severity: 'medium', specialist: 'Psychiatrist',
    description: 'A mental health condition causing persistent, excessive worry and physical symptoms.',
    recommendation: 'Consult a mental health professional. Cognitive-behavioral therapy and medications are effective.'
  },
  'Hypothyroidism': {
    symptoms: ['fatigue','weight gain','cold intolerance','dry skin','hair loss','constipation','depression','muscle weakness','slow heart rate'],
    severity: 'medium', specialist: 'Endocrinologist',
    description: 'Underactive thyroid gland not producing sufficient hormones, slowing metabolism.',
    recommendation: 'Blood TSH test required. Levothyroxine hormone replacement therapy is highly effective.'
  },
  'Urinary Tract Infection': {
    symptoms: ['burning urination','frequent urination','cloudy urine','pelvic pain','fever','back pain','strong urine odor','urgency'],
    severity: 'medium', specialist: 'Urologist',
    description: 'Bacterial infection in the urinary system including bladder, urethra, or kidneys.',
    recommendation: 'Antibiotics required. Drink plenty of water. See a doctor promptly to prevent kidney infection.'
  },
  'Appendicitis': {
    symptoms: ['severe abdominal pain','nausea','vomiting','fever','loss of appetite','pain near navel','rigid abdomen','pain on right side'],
    severity: 'critical', specialist: 'General Surgeon',
    description: 'Inflammation of the appendix — a surgical emergency requiring immediate treatment.',
    recommendation: '🆘 EMERGENCY — Go to the ER immediately. Untreated appendicitis can be life-threatening.'
  },
  'Asthma': {
    symptoms: ['wheezing','shortness of breath','chest tightness','cough','breathing difficulty','night cough','breathlessness'],
    severity: 'medium', specialist: 'Pulmonologist',
    description: 'Chronic respiratory condition causing airway inflammation and narrowing.',
    recommendation: 'Avoid triggers. Use prescribed inhalers. Have an action plan for asthma attacks.'
  },
  'Dengue Fever': {
    symptoms: ['high fever','severe headache','joint pain','muscle pain','rash','eye pain','nausea','vomiting','fatigue'],
    severity: 'high', specialist: 'Infectious Disease Specialist',
    description: 'A mosquito-borne viral infection common in tropical regions.',
    recommendation: 'Seek immediate medical care. Stay hydrated. Monitor platelet count. Avoid aspirin/ibuprofen.'
  },
  'Anemia': {
    symptoms: ['fatigue','weakness','pale skin','shortness of breath','dizziness','cold hands','chest pain','headache','brittle nails'],
    severity: 'medium', specialist: 'Hematologist',
    description: 'A condition where you lack enough healthy red blood cells to carry adequate oxygen to tissues.',
    recommendation: 'Blood count test needed. Iron supplements or dietary changes may help. Identify underlying cause.'
  }
};

function predictDiseases(symptomsText) {
  const lowerText = symptomsText.toLowerCase();
  const inputTokens = lowerText.split(/[,\n;]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
  const scores = [];

  for (const [disease, data] of Object.entries(diseaseRules)) {
    let matchCount = 0;
    const matched = [];

    for (const ruleSymptom of data.symptoms) {
      const hit = inputTokens.some(t => t.includes(ruleSymptom) || ruleSymptom.includes(t)) ||
                  lowerText.includes(ruleSymptom);
      if (hit) { matchCount++; matched.push(ruleSymptom); }
    }

    if (matchCount > 0) {
      const probability = Math.min(Math.round((matchCount / data.symptoms.length) * 100 * 10) / 10, 95);
      scores.push({
        disease, probability, severity: data.severity,
        specialist: data.specialist, description: data.description,
        recommendation: data.recommendation, matchedSymptoms: matched
      });
    }
  }

  return scores.sort((a, b) => b.probability - a.probability).slice(0, 5);
}

// ─── Controllers ──────────────────────────────────────────────
exports.checkSymptoms = async (req, res) => {
  try {
    const { symptoms, age, gender, additional_notes } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide at least one symptom' });
    }

    const predictions = predictDiseases(symptoms);

    if (predictions.length === 0) {
      return res.json({
        success: true, check_id: null, predictions: [],
        top_prediction: null, severity: 'low',
        recommendation: 'Your symptoms are non-specific. Please consult a general physician for a proper evaluation.'
      });
    }

    const top = predictions[0];

    const [result] = await db.execute(
      `INSERT INTO symptom_checks
       (user_id, symptoms, age, gender, additional_notes, predicted_disease, confidence_score, severity, recommendation, ai_response)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, symptoms, age || null, gender || null, additional_notes || null,
       top.disease, top.probability, top.severity, top.recommendation, JSON.stringify(predictions)]
    );

    for (const pred of predictions) {
      await db.execute(
        `INSERT INTO disease_predictions (symptom_check_id, disease_name, probability, description, specialist_to_consult)
         VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, pred.disease, pred.probability, pred.description, pred.specialist]
      );
    }

    return res.json({
      success: true, check_id: result.insertId,
      predictions, top_prediction: top,
      severity: top.severity, recommendation: top.recommendation
    });
  } catch (err) {
    console.error('Symptom check error:', err.message);
    return res.status(500).json({ success: false, message: 'Analysis failed: ' + err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM symptom_checks WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`,
      [req.user.id]
    );
    return res.json({ success: true, history: rows });
  } catch (err) {
    console.error('History error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch history: ' + err.message });
  }
};

exports.getCheckById = async (req, res) => {
  try {
    const [checks] = await db.execute(
      'SELECT * FROM symptom_checks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (checks.length === 0) {
      return res.status(404).json({ success: false, message: 'Check not found' });
    }
    const [preds] = await db.execute(
      'SELECT * FROM disease_predictions WHERE symptom_check_id = ? ORDER BY probability DESC',
      [req.params.id]
    );
    return res.json({ success: true, check: checks[0], predictions: preds });
  } catch (err) {
    console.error('GetCheck error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch check: ' + err.message });
  }
};
