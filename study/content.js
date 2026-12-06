/* Lecture notes rebuilt from the lecture slides (HSF1, Dr. Rana AbdulRahman Altae).
   Markup: [[term-id|shown text]] makes a clickable word that highlights the structure in 3D.  **bold**, *italic*. */
export const LECTURES=[
{
 id:'l1',code:'Lecture 1',subject:'Anatomy · HSF1',title:'Bones of the Upper Limb',
 intro:'Click any underlined word to see it on the 3D skeleton. Rotate with a finger or mouse, pinch/scroll to zoom.',
 sections:[
 {id:'obj',h:'Learning objectives',b:[
  {ul:[
   'Identify the bones of the upper limb and classify them into the shoulder girdle, arm, forearm and hand.',
   'Describe the anatomical position and general features of the [[clavicle]] and [[scapula]].',
   'Identify the landmarks of the [[humerus]]: [[hu-head|head]], anatomical and surgical necks, tubercles, grooves and distal condyles.',
   'Differentiate the [[radius]] from the [[ulna]] by their features and positions.',
   'Identify the landmarks of the radius and ulna, proximal and distal ends.',
   'Classify the [[carpals|carpal bones]], [[metacarpals]] and [[phalanges]].',
   'Arrange the eight carpal bones into [[carpals-prox|proximal]] and [[carpals-dist|distal]] rows and name them.',
   'Distinguish right from left bones of the upper limb using their landmarks.']}]},
 {id:'overview',h:'32 bones engineered for mobility',b:[
  {p:'Each upper limb has **32 bones** (64 for both arms). The [[pectoral-girdle|pectoral girdle]] joins the limb to the axial skeleton.'},
  {dl:[
   ['Pectoral girdle · 2','[[clavicle|Clavicle]] and [[scapula|scapula]]'],
   ['Arm · 1','[[humerus|Humerus]]'],
   ['Forearm · 2','[[radius|Radius]] (lateral, thumb side) and [[ulna|ulna]] (medial, little-finger side)'],
   ['Hand · 27','[[carpals|8 carpals]], [[metacarpals|5 metacarpals]], [[phalanges|14 phalanges]] — 2 in the thumb, 3 in each other finger']]},
  {note:'mine',t:'Handwritten on the slide: ligaments are a type of connective tissue that connect bones together.'}]},
 {id:'clavicle',h:'The clavicle: S-shaped strut',b:[
  {p:'The [[clavicle]] is the only direct bony connection between the upper limb and the axial skeleton ([[cl-sternal-end|sternal end]] to the sternum, [[cl-acromial-end|acromial end]] to the scapula).'},
  {dl:[
   ['Medial two-thirds','[[cl-medial|Convex anteriorly]]; protects the subclavian vessels.'],
   ['Lateral one-third','[[cl-lateral|Concave anteriorly]]; bears the [[cl-conoid|conoid tubercle]] (and the [[cl-trapezoid|trapezoid line]]).'],
   ['Subclavian groove','[[cl-subclavian|Groove]] on the inferior surface: attachment of the [[subclavius]] muscle.'],
   ['Costal tuberosity','[[cl-costal|Roughness]] at the medial end, for the costoclavicular ligament and 1st rib.'],
   ['First bone to ossify','Intramembranous ossification begins in week five.'],
   ['Last epiphysis to fuse','Medial sternal end, closes at about age 25.'],
   ['Medullary cavity','Lacks a marrow cavity; composed of dense trabeculae.']]},
  {note:'clin',t:'**Clinical correlation:** middle-third fractures are the most common, because that is the weakest point of the bone.'},
  {note:'mine',t:'Handwritten: the clavicle is the only long bone that lies transversely, and the only long bone with no medullary cavity.'}]},
 {id:'scapula',h:'The scapula: surfaces & processes',b:[
  {p:'A flat, triangular bone (T2–T7).'},
  {dl:[
   ['[[sc-glenoid|Glenoid cavity]]','Shallow lateral socket for the head of the humerus.'],
   ['[[sc-spine|Spine]] & [[sc-acromion|acromion]]','The spine divides the [[sc-supraspinous|supraspinous]] and [[sc-infraspinous|infraspinous]] fossae. The acromion is the highest point of the shoulder.'],
   ['[[sc-coracoid|Coracoid process]]','Anterior beak-like muscle attachment site (handwritten: 6 structures attach to it).'],
   ['[[sc-subscapular|Subscapular fossa]]','Concave costal surface housing the [[subscap|subscapularis]].'],
   ['Two fossae','[[sc-supraspinous|Supraspinous]] and [[sc-infraspinous|infraspinous]] fossae.'],
   ['Three borders','[[sc-superior-border|Superior]], [[sc-medial-border|medial (vertebral)]] and the thick [[sc-lateral-border|lateral (axillary)]] border.'],
   ['Three angles','[[sc-superior-angle|Superior]] (T2), [[sc-inferior-angle|inferior]] (T7) and the [[sc-lateral-angle|lateral (glenoid)]] angle.'],
   ['[[sc-notch|Suprascapular notch]]','The nerve passes beneath the ligament; the artery passes above it.'],
   ['Glenoid tubercles','[[sc-supraglenoid|Supraglenoid]] (long head of biceps) and [[sc-infraglenoid|infraglenoid]] (long head of triceps).']]}]},
 {id:'rhythm',h:'Scapulohumeral rhythm',b:[
  {p:'The synchronised movement between the [[shoulder-rhythm|scapula, humerus and clavicle]] during shoulder elevation.'},
  {p:'**Ratio 2 : 1** — of 180° active elevation, 120° is glenohumeral abduction and 60° is scapulothoracic upward rotation. Every 3° of arm elevation = 2° humeral + 1° scapular motion.'}]},
 {id:'humerus',h:'The humerus: proximal & distal ends',b:[
  {p:'The [[humerus]] is the lever arm of the upper arm; its [[hu-head|head]] is a sphere that fits the [[sc-glenoid|glenoid cavity]].'},
  {dl:[
   ['Greater & lesser tubercles','[[hu-greater|Greater]] and [[hu-lesser|lesser]] tubercles, separated by the [[hu-groove|intertubercular (bicipital) sulcus]]. Handwritten: greater tubercle = 3 muscles, lesser tubercle = 1 muscle, sulcus = 3 muscles.'],
   ['[[hu-anat-neck|Anatomical neck]]','Oblique groove around the articular head; attachment of the glenohumeral capsule rim. Fractures are rare but threaten the blood supply of the head.'],
   ['[[hu-surg-neck|Surgical neck]]','Narrow constriction distal to the tubercles; related to the axillary nerve and circumflex vessels. Fractures are frequent in elderly osteoporotic falls.'],
   ['Deltoid tuberosity & spiral groove','[[hu-deltoid-tub|Deltoid tuberosity]] (lateral deltoid insertion) and the [[hu-radial-groove|radial (spiral) groove]] for the radial nerve, posteriorly.'],
   ['Trochlea & capitulum','[[hu-trochlea|Trochlea]]: medial pulley for the ulna. [[hu-capitulum|Capitulum]]: lateral condyle for the radius.'],
   ['Distal fossae','[[hu-coronoid-fossa|Coronoid]] and [[hu-radial-fossa|radial]] fossae in front, [[hu-olecranon-fossa|olecranon]] fossa behind.'],
   ['Epicondyles','[[hu-med-epicondyle|Medial epicondyle]]: common flexor origin, ulnar groove posteriorly. [[hu-lat-epicondyle|Lateral epicondyle]]: common extensor origin, smaller projection.'],
   ['[[carrying-angle|Carrying angle]]','Physiological 10–15° valgus tilt from the asymmetric trochlea (differs between males and females).']]},
  {note:'clin',t:'**Supracondylar fracture:** a paediatric injury that risks the brachial artery and median nerve.'}]},
 {id:'forearm',h:'Radius & ulna: reciprocal architecture',b:[
  {p:'The [[forearm-bones|two forearm bones]] are lever arms for power and for pronation–supination.'},
  {dl:[
   ['[[radius|Radius]] (lateral)','Proximal: disc-shaped [[ra-head|head]] ([[ra-neck|neck]]) and [[ra-tuberosity|tuberosity]]. Distal: broad carpal articular surface with the [[ra-styloid|styloid process]] and [[ra-ulnar-notch|ulnar notch]]. Function: pivots during pronation–supination.'],
   ['[[ulna|Ulna]] (medial)','Proximal: [[ul-olecranon|olecranon]] and [[ul-trochlear-notch|trochlear notch]], with the [[ul-coronoid|coronoid process]], [[ul-radial-notch|radial notch]] and [[ul-tuberosity|ulnar tuberosity]]. Distal: narrow [[ul-head|head]] and [[ul-styloid|styloid process]]. Function: primary stabiliser of the elbow hinge.']]}]},
 {id:'hand',h:'The wrist & hand',b:[
  {p:'Carpal arch, metacarpal rays and phalangeal joints give fine motor precision.'},
  {dl:[
   ['[[carpals-prox|Proximal carpal row]] (4)','[[scaphoid]], [[lunate]], [[triquetrum]], [[pisiform]] (lateral to medial).'],
   ['[[carpals-dist|Distal carpal row]] (4)','[[trapezium]], [[trapezoid]], [[capitate]], [[hamate]].'],
   ['[[metacarpals|Metacarpals]] (5) & [[phalanges|phalanges]] (14)','Numbered I–V from the thumb; the pollex ([[thumb-phalanges|thumb]]) lacks a middle phalanx.']]},
  {note:'clin',t:'**Scaphoid pearl:** the most fractured carpal bone, with a high risk of avascular necrosis. (Handwritten: scaphoid = most injured; capitate = biggest.)'}]},
 {id:'landmarks',h:'Must-know palpable landmarks',b:[
  {dl:[
   ['[[sc-acromion|Acromion]] & [[sc-coracoid|coracoid]]','Lateral shoulder point and infraclavicular fossa landmark.'],
   ['[[sc-inferior-angle|Inferior scapular angle]]','Lies over the 7th rib at the T7 spinous process level.'],
   ['[[elbow-triangle|Humeral epicondyles & olecranon]]','Form an equilateral triangle in 90° elbow flexion.'],
   ['[[ra-styloid|Radial]] & [[ul-styloid|ulnar]] styloids','The radial styloid extends 1 cm further distally.'],
   ['[[pisiform]] & scaphoid tubercle','Palpable at the distal wrist flexion crease.']]}]},
 {id:'mcq',h:'Check yourself',b:[
  {mcq:{q:'Which structure is located on the posterior surface of the humerus?',
   o:[{t:'Intertubercular sulcus',term:'hu-groove'},{t:'Deltoid tuberosity',term:'hu-deltoid-tub'},{t:'Radial groove',term:'hu-radial-groove',ok:1},{t:'Lesser tubercle',term:'hu-lesser'}],
   why:'The radial (spiral) groove runs obliquely on the posterior surface and carries the radial nerve and profunda brachii vessels.'}}]},
 {id:'take',h:'Take-home messages',b:[
  {ol:[
   'The upper limb has 32 bones on each side, including the pectoral girdle and the free upper limb.',
   'The [[pectoral-girdle|clavicle and scapula]] connect the upper limb to the axial skeleton.',
   'The [[clavicle]] is an S-shaped long bone, the only direct bony connection between the limb and the axial skeleton.',
   'The [[scapula]] is a flat triangular bone: [[sc-spine|spine]], [[sc-acromion|acromion]], [[sc-coracoid|coracoid process]], [[sc-glenoid|glenoid cavity]].',
   'The [[humerus]] articulates proximally with the glenoid cavity and distally with the radius and ulna.',
   'The [[radius]] is lateral (thumb side); the [[ulna]] is medial (little-finger side) in anatomical position.',
   'The wrist contains [[carpals|eight carpal bones]] in two rows.',
   'The hand has five [[metacarpals]] and fourteen [[phalanges]]; the thumb has two, each other finger three.',
   'Landmarks are essential to decide whether a bone belongs to the right or left limb.',
   'Landmarks relate closely to nerves and vessels, which explains common fractures and their complications.']}]}
 ],
 refs:"Last's Anatomy: Regional and Applied (12th ed.) · BD Chaurasia's Human Anatomy Vol. 1 · Gray's Anatomy for Students (5th ed.)"
},
{
 id:'l2',code:'Lecture 2',subject:'Anatomy · HSF1',title:'Pectoral Region & Breast',
 intro:'The breast, fasciae, nerves, vessels and node groups are schematic shapes placed on the real bones and muscles — see the legend under the 3D view.',
 sections:[
 {id:'obj',h:'Learning objectives',b:[
  {ul:['List the surface anatomy landmarks of the pectoral and breast region.','State the cutaneous innervation.','Review the [[breast|breast (mammary gland)]].','List the arterial and venous blood supply.','List the lymphatic drainage.','Review the radiological anatomy of the breast.','Identify the [[muscles-pectoral|muscles of the pectoral region]] and their nerve supply.','Review the [[clavipectoral|clavipectoral fascia]].','State the clinical relevance of referred pain in the pectoral region.']}]},
 {id:'surface',h:'Surface anatomy of the pectoral region',b:[
  {ol:['[[jugular-notch|Jugular notch]]','[[sternal-angle|Sternal angle]] (angle of Louis)','[[nipple|Nipple]]','[[clavicle|Clavicle]]','[[midclavicular|Midclavicular line]]','[[axilla|Axilla]]','[[midaxillary|Midaxillary line]]']}]},
 {id:'skin',h:'Cutaneous innervation',b:[
  {ol:['[[supraclavicular|Supraclavicular nerves]] (medial, intermediate and lateral branches)','[[intercostal-nerves|Intercostal nerves]] (anterior and lateral cutaneous branches)']}]},
 {id:'breast',h:'Breast = mammary gland',b:[
  {p:'A modified sweat gland and an accessory organ of the female reproductive system.'},
  {dl:[
   ['Situation','In the superficial fascia of the pectoral region, lying on the deep ([[pectoral-fascia|pectoral]]) fascia and separated from it by the [[retromammary|retromammary space]].'],
   ['[[breast-extent|Extent]]','Vertically from the 2nd to the 6th [[ribs-2-6|rib]]; horizontally from the lateral border of the [[sternum]] to the [[midaxillary|midaxillary line]].'],
   ['Quadrants','Four: [[breast-ui|upper inner]], [[breast-uo|upper outer]], [[breast-lo|lower outer]], [[breast-li|lower inner]]. The [[nipple|nipple–areola complex]] is described separately in breast examination.'],
   ['[[axillary-tail|Axillary tail of Spence]]','Lateral extension of the upper outer quadrant; it pierces the deep pectoral fascia (foramen of Langer) and communicates directly with the anterior group of axillary nodes.']]},
  {note:'clin',t:'**Clinical anatomy:** lymphatics are present in the retromammary space, which is why in mastectomy the breast tissue is removed together with the pectoral fascia (a point debated in modern surgery). The axillary nodes are removed with the breast and its axillary tail in continuity.'},
  {note:'clin',t:'Remember: supernumerary nipples; *peau d’orange* appearance. Cooper’s ligaments are associated with **skin dimpling**; ductal fibrosis causes nipple retraction.'}]},
 {id:'blood',h:'Blood supply',b:[
  {p:'The mammary gland is extremely vascular. **Arterial supply:**'},
  {ol:['[[internal-thoracic-artery|Internal thoracic artery]], a branch of the [[subclavian-artery|subclavian artery]], through its [[perforating-branches|perforating branches]].','The [[br-lateral-thoracic|lateral thoracic]], [[br-superior-thoracic|superior thoracic]] and acromiothoracic ([[br-thoracoacromial|thoracoacromial]]) branches of the [[axillary-artery|axillary artery]].','[[posterior-intercostal|Lateral branches of the posterior intercostal arteries]].']},
  {p:'**Venous drainage** follows the arteries: the [[axillary-vein|axillary vein]] (with the [[lat-thoracic-vein|lateral thoracic vein]]) and the [[internal-thoracic-vein|internal thoracic vein]].'}]},
 {id:'lymph',h:'Lymphatic drainage',b:[
  {p:'Most of the gland drains to the [[lymph-nodes|axillary lymph nodes]] (about 75%, Lecture 3): the major part to the [[ln-pectoral|pectoral nodes]], the upper part to the [[ln-apical|apical nodes]]. See the axilla lecture for the five groups.'},
  {p:'Radiological anatomy of the breast: mammography, ultrasound, MRI.'}]},
 {id:'muscles',h:'Muscles of the pectoral region',b:[
  {dl:[
   ['1. [[pecmaj|Pectoralis major]]','**Origin:** [[pecmaj-clav|clavicular head]] from the medial ½ of the front of the clavicle; [[pecmaj-sc|sternocostal head]] from the sternum, upper 6 costal cartilages and the aponeurosis of external oblique. **Insertion:** lateral lip of the bicipital groove. **Nerve:** [[lat-pectoral-nerve|lateral]] and [[med-pectoral-nerve|medial pectoral nerves]] (C5–T1). **Action:** adduction and medial rotation of the arm; the clavicular head helps flexion.'],
   ['2. [[pecmin|Pectoralis minor]]','**Origin:** 3rd, 4th and 5th ribs near their costal cartilages. **Insertion:** coracoid process. **Nerve:** [[med-pectoral-nerve|medial pectoral nerve]] (C8–T1). **Action:** depresses the shoulder; draws the scapula downward and forward with serratus anterior.'],
   ['3. [[subclavius|Subclavius]]','**Origin:** 1st rib at the junction with its costal cartilage. **Insertion:** subclavian groove on the inferior surface of the middle ⅓ of the clavicle. **Nerve:** [[nerve-subclavius|nerve to subclavius]] from the upper trunk of the brachial plexus. **Action:** steadies the clavicle during shoulder movement.'],
   ['4. [[serratus|Serratus anterior]]','**Origin:** upper eight (or nine) ribs. **Insertion:** ventral aspect of the medial border and inferior angle of the scapula. **Nerve:** [[long-thoracic|long thoracic nerve]]. **Action:** protracts the scapula (boxing); rotates it outwards when raising the arm above 90°.']]}]},
 {id:'fascia',h:'Clavipectoral fascia',b:[
  {p:'A thickened membrane of deep fascia between [[subclavius]] and [[pecmin|pectoralis minor]] — the [[clavipectoral|clavipectoral fascia]]. It is pierced by the [[lat-pectoral-nerve|lateral pectoral nerve]], the [[br-thoracoacromial|thoraco-acromial artery]], the [[cephalic-vein|cephalic vein]] and a few lymph vessels.'}]},
 {id:'mcq',h:'Check yourself',b:[
  {mcq:{q:'The retromammary space is located between the…',
   o:[{t:'Skin and mammary gland',term:'breast'},{t:'Mammary gland and pectoral fascia',term:'retromammary',ok:1},{t:'Pectoralis major and minor muscles',term:'pecmaj'},{t:'Mammary gland and ribs',term:'breast-extent'}],
   why:'The gland lies in the superficial fascia; the retromammary space separates it from the pectoral fascia over pectoralis major.'}}]},
 {id:'take',h:'Take-home messages',b:[
  {ol:['The pectoral region provides the muscular, fascial, vascular and neural framework of the anterior chest wall; breast anatomy — especially its supporting structures and lymphatic drainage — is fundamental to breast examination, cancer diagnosis and surgery.','Most important clinical implication: breast cancer spread. Lymphatic drainage predicts spread and guides axillary node assessment.','Pitfall: Cooper’s ligaments are associated with skin dimpling; ductal fibrosis can cause nipple retraction.']}]}
 ],
 refs:"Last's Anatomy (12th ed.) · BD Chaurasia Vol. 1 · Gray's Anatomy for Students (5th ed.)"
},
{
 id:'l3',code:'Lecture 3',subject:'Anatomy · HSF1',title:'Axilla: Walls and Contents',
 intro:'Walls are real muscles and bones. The artery, vein, nodes and nerves are schematic shapes positioned on them.',
 sections:[
 {id:'def',h:'Axillary region',b:[
  {p:'The [[axilla]] (armpit) is a pyramid-shaped space between the upper arm and the side of the chest. It is the passage for nerves, blood vessels and lymph vessels travelling from the root of the neck to the upper limb.'}]},
 {id:'surface',h:'Surface anatomy',b:[
  {dl:[
   ['[[ant-fold|Anterior axillary fold]]','Formed by the lower margin of [[pecmaj|pectoralis major]]; palpable when the patient presses the hand against the ipsilateral hip.'],
   ['[[post-fold|Posterior axillary fold]]','Formed by the tendon of [[latdorsi|latissimus dorsi]] and [[teresmaj|teres major]].'],
   ['Floor','With the arm by the side, the inferior part of the [[humeral-head-floor|head of the humerus]] can be palpated through the floor of the axilla.'],
   ['Pulsations','The 3rd part of the [[axillary-artery-3|axillary artery]] can be felt high up in the axilla, with the cords of the brachial plexus around it.']]}]},
 {id:'bounds',h:'Boundaries: apex, base and four walls',b:[
  {dl:[
   ['[[axilla-apex|Apex]]','Upper end; continues into the root of the neck through the cervico-axillary canal. In front: the [[clavicle]]. Behind: the upper border of the [[scapula]] ([[sc-superior-border|superior border]]). Medially: the outer border of the [[rib1|first rib]].'],
   ['[[axilla-base|Base]]','Lower end, formed by skin and axillary fascia between the anterior and posterior walls. In front: [[ant-fold|anterior axillary fold]]; behind: [[post-fold|posterior axillary fold]]; medially: the chest wall.'],
   ['[[wall-anterior|Anterior wall]]','[[pecmaj|Pectoralis major]], [[subclavius]] and [[pecmin|pectoralis minor]].'],
   ['[[wall-posterior|Posterior wall]]','[[subscap|Subscapularis]], [[latdorsi|latissimus dorsi]] and [[teresmaj|teres major]].'],
   ['[[wall-medial|Medial wall]]','Upper four or five [[ribs-1-5|ribs]] and intercostal spaces, covered by [[serratus|serratus anterior]].'],
   ['[[wall-lateral|Lateral wall]]','[[coracobr|Coracobrachialis]] and the [[biceps-long|long head of biceps]] in the [[hu-groove|bicipital groove]] of the humerus.']]}]},
 {id:'contents',h:'Contents of the axilla',b:[
  {ul:['[[axillary-artery|Axillary artery]]','[[axillary-vein|Axillary vein]]','Brachial plexus (next lecture) — its cords lie around the artery inside the [[axillary-sheath|axillary sheath]]','[[lymph-nodes|Axillary lymph nodes]]']}]},
 {id:'artery',h:'Axillary artery',b:[
  {dl:[
   ['Beginning','At the lateral border of the [[rib1|first rib]], as the continuation of the [[subclavian-artery|subclavian artery]].'],
   ['Termination','At the lower border of [[teresmaj|teres major]], where it continues as the brachial artery.'],
   ['[[axillary-sheath|Axillary sheath]]','The artery is enclosed with the cords of the brachial plexus in a connective-tissue sheath continuous with the prevertebral fascia of the neck.'],
   ['Three parts','[[pecmin|Pectoralis minor]] crosses in front and divides it: [[axillary-artery-1|first part]] above the muscle, [[axillary-artery-2|second part]] behind it, [[axillary-artery-3|third part]] below it.']]},
  {p:'**Branches — the 1-2-3 pattern** ([[ax-branches|show all]]):'},
  {dl:[
   ['From the 1st part (1 branch)','[[br-superior-thoracic|Superior thoracic artery]]: small, along the upper border of pectoralis minor.'],
   ['From the 2nd part (2 branches)','[[br-thoracoacromial|Thoracoacromial artery]]: divides at once into terminal branches. [[br-lateral-thoracic|Lateral thoracic artery]]: along the lower border of pectoralis minor.'],
   ['From the 3rd part (3 branches)','[[br-subscapular|Subscapular artery]]: along the lower border of subscapularis. [[br-ant-circumflex|Anterior]] and [[br-post-circumflex|posterior circumflex humeral arteries]]: wind round the front and back of the [[hu-surg-neck|surgical neck of the humerus]].']]}]},
 {id:'vein',h:'Axillary vein',b:[
  {p:'Formed at the lower border of teres major by the union of the venae comitantes of the brachial artery and the basilic vein. It runs upward on the medial side of the [[axillary-vein|artery]] and ends at the lateral border of the first rib by becoming the [[subclavian-vein|subclavian vein]]. Its tributaries correspond to the branches of the axillary artery, plus the [[cephalic-vein|cephalic vein]].'}]},
 {id:'nodes',h:'Axillary lymph nodes',b:[
  {p:'All lymphatics from the upper limb drain into the axillary nodes. They also receive drainage from the upper back and shoulder, the lower neck, the chest, the upper anterolateral abdominal wall and **75% of the mammary gland**.'},
  {p:'**20–30 nodes in 5 groups:**'},
  {dl:[
   ['[[ln-pectoral|Pectoral (anterior)]]','Along the lateral thoracic vessels. Receive from the upper half of the anterior trunk wall and the major part of the breast.'],
   ['[[ln-subscapular|Subscapular (posterior)]]','Along the subscapular vessels, on the posterior fold. Receive from the posterior wall of the upper half of the trunk and the axillary tail of the breast.'],
   ['[[ln-humeral|Humeral (lateral)]]','Along the upper part of the humerus, medial to the axillary vein. Receive from the upper limb.'],
   ['[[ln-central|Central]]','In the fat of the upper axilla. Receive from the anterior, posterior and lateral groups.'],
   ['[[ln-apical|Apical]]','Deep to the [[clavipectoral|clavipectoral fascia]] along the axillary vessels. Receive from the central group, the upper part of the breast, and the thumb and its web.']]},
  {note:'clin',t:'**Clinical anatomy:** axillary lymph node palpation; lymphadenopathy.'}]},
 {id:'mcq',h:'Check yourself',b:[
  {mcq:{q:'Which structure forms the floor of the axilla?',
   o:[{t:'Pectoralis minor',term:'pecmin'},{t:'Serratus anterior',term:'serratus'},{t:'Skin and axillary fascia',term:'axilla-base',ok:1},{t:'Subscapularis',term:'subscap'}],
   why:'The base (floor) is formed by skin and axillary fascia stretched between the anterior and posterior axillary folds.'}}]},
 {id:'take',h:'Take-home messages',b:[
  {p:'The [[axilla]] is a neurovascular and lymphatic passageway connecting the root of the neck to the upper limb. Its four walls are formed by muscles and the thoracic wall; its contents are the axillary vessels, brachial plexus and lymph nodes.'},
  {p:'Be able to identify the four walls, name the major contents, explain the 1–2–3 branching pattern of the [[ax-branches|axillary artery]], and recognise the clinical significance of the [[long-thoracic|long thoracic nerve]] and the [[lymph-nodes|axillary lymph nodes]].'}]}
 ],
 refs:"Last's Anatomy (12th ed.) · BD Chaurasia Vol. 1 · Gray's Anatomy for Students (5th ed.)"
}
];
