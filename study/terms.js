/* Maps words in the lecture text to things in the 3D scene.
   parts  = real BodyParts3D meshes      sketch = schematic geometry      pins = landmark pins on a real bone
   ctx    = meshes shown normally (not faded) for orientation */
export function buildTerms(meta){
  const T={};
  const rib=n=>'rib'+n, ribs=(a,b)=>Array.from({length:b-a+1},(_,i)=>'rib'+(a+i));
  const def=(id,label,o={})=>{T[id]={label,parts:[],sketch:[],pins:[],ctx:[],...o}};
  const BONE={sc:'scapula',cl:'clavicle',hu:'humerus',ra:'radius',ul:'ulna',st:'manubrium'};
  // --- every landmark pin is a term of its own
  for(const [id,p] of Object.entries(meta.pins||{}))def(id,p.label,{pins:[id],ctx:[BONE[id.split('-')[0]]]});
  // fossae of the distal humerus: the real depression is highlighted on the bone surface (orange patch) as well as pinned
  for(const [id,view] of [['hu-coronoid-fossa','front'],['hu-radial-fossa','front'],['hu-olecranon-fossa','back']])
    if(meta.pins[id]&&meta.sketch['patch-'+id])def(id,meta.pins[id].label,{sketch:['patch-'+id],ctx:['humerus','radius','ulna'],view});
  // --- bones
  [['clavicle','Clavicle'],['scapula','Scapula'],['humerus','Humerus'],['radius','Radius'],['ulna','Ulna'],
   ['scaphoid','Scaphoid'],['lunate','Lunate'],['triquetrum','Triquetrum'],['pisiform','Pisiform'],['trapezium','Trapezium'],
   ['trapezoid','Trapezoid'],['capitate','Capitate'],['hamate','Hamate'],['manubrium','Manubrium']].forEach(([k,l])=>def(k,l,{parts:[k]}));
  const CARP=['scaphoid','lunate','triquetrum','pisiform','trapezium','trapezoid','capitate','hamate'];
  const MC=[1,2,3,4,5].map(n=>'mc'+n),PP=[1,2,3,4,5].map(n=>'pp'+n),MP=[2,3,4,5].map(n=>'mp'+n),DP=[1,2,3,4,5].map(n=>'dp'+n);
  def('carpals','Carpal bones (8)',{parts:CARP});
  def('carpals-prox','Proximal carpal row',{parts:['scaphoid','lunate','triquetrum','pisiform']});
  def('carpals-dist','Distal carpal row',{parts:['trapezium','trapezoid','capitate','hamate']});
  def('metacarpals','Metacarpals (5)',{parts:MC});
  MC.forEach((k,i)=>def(k,['1st','2nd','3rd','4th','5th'][i]+' metacarpal',{parts:[k]}));
  def('phalanges','Phalanges (14)',{parts:[...PP,...MP,...DP]});
  def('phalanges-prox','Proximal phalanges',{parts:PP});def('phalanges-mid','Middle phalanges',{parts:MP});def('phalanges-dist','Distal phalanges',{parts:DP});
  def('thumb-phalanges','Phalanges of the thumb (2)',{parts:['pp1','dp1','mc1']});
  def('hand-bones','Bones of the hand (27)',{parts:[...CARP,...MC,...PP,...MP,...DP]});
  def('pectoral-girdle','Pectoral (shoulder) girdle',{parts:['clavicle','scapula']});
  def('arm-bones','Arm: humerus',{parts:['humerus']});
  def('forearm-bones','Forearm: radius & ulna',{parts:['radius','ulna']});
  def('upper-limb-bones','Bones of the upper limb',{parts:['clavicle','scapula','humerus','radius','ulna',...CARP,...MC,...PP,...MP,...DP]});
  def('shoulder-rhythm','Scapula, humerus & clavicle',{parts:['clavicle','scapula','humerus']});
  def('elbow','Elbow',{parts:['humerus','radius','ulna']});
  def('elbow-triangle','Epicondyles + olecranon',{pins:['hu-med-epicondyle','hu-lat-epicondyle','ul-olecranon'],ctx:['humerus','ulna']});
  def('carrying-angle','Carrying angle',{parts:['humerus','ulna','radius']});
  def('sternum','Sternum',{parts:['manubrium','sternum-body','xiphoid']});
  def('ribs','Ribs',{parts:ribs(1,12)});def('rib1','1st rib',{parts:['rib1']});def('ribs-2-6','2nd–6th ribs',{parts:ribs(2,6)});
  def('ribs-3-5','3rd–5th ribs',{parts:ribs(3,5)});def('ribs-1-5','Upper five ribs',{parts:ribs(1,5)});def('ribs-6','6th rib',{parts:['rib6']});def('ribs-1-8','Upper eight ribs',{parts:ribs(1,8)});
  def('costal-cartilages','Costal cartilages',{parts:['cc1','cc2','cc3','cc4','cc5','cc6','cc7']});
  // --- muscles
  const PM=['pecmaj-clav','pecmaj-sc','pecmaj-abd'];
  def('pecmaj','Pectoralis major',{parts:PM});def('pecmaj-clav','Clavicular head of pectoralis major',{parts:['pecmaj-clav']});
  def('pecmaj-sc','Sternocostal head of pectoralis major',{parts:['pecmaj-sc','pecmaj-abd']});
  def('pecmin','Pectoralis minor',{parts:['pecmin']});def('subclavius','Subclavius',{parts:['subclavius'],ctx:['clavicle','rib1']});
  def('serratus','Serratus anterior',{parts:['serratus']});def('latdorsi','Latissimus dorsi',{parts:['latdorsi'],view:'back'});
  def('teresmaj','Teres major',{parts:['teresmaj'],view:'back'});def('subscap','Subscapularis',{parts:['subscap']});
  def('coracobr','Coracobrachialis',{parts:['coracobr']});def('biceps','Biceps brachii',{parts:['biceps-short','biceps-long']});
  def('biceps-long','Long head of biceps',{parts:['biceps-long']});def('deltoid','Deltoid',{parts:['delt-clav','delt-acr','delt-spin']});
  def('ext-oblique','Aponeurosis of external oblique',{parts:['pecmaj-abd']});
  // --- real vessels
  def('subclavian-artery','Subclavian artery',{parts:['subclavian-a']});def('subclavian-vein','Subclavian vein',{parts:['subclavian-v']});
  // --- axilla
  def('wall-anterior','Anterior wall',{parts:[...PM,'pecmin','subclavius'],sketch:['axilla-w-ant','axilla-edges'],ctx:['clavicle']});
  def('wall-posterior','Posterior wall',{parts:['subscap','latdorsi','teresmaj'],sketch:['axilla-w-post','axilla-edges'],ctx:['scapula'],view:'back'});
  def('wall-medial','Medial wall',{parts:[...ribs(1,5),'serratus'],sketch:['axilla-w-med','axilla-edges']});
  def('wall-lateral','Lateral wall',{parts:['coracobr','biceps-long'],pins:['hu-groove'],sketch:['axilla-w-lat','axilla-edges'],ctx:['humerus']});
  def('axilla','Axilla',{sketch:['axilla-apex','axilla-base','axilla-w-ant','axilla-w-post','axilla-w-med','axilla-w-lat','axilla-edges'],ctx:['clavicle','scapula','humerus','rib1',...ribs(2,5)],view:'right'});
  def('axilla-apex','Apex of the axilla',{sketch:['axilla-apex','axilla-edges'],ctx:['clavicle','scapula','rib1']});
  def('axilla-base','Base of the axilla',{sketch:['axilla-base','axilla-edges'],ctx:['humerus']});
  def('ant-fold','Anterior axillary fold',{parts:['pecmaj-sc','pecmaj-abd'],sketch:['axilla-base']});
  def('post-fold','Posterior axillary fold',{parts:['latdorsi','teresmaj'],sketch:['axilla-base'],view:'back'});
  def('humeral-head-floor','Head of humerus (floor of axilla)',{pins:['hu-head'],ctx:['humerus','scapula']});
  def('axillary-artery','Axillary artery',{sketch:['ax-a-1','ax-a-2','ax-a-3'],parts:['subclavian-a'],ctx:['clavicle','rib1','humerus']});
  [1,2,3].forEach(n=>def('axillary-artery-'+n,['First','Second','Third'][n-1]+' part of the axillary artery',{sketch:['ax-a-'+n],parts:['pecmin'],ctx:['clavicle','rib1','humerus']}));
  def('axillary-sheath','Axillary sheath',{sketch:['ax-sheath','ax-a-1','ax-a-2','ax-a-3','ax-vein']});
  def('ax-branches','Branches of the axillary artery',{sketch:['ax-a-1','ax-a-2','ax-a-3','br-sup-thoracic','br-thoracoacromial','br-ta-acromial','br-ta-clavicular','br-ta-deltoid','br-ta-pectoral','br-lat-thoracic','br-subscapular','br-ant-circumflex','br-post-circumflex'],ctx:['pecmin','humerus']});
  def('br-superior-thoracic','Superior thoracic artery',{sketch:['br-sup-thoracic','ax-a-1'],ctx:['pecmin']});
  def('br-thoracoacromial','Thoracoacromial artery',{sketch:['br-thoracoacromial','br-ta-acromial','br-ta-clavicular','br-ta-deltoid','br-ta-pectoral','ax-a-2'],ctx:['pecmin']});
  def('br-lateral-thoracic','Lateral thoracic artery',{sketch:['br-lat-thoracic','ax-a-2'],ctx:['pecmin']});
  def('br-subscapular','Subscapular artery',{sketch:['br-subscapular','ax-a-3'],ctx:['subscap']});
  def('br-ant-circumflex','Anterior circumflex humeral artery',{sketch:['br-ant-circumflex','ax-a-3'],ctx:['humerus'],pins:['hu-surg-neck']});
  def('br-post-circumflex','Posterior circumflex humeral artery',{sketch:['br-post-circumflex','ax-a-3'],ctx:['humerus'],pins:['hu-surg-neck'],view:'back'});
  def('axillary-vein','Axillary vein',{sketch:['ax-vein','ax-a-1','ax-a-2','ax-a-3'],parts:['subclavian-v'],ctx:['rib1','humerus']});
  def('cephalic-vein','Cephalic vein',{sketch:['cephalic-v','ax-vein'],ctx:['clavicle','humerus']});
  def('lymph-nodes','Axillary lymph nodes',{sketch:['ln-pectoral','ln-subscapular','ln-humeral','ln-central','ln-apical'],ctx:['clavicle','humerus','rib1']});
  def('ln-pectoral','Pectoral (anterior) nodes',{sketch:['ln-pectoral','br-lat-thoracic'],ctx:['pecmin']});
  def('ln-subscapular','Subscapular (posterior) nodes',{sketch:['ln-subscapular','br-subscapular'],ctx:['subscap'],view:'back'});
  def('ln-humeral','Humeral (lateral) nodes',{sketch:['ln-humeral','ax-vein'],ctx:['humerus']});
  def('ln-central','Central nodes',{sketch:['ln-central'],ctx:['pecmin','humerus']});
  def('ln-apical','Apical nodes',{sketch:['ln-apical','clavipectoral-fascia'],ctx:['clavicle','rib1']});
  // --- pectoral region & breast
  def('nipple','Nipple–areola complex',{sketch:['nipple']});
  def('midclavicular','Midclavicular line',{sketch:['midclavicular-line'],ctx:['clavicle']});
  def('midaxillary','Midaxillary line',{sketch:['midaxillary-line'],ctx:['ribs-2-6']});
  def('jugular-notch','Jugular notch',{pins:['st-jugular'],ctx:['manubrium']});
  def('sternal-angle','Sternal angle',{pins:['st-angle'],ctx:['manubrium','sternum-body']});
  def('breast','Breast (mammary gland)',{sketch:['breast','nipple'],ctx:['ribs-2-6']});
  def('breast-uo','Upper outer quadrant',{sketch:['breast:UO']});def('breast-ui','Upper inner quadrant',{sketch:['breast:UI']});
  def('breast-lo','Lower outer quadrant',{sketch:['breast:LO']});def('breast-li','Lower inner quadrant',{sketch:['breast:LI']});
  def('breast-extent','Extent of the breast: ribs 2–6, sternum to midaxillary line',{sketch:['breast','midaxillary-line'],parts:[...ribs(2,6),'sternum-body'],dim:true});
  def('retromammary','Retromammary space',{sketch:['retromammary','breast'],parts:['pecmaj-sc']});
  def('pectoral-fascia','Pectoral (deep) fascia',{sketch:['pectoral-fascia'],parts:['pecmaj-sc','pecmaj-clav']});
  def('axillary-tail','Axillary tail of Spence',{sketch:['axillary-tail','ln-pectoral','breast'],ctx:['pecmaj-sc']});
  def('clavipectoral','Clavipectoral fascia',{sketch:['clavipectoral-fascia'],parts:['subclavius','pecmin'],ctx:['clavicle']});
  def('supraclavicular','Supraclavicular nerves',{sketch:['n-supraclavicular'],ctx:['clavicle']});
  def('intercostal-nerves','Intercostal nerves',{sketch:['n-intercostal','n-intercostal-cut'],parts:ribs(2,6)});
  def('lat-pectoral-nerve','Lateral pectoral nerve',{sketch:['n-lat-pectoral'],parts:['pecmaj-sc','pecmaj-clav']});
  def('med-pectoral-nerve','Medial pectoral nerve',{sketch:['n-med-pectoral'],parts:['pecmin']});
  def('nerve-subclavius','Nerve to subclavius',{sketch:['n-subclavius'],parts:['subclavius']});
  def('long-thoracic','Long thoracic nerve',{sketch:['n-long-thoracic'],parts:['serratus']});
  def('internal-thoracic-artery','Internal thoracic artery',{sketch:['internal-thoracic-a','itn-perforators'],parts:['subclavian-a','sternum-body'],ctx:['ribs-2-6']});
  def('perforating-branches','Perforating branches',{sketch:['itn-perforators','internal-thoracic-a'],ctx:['sternum-body','ribs-2-6']});
  def('posterior-intercostal','Posterior intercostal arteries (lateral branches)',{sketch:['post-intercostal-a'],ctx:['ribs-3-5']});
  def('internal-thoracic-vein','Internal thoracic vein',{sketch:['internal-thoracic-v','internal-thoracic-a'],parts:['brachiocephalic-v'],ctx:['sternum-body']});
  def('lat-thoracic-vein','Lateral thoracic vein',{sketch:['lat-thoracic-v','br-lat-thoracic'],ctx:['pecmin']});
  def('muscles-pectoral','Muscles of the pectoral region',{parts:[...PM,'pecmin','subclavius','serratus']});
  // --- terms with no 3D model: keep them clickable so the reader knows why
  return T;
}
export function kindOf(t){return t.sketch&&t.sketch.length&&!t.sketch.every(x=>x.startsWith('patch-'))?'schematic':(t.parts&&t.parts.length)||(t.sketch&&t.sketch.length)?'real':t.pins&&t.pins.length?'landmark':'none'}
