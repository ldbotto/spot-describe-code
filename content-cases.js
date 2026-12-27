/* Look-alike pairs and case files. Cases are fictional and written for practice;
   the reasoning and page numbers come from the handbook. */

/* items: [finding, 'A' | 'B' | 'AB', short reason] */
const PAIRS = [
  { id: 'omph-gast', a: 'Omphalocele', b: 'Gastroschisis', ia: 'omphalocele', ib: 'gastroschisis', u: 'abd', p: 79, items: [
    ['Defect is central, through the umbilical ring', 'A', 'Central means omphalocele.'],
    ['Defect is beside an intact cord, usually on the right', 'B', 'Lateral to the cord means gastroschisis.'],
    ['Cord inserts into the sac', 'A', 'The cord joins the distal part of the sac.'],
    ['Never has a covering membrane', 'B', 'The surface may be matted, but it is not a membrane.'],
    ['Covering may have ruptured at birth', 'A', 'There was a membrane to rupture.'],
    ['Trisomy 13 or 18 is a realistic association', 'A', 'Syndromes are very rare in gastroschisis.'],
    ['Gut is herniated', 'AB', 'Gut is extruded in both.'],
    ['Usually isolated, apart from related gut anomalies', 'B', 'Malrotation, atresia and microcolon count as related.']] },
  { id: 'anen-cranio', a: 'Anencephaly', b: 'Craniorachischisis', ia: 'anencephaly', ib: 'craniorachischisis', u: 'ntd', p: 7, items: [
    ['Cranial vault is absent', 'AB', 'Craniorachischisis includes anencephaly.'],
    ['Cervical spine is open and joined to the head defect', 'B', 'The contiguous spine defect defines it.'],
    ['Report documents “no contiguous spine defect”', 'A', 'That note confirms anencephaly alone.'],
    ['Eyes bulge but are normally formed', 'AB', 'The frontal vault is missing in both.'],
    ['Classified as holo- or mero-', 'A', 'Total or partial anencephaly.'],
    ['Totalis form reaches the lumbar or sacral spine', 'B', 'Craniorachischisis totalis.'],
    ['Small head circumference is not coded as microcephaly', 'AB', 'The rule is the same for both.']] },
  { id: 'cranio-inien', a: 'Craniorachischisis', b: 'Iniencephaly', ia: 'craniorachischisis', ib: 'iniencephaly', u: 'ntd', p: 9, items: [
    ['Cranium is closed and covered in skin', 'B', 'The key difference on examination.'],
    ['Brain and vault are absent', 'A', 'Craniorachischisis includes anencephaly.'],
    ['Extreme retroflexion is the typical feature', 'B', 'It can occur in craniorachischisis, but is typical of iniencephaly.'],
    ['Skin of the face seems to join the skin of the chest', 'B', 'The neck is very short or seems missing.'],
    ['Always an open lesion', 'A', 'In iniencephaly the spine is usually closed.'],
    ['Lethal condition', 'AB', 'Both are lethal.'],
    ['Head circumference may be large', 'B', 'Do not code it as hydrocephaly.']] },
  { id: 'bilat-median', a: 'Bilateral cleft lip', b: 'Median cleft lip', u: 'clf', p: 41, items: [
    ['A midline remnant of the philtrum is present', 'A', 'Always present in bilateral cleft lip.'],
    ['No tissue below the nasal septum', 'B', 'The philtrum remnant is missing.'],
    ['Part of absent premaxilla', 'B', 'Often an external sign of holoprosencephaly.'],
    ['Coded Q36.0', 'A', 'The handbook gives Q36.0 for bilateral cleft lip.'],
    ['Points to a severe brain malformation', 'B', 'Holoprosencephaly.'],
    ['The palate needs checking', 'AB', 'Always check the palate when you see a cleft lip.']] },
  { id: 'pre-post', a: 'Preaxial', b: 'Postaxial', la: ['radius', 'd1'], lb: ['ulna', 'd4', 'd5'], u: 'lim', p: 75, items: [
    ['Absent thumb', 'A', 'Thumb side.'], ['Absent fifth finger', 'B', 'Little-finger side.'], ['Absent radius', 'A', 'The radius is on the thumb side.'],
    ['Absent fibula', 'B', 'The fibula is on the little-toe side.'], ['Absent tibia', 'A', 'The tibia is on the big-toe side.'], ['Absent ulna', 'B', 'The ulna is on the little-finger side.'],
    ['Check a blood count for thrombocytopenia', 'A', 'TAR and Fanconi anaemia go with radial deficiency.'], ['Look for femoral deficiency', 'B', 'Femur-fibula-ulna complex.'],
    ['Radiographs strongly needed', 'AB', 'Radiographs settle the subtype in every limb deficiency.']] },
  { id: 'term-axial', a: 'Transverse terminal', b: 'Longitudinal axial', la: ['d1', 'd2', 'd3', 'd4', 'd5'], lb: ['d3'], u: 'lim', p: 73, items: [
    ['Hand ends abruptly, as if amputated', 'A', 'Transverse terminal defects look like an amputation.'],
    ['Third ray is missing, with a central cleft', 'B', 'Split hand.'],
    ['Soft-tissue nubbins where digits should be', 'A', 'They suggest rudimentary digits.'],
    ['Constriction rings or amniotic bands', 'A', 'Some terminal defects are attributed to bands.'],
    ['Look for ectodermal dysplasia and cleft lip/palate', 'B', 'EEC syndrome.'],
    ['Most severe form leaves a single digit', 'B', 'Monodactyly.'],
    ['Usually sporadic, in one hand or foot of a healthy infant', 'A', 'Most terminal defects are isolated.']] },
  { id: 'term-inter', a: 'Transverse terminal', b: 'Transverse intercalary', la: ['radius', 'ulna', 'carpus', 'd1', 'd2', 'd3', 'd4', 'd5'], lb: ['humerus', 'radius', 'ulna'], u: 'lim', p: 65, items: [
    ['Hand is absent', 'A', 'The far end is missing.'], ['Hand attaches directly to the trunk', 'B', 'Typical intercalary deficiency.'],
    ['Humerus absent, hand present', 'B', 'Atypical intercalary deficiency.'], ['Everything proximal is preserved', 'A', 'Only the end is missing.'],
    ['Once labelled with a pejorative term, now avoided', 'B', 'Phocomelia.'], ['Thalidomide is the teratogen named as a cause', 'B', 'The handbook names thalidomide for intercalary deficiency, and misoprostol for transverse terminal defects.'],
    ['Defect lies across the limb’s long axis', 'AB', 'Both are transverse.']] },
  { id: 'tev-valgus', a: 'Equinovarus', b: 'Calcaneovalgus', ia: 'tev', u: 'lim', p: 55, items: [
    ['Ankle is plantar flexed', 'A', 'Equinus.'], ['Ankle is dorsiflexed', 'B', 'Calcaneus.'], ['Forefoot turns towards the midline', 'A', 'Varus.'],
    ['Forefoot turns outwards', 'B', 'Valgus.'], ['Common in trisomy 18', 'B', 'Talipes calcaneovalgus.'], ['Coded Q66.0', 'A', 'Q66.0 is talipes equinovarus.'],
    ['Sometimes loosely called “clubfoot”', 'AB', 'The term covers a range of foot anomalies, so specify which.']] },
  { id: 'iaa-ab', a: 'Arch interruption, type A', b: 'Arch interruption, type B', ib: 'iaa', u: 'hrt', p: 37, items: [
    ['Gap beyond the left subclavian artery', 'A', 'Distal, near where coarctation occurs.'],
    ['Gap between left carotid and left subclavian', 'B', 'More proximal.'], ['The most frequent type', 'B', '50–70% of cases.'],
    ['Deletion 22q11 in half of cases or more', 'B', 'Rare in the other types.'], ['Lower limbs less saturated than upper', 'A', 'Both arms are supplied before the gap.'],
    ['Left arm less saturated than right', 'B', 'The left subclavian lies beyond the gap.'], ['Shock as the ductus closes', 'AB', 'Both depend on the ductus for flow beyond the gap.']] },
  { id: 'pa-septum', a: 'Pulmonary atresia, intact septum', b: 'Pulmonary atresia with VSD', ia: 'pa', u: 'hrt', p: 31, items: [
    ['Can be associated with deletion 22q11', 'B', 'Unlike the form with an intact septum.'], ['Underdeveloped right ventricle is especially likely', 'A', 'Especially if the septum is intact.'],
    ['Imperforate pulmonary valve', 'AB', 'This defines pulmonary atresia.'], ['Narrow tricuspid valve is especially likely', 'A', 'It goes with the small right ventricle.'],
    ['Cyanosis worsens as the ductus closes', 'AB', 'Lung flow depends on the ductus.'], ['Look closely for cleft palate', 'B', 'Because of the 22q11 association.']] },
  { id: 'cmv-zika', a: 'Congenital CMV', b: 'Congenital Zika', ib: 'head-severe', u: 'inf', p: 88, items: [
    ['Subcortical calcifications with thin cortices', 'B', 'One of the five distinctive features.'], ['Petechiae, jaundice and hepatosplenomegaly', 'A', 'Typical of symptomatic congenital CMV.'],
    ['Contractures of major joints', 'B', 'Arthrogryposis is a distinctive Zika feature.'], ['Spread by Aedes mosquitoes', 'B', 'Zika is a flavivirus.'],
    ['Spread by close contact with infected saliva or urine', 'A', 'Ask about care of young children.'], ['Macular scarring with focal retinal mottling', 'B', 'One of the five distinctive features.'],
    ['Severe microcephaly with redundant scalp is possible', 'AB', 'Rare in CMV, but then indistinguishable by examination alone.'], ['Hearing needs testing', 'AB', 'Follow a failed screen with diagnostic testing.']] },
  { id: 'crs-syph', a: 'Congenital rubella', b: 'Congenital syphilis', u: 'inf', p: 84, items: [
    ['Snuffles: mucopurulent nasal discharge', 'B', 'Rhinitis is a typical early sign.'], ['Patent ductus arteriosus', 'A', 'Part of the classic triad.'],
    ['Cataract or glaucoma', 'AB', 'Both list Q12.0 and Q15.0.'], ['Desquamating rash on palms and soles', 'B', 'Typical of early congenital syphilis.'],
    ['Blueberry muffin lesions', 'A', 'Described with rubella, and with other viral infections.'], ['Maternal RPR and VDRL titres', 'B', 'Serology for Treponema pallidum.'],
    ['Maternal vaccination history', 'A', 'Rubella is vaccine-preventable.'], ['Saddle nose and Hutchinson’s teeth, later on', 'B', 'Late congenital syphilis.']] },
];

/* cover / coverLimb: neutral picture shown until the last decision, so that the case does not give itself away.
   step: { ask, opts (correct first), k, why }  ·  report: [item, 1 belongs | 0 does not, reason] */
const CASES = [
  { id: 'cord', u: 'abd', t: 'Beside the cord', p: '76–79', img: 'gastroschisis', card: 'gastroschisis',
    s: 'A baby girl is born at 37 weeks at a district hospital. Loops of bowel lie outside the abdomen. The nurse has covered them and asks what to write in the register.',
    steps: [
      { ask: 'Which two things do you look at first?', opts: ['Where the opening sits relative to the cord', 'Whether a membrane covers the organs', 'The colour of the amniotic fluid', 'The baby’s head circumference'], k: 2, why: 'Position and covering separate the two common abdominal wall defects.' },
      { ask: 'The opening is just to the right of an intact cord. There is no membrane, but the bowel surface looks matted. What is it?', opts: ['Gastroschisis', 'Omphalocele', 'Omphalocele with ruptured membrane', 'Limb-body wall spectrum'], why: 'Lateral to an intact cord with no membrane. Matting comes from exposure in utero.' },
      { ask: 'What do you look for next?', opts: ['Gut atresia or malrotation', 'Pits in the lower lip', 'An absent radius or thumb', 'Snuffles and a skin rash'], why: 'Related anomalies are mostly of the gut, and they affect survival and long-term function.' },
      { ask: 'A colleague pencils in “probable trisomy 18”. Your response?', opts: ['Review both: syndromes are rare here', 'Agree: it is the usual association', 'Change the defect to omphalocele now', 'Ignore the note'], why: 'A syndrome makes gastroschisis unlikely. Re-examine and document, and do not simply relabel.' }],
    report: [['Side relative to the umbilical cord: right', 1], ['No covering membrane', 1], ['Size of the defect in centimetres', 1], ['Organs extruded, with bowel segment', 1], ['Photograph that clearly shows the cord', 1], ['Surgery consultation and result', 1], ['The single word “gastroschisis” as the description', 0, 'The checklist asks you to avoid using only the term.'], ['Trisomy 18, on the basis of the pencilled note', 0, 'An unconfirmed note is not a finding.']] },
  { id: 'day3', u: 'hrt', t: 'Back on day three', p: '23, 34–35', img: 'hlhs', cover: 'heart-normal', card: 'hlhs',
    s: 'A boy who went home well at 24 hours is brought back on day three. He is grey, breathing fast and feeding poorly. The first thought is sepsis.',
    steps: [
      { ask: 'Besides sepsis, what must you consider?', opts: ['A critical heart defect', 'Positional talipes', 'Large intestinal stenosis', 'Microtia'], why: 'Critical heart defects mimic sepsis and lung disease. Consider them in every sick newborn.' },
      { ask: 'Why might he have looked well on day one?', opts: ['The ductus arteriosus was still open', 'The defect formed after birth', 'He had not yet been exposed to cold', 'Murmurs suppress symptoms'], why: 'An open ductus compensates for the defect. The baby gets worse as it closes, typically over 24–72 hours.' },
      { ask: 'All four pulses are weak, and you hear no murmur. What fits best?', opts: ['Low cardiac output, as in HLHS', 'Coarctation, because the pulses are weak', 'No heart defect, because there is no murmur', 'Mild tetralogy of Fallot'], why: 'Weak pulses in all limbs suggest low output. In coarctation the arm pulses are palpable. No murmur does not exclude a severe defect.' },
      { ask: 'Which test gives the specific diagnosis?', opts: ['Expert echocardiogram', 'Chest radiograph and blood gas', 'Pulse oximetry', 'Blood culture'], why: 'Pulse oximetry screens for low saturation. Echocardiography gives the diagnosis.' }],
    report: [['Each element present: mitral, left ventricle, aortic valve, aorta', 1], ['Source: postnatal echocardiogram', 1], ['Atrial septal defect or patent ductus', 1], ['Major and minor extracardiac anomalies', 1], ['Whether a paediatric cardiologist made the diagnosis', 1], ['Genetic testing and results', 1], ['“Heart murmur” as the diagnosis', 0, 'A sign is not an anatomical diagnosis, and he had no murmur.'], ['HLHS, coded from aortic stenosis alone', 0, 'Left-sided obstruction does not necessarily qualify as HLHS.']] },
  { id: 'tape', u: 'hea', t: 'A small, moulded head', p: '18–19, 86–90', img: 'head-severe', card: 'microcephaly',
    s: 'At a rural clinic a newborn’s head looks small. It is moulded after a long labour, and nobody has measured it. Aedes mosquitoes and dengue are common in the area.',
    steps: [
      { ask: 'The baby is now 20 hours old. When do you measure?', opts: ['Now, within the first 24 hours', 'After the moulding settles', 'At the six-week visit', 'Once a specialist has seen the baby'], why: 'The reference standards are based on early measurements. Later values have no appropriate comparison.' },
      { ask: 'You take three readings: 28.4, 28.6 and 28.5 cm. What do you record?', opts: ['28.6 cm', '28.5 cm', '28.4 cm', '29 cm'], why: 'Use the largest of three, to the nearest 0.1 cm.' },
      { ask: 'What do you need to turn 28.6 cm into a percentile?', opts: ['Sex', 'Gestational age', 'A named reference such as INTERGROWTH-21st', 'The mother’s height'], k: 3, why: 'Percentile depends on sex and gestational age. Report the chart and cut-off you used.' },
      { ask: 'The value is more than 3 SD below the mean. The scalp has extra folds and the knees are contracted. What next?', opts: ['Test mother and infant for infection', 'Diagnose congenital Zika by examination', 'Record it as a family trait', 'Wait to see whether the scalp changes'], why: 'The pattern suggests Zika, but severe microcephaly from CMV cannot be told apart by physical examination alone.' }],
    report: [['28.6 cm, measured within 24 hours', 1], ['SD or percentile for sex and gestational age', 1], ['Name of the reference chart and the cut-off', 1], ['Neurologic signs: tone, seizures, irritability', 1], ['Laboratory tests done and their results', 1], ['Pregnancy history: infections and exposures', 1], ['“Head looks small”', 0, 'An impression cannot be reviewed. Report the measurement.'], ['Confirmed congenital Zika syndrome', 0, 'Not before laboratory results. Classify as suspected, probable or confirmed.']] },
  { id: 'pits', u: 'clf', t: 'The mother’s lip', p: '38–43', img: 'lip', card: 'lip',
    s: 'A baby is born with a cleft on the left side of the upper lip. The birth attendant writes “cleft lip” and moves on. The mother has two small dents in her lower lip.',
    steps: [
      { ask: 'What must you examine before you accept “cleft lip”?', opts: ['The whole length of the palate', 'The ear canals and ear position', 'The spine, from neck to sacrum', 'The feet'], why: 'If the cleft continues past the incisive foramen it is a different entity, with a different code.' },
      { ask: 'The cleft reaches the gum and stops there. The palate is intact. What is this?', opts: ['Unilateral cleft lip', 'Cleft palate with cleft lip', 'Cleft palate', 'Median cleft lip'], why: 'A cleft lip may extend through the gum, up to but not beyond the incisive foramen.' },
      { ask: 'What do the dents in the mother’s lower lip suggest?', opts: ['Van der Woude syndrome', 'An old injury of no interest', 'Stickler syndrome', 'Deletion 22q11'], why: 'A parent may have lip pits without a cleft. Look in the child as well.' },
      { ask: 'Why does this matter to the family?', opts: ['The recurrence risk is high', 'The cleft cannot be repaired', 'The baby will lose hearing', 'The pits will spread'], why: 'It is a genetic condition with a high recurrence risk, so a genetics consultation is useful.' }],
    report: [['Laterality: left', 1], ['Extends through the gum, not beyond the incisive foramen', 1], ['Palate examined and intact', 1], ['Lip pits: findings in the child and in the mother', 1], ['Photographs', 1], ['Consultations and results', 1], ['Cleft palate', 0, 'The palate was examined and found intact.'], ['“Facial anomaly”', 0, 'Too vague to review. Use the anatomical description.']] },
  { id: 'thumb', u: 'lim', t: 'A missing thumb', p: '68–70', limb: ['radius', 'd1'], coverLimb: [], card: 'preaxial',
    s: 'A newborn’s left hand is bent towards the thumb side of the wrist, and there is no thumb. The other fingers are present.',
    steps: [
      { ask: 'What do you need to classify this correctly?', opts: ['A radiograph of the limb', 'A hearing test', 'A second opinion by telephone', 'A repeat examination at one year'], why: 'Radiographs show which bones are absent. They are crucial, at times even more than photographs.' },
      { ask: 'The radius and thumb are absent; the ulna is present. Which type is it?', opts: ['Longitudinal preaxial', 'Longitudinal postaxial', 'Transverse terminal', 'Transverse intercalary'], why: 'Radius and thumb are on the preaxial side.' },
      { ask: 'Which simple test may reveal an associated genetic condition?', opts: ['Complete blood count', 'Serum bilirubin', 'Urine culture', 'Blood glucose'], why: 'TAR, Fanconi anaemia and Diamond-Blackfan anaemia affect the blood as well as the radius.' },
      { ask: 'Which other systems do you check for a VACTERL association?', opts: ['Vertebrae', 'Heart', 'Kidneys', 'Anus and oesophagus', 'Teeth'], k: 4, why: 'Radial deficiency is commonly part of VACTERL: vertebral, anus, cardiac, trachea, oesophagus, renal, limb.' }],
    report: [['Left upper limb', 1], ['Radius and thumb absent; ulna and fingers 2–5 present', 1], ['Radiographs', 1], ['Photographs', 1], ['Assessment for syndromes, with blood count result', 1], ['Genetics and orthopaedics consultations', 1], ['“Hemimelia” as the description', 0, 'An imprecise term the handbook asks you to avoid.'], ['Amelia', 0, 'In amelia every segment is absent.']] },
  { id: 'open', u: 'ntd', t: 'One lesion or two', p: '4–7', img: 'craniorachischisis', card: 'craniorachischisis',
    s: 'You review a stillbirth report coded as anencephaly, spina bifida and microcephaly. The photographs show the head and upper back.',
    steps: [
      { ask: 'What decides whether this is one defect or two?', opts: ['Whether normal spine lies between them', 'Whether the eyes protrude', 'The gestational age', 'Whether the lesion was seen on ultrasound'], why: 'If the lesions are contiguous it is craniorachischisis.' },
      { ask: 'The opening runs without a break from the head to the thoracic spine. Which diagnosis is right?', opts: ['Craniorachischisis', 'Anencephaly with spina bifida', 'Iniencephaly', 'Encephalocele'], why: 'Anencephaly with a contiguous, open spine defect.' },
      { ask: 'Which of the three original codes stay?', opts: ['None: use Q00.1', 'Anencephaly only', 'Anencephaly and spina bifida', 'All three'], why: 'Q00.1 covers the whole lesion. The contiguous spine defect and the small head circumference are not coded separately.' },
      { ask: 'What else could mimic this picture and should be looked for?', opts: ['Amniotic bands', 'Congenital syphilis', 'Trisomy 21', 'Prematurity'], why: 'Disruption by amniotic bands could mimic severe atypical neural tube defects.' }],
    report: [['Head and spine defects are contiguous', 1], ['Lowest level of the spinal opening', 1], ['Neck and spine: retroflexed or not', 1], ['Amniotic bands: present or absent', 1], ['Photographs of cranium and spine', 1], ['Autopsy findings, if available', 1], ['Microcephaly', 0, 'A small head circumference is expected and not coded.'], ['Protruding eyes, as an associated anomaly', 0, 'The orbits are normally developed.']] },
  { id: 'drool', u: 'dig', t: 'The tube that stops', p: '44–45', img: 'ea-c', cover: 'ea-normal', card: 'ea',
    s: 'A newborn drools constantly and vomits straight after the first feed. Breathing becomes laboured.',
    steps: [
      { ask: 'What simple step helps to show the problem?', opts: ['Pass a feeding tube, then a radiograph', 'Give a larger feed and watch for vomiting', 'Measure the head circumference', 'Test the hearing'], why: 'In oesophageal atresia the tube cannot pass from the pharynx into the stomach.' },
      { ask: 'The tube stops in the upper chest. The radiograph shows air in the stomach. What does the air tell you?', opts: ['There is a fistula from the airway', 'There is no atresia of the oesophagus', 'There is no fistula', 'The bowel is blocked'], why: 'Without a fistula there would be no air in the stomach. Here, air reaches it from the trachea.' },
      { ask: 'Surgery finds a blind upper pouch, and a lower oesophagus joined to the trachea. Which type is it?', opts: ['Type C', 'Type A', 'Type B', 'Type E'], why: 'Atresia with a distal fistula: by far the most common type.' },
      { ask: 'What do you look for next?', opts: ['Heart defects', 'Vertebral anomalies', 'Anorectal anomalies', 'Kidney anomalies', 'Lip pits'], k: 4, why: 'About 55% have additional defects, and VACTERL is a common pattern.' }],
    report: [['Atresia with distal fistula, type C', 1], ['Surgical report', 1], ['Evaluation for VACTERL, OAVS and CHARGE', 1], ['Genetic or chromosomal testing, if performed', 1], ['Consultations and results', 1], ['“Feeding problem” as the diagnosis', 0, 'A symptom is not an anatomical diagnosis.'], ['VACTERL, because the baby has oesophageal atresia', 0, 'An association needs its other components to be found.']] },
  { id: 'foot', u: 'lim', t: 'Which feet count', p: '54–55', img: 'tev', card: 'tev',
    s: 'Three newborns are reported as “clubfoot” in the same week. You are asked which belong in the talipes count.',
    steps: [
      { ask: 'Baby one: both feet turn in, and you can gently move them into a normal position.', opts: ['Exclude: positional', 'Include: bilateral', 'Include: rigid', 'Include, and code Q66.0'], why: 'Flexible or positional talipes is excluded, because of its variability, frequency and minor health impact.' },
      { ask: 'Baby two: the right foot is fixed in plantar flexion, turned in and rotated. It cannot be moved into position.', opts: ['Include: rigid talipes equinovarus', 'Exclude: only one foot is affected', 'Exclude: surgery must confirm it first', 'Include as calcaneovalgus'], why: 'Fixed and with the typical three positions: equinus, varus and supinatus.' },
      { ask: 'Baby three: rigid talipes with spina bifida. How do you treat the talipes?', opts: ['Code it, but not in talipes prevalence', 'Do not record it', 'Count it as isolated talipes equinovarus', 'Drop the spina bifida'], why: 'Talipes associated with neuromuscular sequences is coded, but excluded from talipes prevalence rates.' },
      { ask: 'A fourth report comes from a prenatal ultrasound only. What does it need?', opts: ['Postnatal confirmation', 'Nothing more', 'A second ultrasound', 'The mother’s consent to surgery'], why: 'Clubfoot should not be included in surveillance data without postnatal confirmation.' }],
    report: [['Baby two: right foot', 1], ['Rigid: cannot be moved into a normal position', 1], ['Plantar flexion, varus and upward rotation', 1], ['Other joints examined: knees, elbows, hands', 1], ['Photographs of the foot and the whole baby', 1], ['Orthopaedics and genetics consultations', 1], ['“Clubfoot” with no further description', 0, 'The term covers several foot anomalies. Specify which.'], ['Photographs alone, as confirmation', 0, 'Useful for review, but not sufficient as confirmation.']] },
  { id: 'cloudy', u: 'inf', t: 'A cloudy lens', p: '82–84', img: null, card: 'crs',
    s: 'A four-day-old has a cloudy left lens, purple skin lesions and a heart murmur. The mother remembers no illness in pregnancy.',
    steps: [
      { ask: 'The mother reports no rash or fever. Does this rule out congenital rubella syndrome?', opts: ['No', 'Yes', 'Only if she is sure'], why: 'Lack of a known infection should not preclude suspicion. Ask about vaccination too.' },
      { ask: 'Which heart defects would fit?', opts: ['Patent ductus arteriosus', 'Branch pulmonary artery stenosis', 'Interrupted aortic arch', 'Common truncus'], k: 2, why: 'These two are named in the classic triad of hearing, heart and eyes.' },
      { ask: 'Which neonatal samples do you need?', opts: ['Blood for rubella IgM and IgG', 'Karyotype only', 'Sweat test', 'Stool culture for a viral infection'], why: 'Collect neonatal samples for IgM and IgG testing.' },
      { ask: 'In another infant the rubella tests are positive, and there are no signs at all. How do you classify that infant?', opts: ['Congenital rubella infection only', 'Laboratory-confirmed rubella syndrome', 'Suspected rubella syndrome', 'Excluded'], why: 'Laboratory evidence without signs or symptoms is CRI only.' }],
    report: [['Eye findings: cataract, side, glaucoma or retinopathy', 1], ['Echocardiography result', 1], ['Hearing screen, with diagnostic follow-up if failed', 1], ['Maternal infection and vaccination history', 1], ['IgM and IgG results', 1], ['Case classification', 1], ['“Excluded: mother had no rash”', 0, 'A negative history does not exclude CRS.'], ['Hearing normal, not tested', 0, 'Hearing impairment may not be detected until later. Test it.']] },
  { id: 'snuffles', u: 'inf', t: 'More than a cold', p: '84–86', img: null, card: 'syphilis',
    s: 'A three-week-old has had a thick nasal discharge since birth. The palms and soles are peeling, and the liver and spleen are enlarged. The mother had one antenatal visit.',
    steps: [
      { ask: 'What do you suspect?', opts: ['Congenital syphilis', 'A common cold', 'Congenital Zika syndrome', 'Trisomy 21'], why: 'Snuffles, desquamation and hepatosplenomegaly together are typical of early congenital syphilis.' },
      { ask: 'Which maternal tests do you ask for?', opts: ['RPR', 'VDRL', 'Karyotype', 'Alpha fetoprotein'], k: 2, why: 'Maternal RPR and VDRL titres, together with a neonatal blood count.' },
      { ask: 'What might bone radiographs show?', opts: ['Osteochondritis or periostitis', 'Absent radius', 'Fused lower limbs', 'No change, as bone is always spared'], why: 'The checklist names osteochondritis, diaphyseal osteomyelitis and periostitis.' },
      { ask: 'An untreated sibling, now eight, had no signs at birth. Could the sibling be affected?', opts: ['Yes: late signs can appear', 'No: signs are always present at birth', 'No: only one child can be affected', 'Yes, but only with a rash'], why: 'Infants without signs can develop late disease: saddle nose, saber shins, Hutchinson’s teeth, deafness.' }],
    report: [['Rhinitis with mucopurulent discharge', 1], ['Rash with desquamation of palms and soles', 1], ['Hepatosplenomegaly', 1], ['Eye examination', 1], ['Maternal RPR and VDRL titres; neonatal blood count', 1], ['Radiographs and hearing test', 1], ['Photographs', 1], ['“Recurrent colds”', 0, 'It hides the sign that matters. Describe the discharge.'], ['Hutchinson’s teeth', 0, 'A late sign. A three-week-old cannot show it.']] },
];
