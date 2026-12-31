import {
  buildShuffledOptions,
  createSyntheticQuestion,
  type SyntheticArshadQuestion,
} from './types';

interface ClozeBlank {
  readonly answer: string;
  readonly distractors: readonly [string, string, string];
  readonly noteFa: string;
  readonly noteEn: string;
}

interface ClozePassageSpec {
  readonly slug: string;
  readonly titleEn: string;
  readonly titleFa: string;
  readonly lessonId: 'eng_esp_structural' | 'eng_esp_geotech' | 'eng_msc_1264';
  readonly body: string;
  readonly blanks: readonly [ClozeBlank, ClozeBlank, ClozeBlank, ClozeBlank, ClozeBlank];
}

const CLOZE_PASSAGES: readonly ClozePassageSpec[] = [
  {
    slug: 'seismic-base-isolation',
    titleEn: 'Seismic Base Isolation Systems',
    titleFa: 'سیستم‌های جداسازی لرزه‌ای پایه',
    lessonId: 'eng_esp_structural',
    body:
      'Seismic base isolation protects critical structures by inserting flexible bearings between the superstructure and its foundation. By deliberately ...(1)... the fundamental vibration period of the building, the isolation layer shifts the structure away from the high-energy frequency range of most earthquakes. Lead-rubber bearings combine alternating layers of elastomer and thin steel shims with a central lead core that ...(2)... hysteretic energy during strong shaking. Unlike conventional fixed-base buildings that rely on structural ...(3)... and controlled cracking to survive major quakes, isolated buildings experience dramatically reduced floor accelerations and inter-story ...(4).... Consequently, sensitive hospital equipment and nonstructural partitions remain fully ...(5)... immediately after a design-level seismic event.',
    blanks: [
      { answer: 'lengthening', distractors: ['shortening', 'erasing', 'inverting'], noteFa: 'جداساز پایه دوره تناوب اصلی سازه را افزایش (طولانی‌تر) می‌دهد.', noteEn: 'Base isolation increases ("lengthens") the fundamental period.' },
      { answer: 'dissipates', distractors: ['generates', 'amplifies', 'freezes'], noteFa: 'هسته سربی انرژی لرزه‌ای را به صورت هیسترزیس مستهلک می‌کند.', noteEn: 'The lead core dissipates seismic energy hysteretically.' },
      { answer: 'ductility', distractors: ['porosity', 'buoyancy', 'alkalinity'], noteFa: 'ساختمان‌های پایه-ثابت به شکل‌پذیری سازه‌ای تکیه می‌کنند.', noteEn: 'Fixed-base buildings rely on structural ductility.' },
      { answer: 'drift', distractors: ['scour', 'slump', 'camber'], noteFa: 'تغییرمکان نسبی طبقات (inter-story drift) به‌شدت کاهش می‌یابد.', noteEn: 'Inter-story drift drops sharply with base isolation.' },
      { answer: 'operational', distractors: ['obsolete', 'fractured', 'submerged'], noteFa: 'تجهیزات بیمارستانی بلافاصله پس از زلزله عملیاتی (در سرویس) باقی می‌مانند.', noteEn: 'Hospital equipment remains operational after the quake.' },
    ],
  },
  {
    slug: 'soil-liquefaction',
    titleEn: 'Earthquake-Induced Soil Liquefaction',
    titleFa: 'روانگرایی خاک بر اثر زلزله',
    lessonId: 'eng_esp_geotech',
    body:
      'Liquefaction occurs when saturated, loose granular soils are subjected to rapid cyclic shear loading during an earthquake. Because the shaking happens too quickly for pore water to ...(1)..., excess pore water pressure builds up progressively with each load cycle. According to Terzaghi’s effective stress principle, this pressure rise reduces intergranular ...(2)... stress toward zero. Once effective stress vanishes, the soil deposit loses its shear ...(3)... and behaves temporarily like a viscous liquid, causing buried pipelines to float and shallow footings to tilt or ...(4).... Ground improvement techniques such as vibro-compaction, stone columns, and deep soil mixing are widely used to densify susceptible strata and provide rapid ...(5)... paths.',
    blanks: [
      { answer: 'drain', distractors: ['freeze', 'evaporate', 'crystallize'], noteFa: 'در حین زلزله آب حفره‌ای فرصت زهکشی (drain) ندارد.', noteEn: 'Pore water cannot drain rapidly enough during cyclic shaking.' },
      { answer: 'effective', distractors: ['atmospheric', 'capillary', 'osmotic'], noteFa: 'اصل تنش مؤثر ترزاقی: افزایش فشار آب حفره‌ای تنش مؤثر بین‌دانه‌ای را کم می‌کند.', noteEn: 'Effective stress drops as pore pressure rises.' },
      { answer: 'strength', distractors: ['permeability', 'plasticity', 'density'], noteFa: 'با صفر شدن تنش مؤثر، مقاومت برشی خاک از بین می‌رود.', noteEn: 'Soil loses its shear strength when effective stress vanishes.' },
      { answer: 'settle', distractors: ['solidify', 'harden', 'expand'], noteFa: 'پی‌های سطحی دچار نشست یا واژگونی می‌شوند.', noteEn: 'Shallow footings tilt or settle excessively.' },
      { answer: 'drainage', distractors: ['erosion', 'corrosion', 'abrasion'], noteFa: 'ستون‌های سنگی مسیرهای زهکشی سریع ایجاد می‌کنند.', noteEn: 'Stone columns provide rapid drainage paths.' },
    ],
  },
  {
    slug: 'prestressed-concrete',
    titleEn: 'Principles of Prestressed Concrete',
    titleFa: 'اصول بتن پیش‌تنیده',
    lessonId: 'eng_esp_structural',
    body:
      'Concrete possesses high compressive strength but relatively weak tensile capacity, causing ordinary reinforced beams to crack under service loads. Prestressed concrete overcomes this ...(1)... by introducing an intentional compressive force before external loads are applied. In post-tensioned members, high-strength steel tendons are threaded through embedded ...(2)... and tensioned with hydraulic jacks once the concrete reaches adequate strength. This precompression counteracts the tensile stresses ...(3)... by dead and live bending moments, keeping the entire cross-section active and minimizing long-term ...(4).... However, designers must carefully estimate prestress ...(5)... caused by elastic shortening, concrete creep, drying shrinkage, and steel relaxation.',
    blanks: [
      { answer: 'limitation', distractors: ['advantage', 'symmetry', 'surplus'], noteFa: 'بتن پیش‌تنیده بر این محدودیت (ضعف کششی بتن) غلبه می‌کند.', noteEn: 'Prestressing overcomes concrete’s tensile limitation.' },
      { answer: 'ducts', distractors: ['weirs', 'piles', 'flumes'], noteFa: 'در پس‌کشیدگی، کابل‌ها از درون غلاف‌ها (ducts) عبور داده می‌شوند.', noteEn: 'Post-tensioning tendons pass through embedded ducts.' },
      { answer: 'induced', distractors: ['abolished', 'prevented', 'filtered'], noteFa: 'تنش‌های کششی القاشده توسط لنگرهای مرده و زنده.', noteEn: 'Tensile stresses induced by gravity bending moments.' },
      { answer: 'deflection', distractors: ['hydration', 'filtration', 'compaction'], noteFa: 'پیش‌تنیدگی خیز بلندمدت تیر را به حداقل می‌رساند.', noteEn: 'Prestressing minimizes long-term beam deflection.' },
      { answer: 'losses', distractors: ['gains', 'surges', 'profits'], noteFa: 'طراح باید افت‌های پیش‌تنیدگی (prestress losses) را محاسبه کند.', noteEn: 'Designers must compute prestress losses from creep, shrinkage, and relaxation.' },
    ],
  },
  {
    slug: 'hydraulic-jump-stilling',
    titleEn: 'Hydraulic Jumps in Stilling Basins',
    titleFa: 'پرش هیدرولیکی در حوضچه‌های آرامش',
    lessonId: 'eng_msc_1264',
    body:
      'Water discharging over a high dam spillway accelerates down the chute into a high-velocity, shallow ...(1)... flow possessing immense kinetic energy. If released directly onto an erodible riverbed, this jet would cause catastrophic ...(2)... that could undermine the dam toe. To dissipate the excess energy safely, hydraulic engineers design a concrete stilling basin that forces a controlled hydraulic ...(3)... to occur within a paved apron. Across the jump, flow transitions abruptly from supercritical to subcritical while conserving specific ...(4)... rather than specific energy. Chute blocks and baffle piers are frequently installed on the basin floor to stabilize the jump position and ...(5)... the required length of the concrete apron.',
    blanks: [
      { answer: 'supercritical', distractors: ['laminar', 'subcritical', 'stagnant'], noteFa: 'جریان سریع و کم‌عمق پایین‌دست سرریز فوق‌بحرانی (supercritical) است.', noteEn: 'High-velocity shallow chute flow is supercritical.' },
      { answer: 'scour', distractors: ['siltation', 'curing', 'rutting'], noteFa: 'رهایش مستقیم جت باعث آبشستگی (scour) شدید بستر می‌شود.', noteEn: 'High-energy jets cause severe riverbed scour.' },
      { answer: 'jump', distractors: ['creep', 'drift', 'slump'], noteFa: 'حوضچه آرامش پرش هیدرولیکی کنترل‌شده ایجاد می‌کند.', noteEn: 'A stilling basin forces a controlled hydraulic jump.' },
      { answer: 'force', distractors: ['heat', 'viscosity', 'porosity'], noteFa: 'در پرش هیدرولیکی نیروی مخصوص (specific force) پایسته است نه انرژی مخصوص.', noteEn: 'Specific force (momentum) is conserved across a jump.' },
      { answer: 'shorten', distractors: ['prolong', 'double', 'reverse'], noteFa: 'بلوک‌های میراکننده طول مورد نیاز حوضچه را کوتاه‌تر می‌کنند.', noteEn: 'Baffle piers shorten the required stilling basin length.' },
    ],
  },
  {
    slug: 'clay-consolidation',
    titleEn: 'Primary Consolidation and Preloading',
    titleFa: 'تحکیم اولیه رس و پیش‌بارگذاری',
    lessonId: 'eng_esp_geotech',
    body:
      'Constructing highway embankments over soft saturated marine clays presents a major challenge because primary consolidation may continue for decades. Because clay has extremely low ...(1)..., excess pore pressures generated by the fill dissipate very slowly. According to Terzaghi’s one-dimensional theory, consolidation time is proportional to the ...(2)... of the maximum drainage path length. To accelerate settlement prior to paving, engineers often place a temporary ...(3)... fill combined with prefabricated vertical wick drains. These closely spaced drains convert the slow vertical seepage into rapid ...(4)... flow toward the drains, allowing ninety percent of ultimate consolidation to finish within months rather than ...(5)....',
    blanks: [
      { answer: 'permeability', distractors: ['plasticity', 'elasticity', 'ductility'], noteFa: 'رس نفوذپذیری (permeability) بسیار کمی دارد.', noteEn: 'Clay has very low hydraulic permeability.' },
      { answer: 'square', distractors: ['cube', 'logarithm', 'root'], noteFa: 'زمان تحکیم با مجذور طول مسیر زهکشی متناسب است ($t \\propto H_{dr}^2$).', noteEn: 'Consolidation time varies with the square of drainage path length.' },
      { answer: 'surcharge', distractors: ['buoyant', 'tensile', 'seismic'], noteFa: 'خاکریز سربار موقت (surcharge fill) برای پیش‌بارگذاری استفاده می‌شود.', noteEn: 'Temporary surcharge preloading speeds up settlement.' },
      { answer: 'radial', distractors: ['turbulent', 'upward', 'oscillatory'], noteFa: 'زهکش‌های قائم جریان را به جریان شعاعی (افقی) سریع تبدیل می‌کنند.', noteEn: 'Wick drains induce rapid radial (horizontal) drainage.' },
      { answer: 'years', distractors: ['seconds', 'meters', 'tons'], noteFa: 'تحکیم طی چند ماه به‌جای چند سال کامل می‌شود.', noteEn: 'Consolidation finishes in months rather than years.' },
    ],
  },
  {
    slug: 'rebar-corrosion',
    titleEn: 'Chloride-Induced Reinforcement Corrosion',
    titleFa: 'خوردگی آرماتور ناشی از یون کلراید',
    lessonId: 'eng_esp_structural',
    body:
      'In sound reinforced concrete, the highly alkaline pore solution forms a microscopic passive oxide film around steel bars that inhibits rusting. However, in marine environments or roadways treated with deicing salts, chloride ions gradually ...(1)... through the concrete cover. Once the chloride concentration at the bar surface exceeds a critical ...(2)..., the protective passive film breaks down locally. The resulting corrosion products occupy several times the volume of the original steel, generating internal expansive ...(3)... that crack and spall the surrounding concrete. Specifying a low water-cement ratio, supplementary pozzolans such as silica fume, and generous concrete ...(4)... significantly delays corrosion initiation and extends structural ...(5)... life.',
    blanks: [
      { answer: 'penetrate', distractors: ['evaporate', 'solidify', 'rebound'], noteFa: 'یون‌های کلراید به‌تدریج در پوشش بتنی نفوذ می‌کنند.', noteEn: 'Chloride ions penetrate through the concrete cover.' },
      { answer: 'threshold', distractors: ['modulus', 'gradient', 'camber'], noteFa: 'غلظت آستانه بحرانی کلراید (critical threshold).', noteEn: 'Exceeding the critical chloride threshold initiates depassivation.' },
      { answer: 'stresses', distractors: ['currents', 'moments', 'velocities'], noteFa: 'محصولات زنگ‌زدگی تنش‌های انبساطی داخلی ایجاد می‌کنند.', noteEn: 'Expanding rust generates internal tensile stresses.' },
      { answer: 'cover', distractors: ['slump', 'ballast', 'asphalt'], noteFa: 'پوشش بتنی مناسب (concrete cover) نفوذ کلراید را به تأخیر می‌اندازد.', noteEn: 'Generous concrete cover delays chloride arrival.' },
      { answer: 'service', distractors: ['thermal', 'acoustic', 'optical'], noteFa: 'عمر بهره‌برداری (service life) سازه افزایش می‌یابد.', noteEn: 'Low permeability extends structural service life.' },
    ],
  },
  {
    slug: 'flexible-pavement-design',
    titleEn: 'Flexible Asphalt Pavement Distress',
    titleFa: 'خرابی‌های روسازی انعطاف‌پذیر آسفالتی',
    lessonId: 'eng_msc_1264',
    body:
      'A flexible pavement distributes heavy wheel loads downward through successive layers of hot-mix asphalt, granular base, and subbase so that the underlying ...(1)... is not overstressed. Two primary structural distress modes govern mechanistic-empirical pavement design: fatigue cracking and permanent ...(2).... Fatigue cracking initiates at the bottom of the asphalt layer where repeated tensile ...(3)... exceed the mix endurance limit, eventually propagating upward as alligator cracks. Conversely, rutting appears as longitudinal depressions along the wheel paths caused by plastic deformation in the asphalt or unbound layers. Because pavement damage scales roughly with the ...(4)... power of axle weight, overloading heavy trucks drastically ...(5)... remaining roadway life.',
    blanks: [
      { answer: 'subgrade', distractors: ['abutment', 'parapet', 'diaphragm'], noteFa: 'لایه‌های روسازی بار چرخ را پخش می‌کنند تا بستر خاک (subgrade) بیش از حد تنش نبیند.', noteEn: 'Pavement layers protect the underlying subgrade soil.' },
      { answer: 'rutting', distractors: ['spalling', 'buckling', 'piping'], noteFa: 'شیارشدگی دائمی (rutting) دومین مد اصلی خرابی روسازی آسفالتی است.', noteEn: 'Fatigue cracking and rutting are the two primary distress modes.' },
      { answer: 'strains', distractors: ['pressures', 'volumes', 'slopes'], noteFa: 'کرنش‌های کششی تکرارشونده در زیر لایه آسفالت عامل ترک خستگی است.', noteEn: 'Repeated tensile strains at the HMA bottom drive fatigue cracking.' },
      { answer: 'fourth', distractors: ['first', 'square', 'half'], noteFa: 'قانون توان چهارم آشتو در تخریب روسازی.', noteEn: 'The AASHTO fourth-power law links axle load to pavement damage.' },
      { answer: 'reduces', distractors: ['doubles', 'preserves', 'stabilizes'], noteFa: 'اضافه‌بار کامیون‌ها عمر باقی‌مانده راه را به شدت کاهش می‌دهد.', noteEn: 'Overloaded trucks drastically reduce pavement life.' },
    ],
  },
  {
    slug: 'steel-composite-beams',
    titleEn: 'Steel-Concrete Composite Floor Systems',
    titleFa: 'سیستم‌های سقف مرکب فولاد و بتن',
    lessonId: 'eng_esp_structural',
    body:
      'Composite floor construction pairs a concrete deck slab with supporting steel I-beams so both materials act as a unified structural ...(1).... Because concrete excels in compression while steel provides high tensile capacity, placing the neutral axis near the top flange maximizes flexural ...(2).... Headed steel shear studs welded along the top flange transfer horizontal shear forces across the interface and prevent relative ...(3)... between the slab and girder. Compared to non-composite beams carrying identical loads, composite members offer shallower floor depths, higher bending ...(4)..., and smaller live-load deflections. During concrete placement, however, designers must check the bare steel section alone unless temporary ...(5)... is provided beneath the beams.',
    blanks: [
      { answer: 'unit', distractors: ['void', 'crack', 'hinge'], noteFa: 'دال بتنی و تیر فولادی به صورت یک واحد سازه‌ای یکپارچه عمل می‌کنند.', noteEn: 'Both materials act together as a single composite unit.' },
      { answer: 'efficiency', distractors: ['porosity', 'corrosion', 'turbidity'], noteFa: 'بهره‌وری خمشی مقطع مرکب حداکثر می‌شود.', noteEn: 'Composite action maximizes flexural efficiency.' },
      { answer: 'slip', distractors: ['creep', 'seepage', 'scour'], noteFa: 'برش‌گیرها از لغزش نسبی بین دال و بال بالایی تیر جلوگیری می‌کنند.', noteEn: 'Shear studs prevent horizontal interface slip.' },
      { answer: 'stiffness', distractors: ['fragility', 'roughness', 'salinity'], noteFa: 'سختی خمشی مقطع مرکب به مراتب بیشتر است.', noteEn: 'Composite beams provide significantly greater bending stiffness.' },
      { answer: 'shoring', distractors: ['grouting', 'dredging', 'milling'], noteFa: 'در صورت نبود شمع‌بندی موقت (shoring)، تیر فولادی باید وزن بتن تازه را به تنهایی تحمل کند.', noteEn: 'Without temporary shoring, the bare steel beam carries wet concrete weight.' },
    ],
  },
  {
    slug: 'earth-dam-seepage',
    titleEn: 'Seepage Control in Embankment Dams',
    titleFa: 'کنترل نشت در سدهای خاکی',
    lessonId: 'eng_esp_geotech',
    body:
      'Because earthfill dams are constructed from natural soils rather than monolithic concrete, water inevitably seeps through the embankment and its foundation. Uncontrolled seepage emerging on the downstream slope can trigger sloughing, boiling, and progressive internal ...(1).... Therefore, zoned earth dams incorporate a central low-permeability clay ...(2)... flanked by free-draining sand-and-gravel shells that provide structural stability. An internal chimney drain connected to a horizontal drainage blanket intercepts seepage water, pulling the ...(3)... line safely downward away from the downstream face. Graded granular ...(4)... layers are carefully proportioned so that water flows freely into the drain without washing fine soil ...(5)... out of the core.',
    blanks: [
      { answer: 'erosion', distractors: ['hydration', 'vibration', 'contraction'], noteFa: 'نشت کنترل‌نشده موجب فرسایش درونی (internal erosion) می‌شود.', noteEn: 'Uncontrolled seepage causes internal piping erosion.' },
      { answer: 'core', distractors: ['flange', 'chord', 'girder'], noteFa: 'هسته رسی کم‌نفوذ (clay core) در سد خاکی ناحیه‌بندی‌شده.', noteEn: 'Zoned dams use a central low-permeability clay core.' },
      { answer: 'phreatic', distractors: ['elastic', 'plastic', 'acoustic'], noteFa: 'زهکش دودکشی خط تراوش (phreatic line) را به پایین می‌کشد.', noteEn: 'Chimney drains lower the phreatic surface safely inside the dam.' },
      { answer: 'filter', distractors: ['asphalt', 'timber', 'plastic'], noteFa: 'لایه‌های فیلتر دانه‌بندی‌شده از شسته‌شدن ریزدانه‌ها جلوگیری می‌کنند.', noteEn: 'Graded granular filter layers retain core fines.' },
      { answer: 'particles', distractors: ['bolts', 'tendons', 'girders'], noteFa: 'جلوگیری از خروج ذرات ریز خاک از هسته.', noteEn: 'Filters prevent migration of fine soil particles.' },
    ],
  },
  {
    slug: 'pipe-network-water-hammer',
    titleEn: 'Hydraulic Transients in Pressurized Pipelines',
    titleFa: 'جریان‌های غیرماندگار و ضربه قوچ در خطوط لوله',
    lessonId: 'eng_msc_1264',
    body:
      'Sudden changes in flow velocity inside long pressurized water mains—such as an abrupt pump power failure or rapid valve ...(1)...—generate high-amplitude pressure waves called water hammer. According to Joukowsky’s equation, the peak pressure surge is proportional to fluid density, wave ...(2)..., and the instantaneous velocity change. If the valve closes in less than the critical round-trip travel time of the wave, the full theoretical pressure spike develops and can ...(3)... pipes or blow out joints. Furthermore, negative pressure waves reflected from reservoirs may drop line pressure below vapor pressure, inducing column separation and destructive ...(4).... Surge tanks, air chambers, and slow-closing check valves are routinely installed to ...(5)... transient pressure extremes.',
    blanks: [
      { answer: 'closure', distractors: ['welding', 'painting', 'excavation'], noteFa: 'بستن ناگهانی شیر (rapid valve closure) عامل اصلی ضربه قوچ است.', noteEn: 'Rapid valve closure triggers water hammer.' },
      { answer: 'celerity', distractors: ['porosity', 'acidity', 'plasticity'], noteFa: 'سرعت انتشار موج فشار (wave celerity) در رابطه ژوکوفسکی.', noteEn: 'Joukowsky surge depends on pressure wave celerity $c$.' },
      { answer: 'rupture', distractors: ['lubricate', 'polish', 'insulate'], noteFa: 'پیک فشار ضربه قوچ می‌تواند باعث ترکیدن (rupture) لوله شود.', noteEn: 'Extreme surges can rupture pipelines.' },
      { answer: 'cavitation', distractors: ['consolidation', 'carbonation', 'compaction'], noteFa: 'افت فشار به زیر فشار بخار سبب کاویتاسیون می‌شود.', noteEn: 'Sub-vapor pressures cause column separation and cavitation.' },
      { answer: 'attenuate', distractors: ['magnify', 'initiate', 'accelerate'], noteFa: 'تانک‌های ضربه‌گیر پیک فشار را میرا و تضعیف (attenuate) می‌کنند.', noteEn: 'Surge tanks attenuate transient pressure spikes.' },
    ],
  },
  {
    slug: 'deep-excavation-shoring',
    titleEn: 'Deep Excavation Support Systems',
    titleFa: 'سیستم‌های پایدارسازی گودهای عمیق شهری',
    lessonId: 'eng_esp_geotech',
    body:
      'Excavating multi-level basements in congested urban centers requires rigid retaining walls to safeguard adjacent utilities and structures from ground ...(1).... Soldier-pile-and-lagging walls are economical in dry stiff soils, whereas cast-in-place reinforced concrete diaphragm walls are preferred in soft saturated strata where groundwater ...(2)... is essential. As excavation deepens, lateral earth and water pressures are resisted by either internal steel struts or post-tensioned ground ...(3)... drilled into competent soil behind the active failure wedge. In very soft clays, engineers must also check basal ...(4)... stability to ensure that overburden weight outside the cut does not push the excavation floor upward. Inclinometers and optical survey prisms are monitored daily to verify that wall deflections remain within allowable ...(5)....',
    blanks: [
      { answer: 'movements', distractors: ['vibrations', 'echoes', 'shadows'], noteFa: 'حفاظت از ساختمان‌های مجاور در برابر جابه‌جایی‌های زمین.', noteEn: 'Rigid shoring limits adjacent ground movements.' },
      { answer: 'cutoff', distractors: ['aeration', 'runoff', 'evaporation'], noteFa: 'دیوار دیافراگمی برای آب‌بندی (cutoff) آب زیرزمینی به کار می‌رود.', noteEn: 'Diaphragm walls provide effective groundwater cutoff.' },
      { answer: 'anchors', distractors: ['flanges', 'weirs', 'stirrups'], noteFa: 'مهارهای کششی پیش‌تنیده (ground anchors / tiebacks).', noteEn: 'Post-tensioned ground anchors restrain retaining walls.' },
      { answer: 'heave', distractors: ['rutting', 'spalling', 'bleeding'], noteFa: 'کنترل پایداری در برابر بالاآمدگی کف گود (basal heave) در رس نرم.', noteEn: 'Basal heave occurs when soft clay pushes upward into a deep cut.' },
      { answer: 'tolerances', distractors: ['gradients', 'volumes', 'frequencies'], noteFa: 'جابه‌جایی دیوار باید درون رواداری‌ها (حدود مجاز) باقی بماند.', noteEn: 'Monitoring checks deflections against allowable tolerances.' },
    ],
  },
  {
    slug: 'steel-local-buckling',
    titleEn: 'Compactness and Local Buckling in Steel Shapes',
    titleFa: 'فشردگی و کمانش موضعی در مقاطع فولادی',
    lessonId: 'eng_esp_structural',
    body:
      'Modern hot-rolled steel I-beams and hollow structural sections consist of slender plate elements—flanges and webs—that carry high compressive stresses under axial load or bending. If the width-to-thickness ...(1)... of a compressed plate element is too large, it will ripple out of plane by local ...(2)... before reaching the material yield stress. Design codes such as AISC 360 classify cross-sections as compact, noncompact, or ...(3)... by comparing element slenderness against limits $\\lambda_p$ and $\\lambda_r$. Only compact sections can develop their full ...(4)... bending moment $M_p$ and sustain the inelastic rotation capacity needed for seismic moment frames. When slender webs are unavoidable in deep plate girders, designers weld transverse ...(5)... to subdivide the web panels and boost shear capacity.',
    blanks: [
      { answer: 'ratio', distractors: ['sum', 'product', 'angle'], noteFa: 'نسبت عرض به ضخامت (width-to-thickness ratio) معیار فشردگی است.', noteEn: 'Width-to-thickness ratio governs plate local buckling.' },
      { answer: 'buckling', distractors: ['melting', 'freezing', 'swelling'], noteFa: 'کمانش موضعی (local buckling) پیش از تسلیم.', noteEn: 'Slender plates fail by local buckling before yielding.' },
      { answer: 'slender', distractors: ['plastic', 'hollow', 'rigid'], noteFa: 'سه‌گانه استاندارد AISC: فشرده (compact)، غیرفشرده (noncompact) و لاغر (slender).', noteEn: 'AISC classifies sections as compact, noncompact, or slender.' },
      { answer: 'plastic', distractors: ['elastic', 'brittle', 'thermal'], noteFa: 'مقاطع فشرده قادر به رسیدن به لنگر پلاستیک کامل $M_p$ هستند.', noteEn: 'Compact sections attain full plastic moment $M_p$.' },
      { answer: 'stiffeners', distractors: ['dowels', 'culverts', 'anchors'], noteFa: 'سخت‌کننده‌های عرضی جان در تیرورق‌ها.', noteEn: 'Transverse stiffeners increase plate girder web shear capacity.' },
    ],
  },
  {
    slug: 'urban-stormwater-runoff',
    titleEn: 'Urbanization and Stormwater Hydrographs',
    titleFa: 'شهرنشینی و هیدروگراف رواناب شهری',
    lessonId: 'eng_msc_1264',
    body:
      'Replacing natural vegetated watersheds with impervious asphalt streets and rooftops fundamentally alters the local hydrologic cycle. Because rainwater can no longer ...(1)... into the underlying soil, both the total volume of surface runoff and the speed of overland flow rise dramatically. As a result, urban storm hydrographs exhibit a much shorter time to ...(2)... and a sharply higher peak discharge compared with pre-development conditions. Traditional storm sewers merely convey this surge rapidly downstream, often aggravating riverine ...(3).... Contemporary low-impact development addresses the problem at its source by incorporating permeable pavements, vegetated bioswales, and ...(4)... basins that temporarily store storm runoff and restore natural groundwater ...(5)....',
    blanks: [
      { answer: 'infiltrate', distractors: ['condense', 'corrode', 'solidify'], noteFa: 'سطوح نفوذناپذیر مانع نفوذ (infiltrate) باران به خاک می‌شوند.', noteEn: 'Impervious surfaces stop rainwater from infiltrating the soil.' },
      { answer: 'peak', distractors: ['freeze', 'yield', 'decay'], noteFa: 'زمان رسیدن به اوج هیدروگراف (time to peak) کوتاه‌تر می‌شود.', noteEn: 'Urbanization shortens time to peak on a hydrograph.' },
      { answer: 'flooding', distractors: ['drought', 'subsidence', 'abrasion'], noteFa: 'انتقال سریع رواناب به پایین‌دست سیلاب (flooding) را تشدید می‌کند.', noteEn: 'Rapid conveyance aggravates downstream flooding.' },
      { answer: 'detention', distractors: ['evaporation', 'distillation', 'extrusion'], noteFa: 'حوضچه‌های تأخیری (detention basins) رواناب را موقتاً ذخیره می‌کنند.', noteEn: 'Detention basins temporarily attenuate stormwater surges.' },
      { answer: 'recharge', distractors: ['depletion', 'piping', 'leaching'], noteFa: 'تغذیه طبیعی آبخوان‌های زیرزمینی (groundwater recharge).', noteEn: 'LID techniques promote natural groundwater recharge.' },
    ],
  },
  {
    slug: 'highway-sight-distance',
    titleEn: 'Geometric Alignment and Sight Distance',
    titleFa: 'طراحی هندسی مسیر و مسافت دید ایمن',
    lessonId: 'eng_msc_1264',
    body:
      'Safe highway geometric design hinges on providing drivers with adequate visibility to perceive hazards and react in time. Stopping sight distance (SSD) consists of two components: the distance traveled during brake ...(1)... time and the braking distance required to bring the vehicle to a complete halt. On steep downgrades, gravity opposes deceleration, which substantially ...(2)... the required braking distance compared with level terrain. Along crest vertical curves, minimum curve length is governed by maintaining an unobstructed line of ...(3)... over the summit between driver eye height and object height. On horizontal curves, obstructions such as cut slopes or median barriers near the inside edge must be set back by the middle ...(4)... so drivers retain clear visibility around the ...(5)....',
    blanks: [
      { answer: 'reaction', distractors: ['curing', 'vibration', 'consolidation'], noteFa: 'زمان ادراک و عکس‌العمل ترمز (perception-reaction time = 2.5s).', noteEn: 'SSD sums perception-reaction distance and braking distance.' },
      { answer: 'increases', distractors: ['halves', 'eliminates', 'reverses'], noteFa: 'در سرازیری مسافت ترمز افزایش می‌یابد.', noteEn: 'Downgrades increase required braking distance.' },
      { answer: 'sight', distractors: ['shear', 'thrust', 'flow'], noteFa: 'خط دید آزاد (line of sight) روی قوس قائم محدب.', noteEn: 'Crest vertical curves preserve an unobstructed line of sight.' },
      { answer: 'ordinate', distractors: ['chord', 'tangent', 'radius'], noteFa: 'فاصله آزاد جانبی داخلی در قوس افقی برابر middle ordinate ($M$) است.', noteEn: 'Horizontal sightline offset is the middle ordinate $M$.' },
      { answer: 'bend', distractors: ['pier', 'joint', 'culvert'], noteFa: 'دید واضح در اطراف پیچ (bend) جاده.', noteEn: 'Setting back obstacles preserves visibility around the bend.' },
    ],
  },
  {
    slug: 'deep-pile-foundations',
    titleEn: 'Load Transfer in Driven and Drilled Piles',
    titleFa: 'انتقال بار در شمع‌های کوبشی و درجا',
    lessonId: 'eng_esp_geotech',
    body:
      'When shallow spread footings would experience excessive settlement or inadequate bearing capacity in weak upper soils, engineers specify deep pile foundations. A single pile transfers structural column loads into the ground through a combination of end bearing at the pile ...(1)... and skin friction along the embedded shaft. In soft clay overlying dense gravel, the majority of resistance typically develops at the toe, classifying the member as an end-bearing pile. Conversely, when a soft clay layer consolidates under newly placed surface fill, downward soil movement exerts ...(2)... skin friction—also called downdrag—that adds extra axial load onto the pile. When piles are installed closely in a group, overlapping stress ...(3)... reduce overall bearing efficiency below the sum of individual capacities. Static load tests and dynamic wave-equation analyses are conducted on site to ...(4)... design capacity and confirm installation ...(5)....',
    blanks: [
      { answer: 'tip', distractors: ['cap', 'neck', 'flange'], noteFa: 'باربری نوک شمع (pile tip / toe) و اصطکاک جداره.', noteEn: 'End bearing acts at the pile tip.' },
      { answer: 'negative', distractors: ['buoyant', 'passive', 'elastic'], noteFa: 'اصطکاک جداره منفی (downdrag) ناشی از نشست خاک اطراف شمع.', noteEn: 'Consolidating clay applies negative skin friction (downdrag).' },
      { answer: 'zones', distractors: ['plates', 'weirs', 'chords'], noteFa: 'هم‌پوشانی حباب‌ها/نواحی تنش در گروه شمع‌ها راندمان را کم می‌کند.', noteEn: 'Overlapping stress zones reduce pile group efficiency.' },
      { answer: 'verify', distractors: ['conceal', 'ignore', 'negate'], noteFa: 'آزمایش‌های بارگذاری استاتیکی برای راستی‌آزمایی ظرفیت طراحی انجام می‌شوند.', noteEn: 'Load tests verify design pile capacity.' },
      { answer: 'integrity', distractors: ['plasticity', 'turbidity', 'alkalinity'], noteFa: 'کنترل یکپارچگی و سلامت شمع اجراشده (pile integrity).', noteEn: 'Testing confirms structural integrity of installed piles.' },
    ],
  },
  {
    slug: 'concrete-shrinkage-creep',
    titleEn: 'Time-Dependent Volume Changes in Concrete',
    titleFa: 'تغییرات حجمی وابسته به زمان در بتن (جمع‌شدگی و خزش)',
    lessonId: 'eng_esp_structural',
    body:
      'Hardened concrete is not a purely elastic material; its volume and deformation continue to evolve long after initial setting. Drying ...(1)... occurs as moisture evaporates from capillary pores in the cement paste, causing unrestrained members to contract. When this contraction is restrained by stiff columns or foundations, internal tensile stresses build up and can cause ...(2)... even before gravity live loads are applied. Simultaneously, under sustained compressive load, concrete undergoes gradual time-dependent strain known as ...(3)..., which can double or triple the immediate elastic deflection of slender slabs. Increasing aggregate content and maintaining low water-cement ratios effectively ...(4)... both shrinkage and creep because hard rock aggregates physically restrain paste deformation. Properly spaced contraction ...(5)... in slabs on grade direct inevitable shrinkage cracks into neat, pre-planned lines.',
    blanks: [
      { answer: 'shrinkage', distractors: ['buckling', 'scouring', 'bleeding'], noteFa: 'جمع‌شدگی ناشی از خشک‌شدن (drying shrinkage).', noteEn: 'Moisture loss from capillary pores causes drying shrinkage.' },
      { answer: 'cracking', distractors: ['compaction', 'liquefaction', 'flotation'], noteFa: 'مهار جمع‌شدگی تنش کششی و ترک‌خوردگی ایجاد می‌کند.', noteEn: 'Restrained shrinkage induces tensile cracking.' },
      { answer: 'creep', distractors: ['fatigue', 'drift', 'scour'], noteFa: 'کرنش تدریجی زیر بار پایدار «خزش» (creep) نام دارد.', noteEn: 'Sustained load causes time-dependent creep strain.' },
      { answer: 'curb', distractors: ['double', 'provoke', 'worsen'], noteFa: 'سنگدانه بیشتر و نسبت آب به سیمان کمتر خزش و جمع‌شدگی را مهار/کم (curb) می‌کند.', noteEn: 'Aggregate skeleton curbs paste shrinkage and creep.' },
      { answer: 'joints', distractors: ['weirs', 'piles', 'studs'], noteFa: 'درزهای انقباضی (contraction joints) در کف‌سازی‌های بتنی.', noteEn: 'Contraction joints control shrinkage crack locations.' },
    ],
  },
];

/**
 * 80 Technical Cloze questions (16 civil engineering passages × 5 blanks each).
 */
export function buildSyntheticEnglishCloze(startSeq: number): {
  questions: SyntheticArshadQuestion[];
  nextSeq: number;
} {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = startSeq;
  const nextId = () => `syn-english-${String(seq++).padStart(3, '0')}`;

  CLOZE_PASSAGES.forEach((p, pIdx) => {
    const passageId = `syn-cloze-${String(pIdx + 1).padStart(2, '0')}-${p.slug}`;
    p.blanks.forEach((blank, bIdx) => {
      const id = nextId();
      const blankNum = bIdx + 1;
      const opts = buildShuffledOptions(
        id,
        [blank.answer, blank.answer],
        [
          [blank.distractors[0], blank.distractors[0]],
          [blank.distractors[1], blank.distractors[1]],
          [blank.distractors[2], blank.distractors[2]],
        ]
      );
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'english',
        patternId: 'eng_technical_cloze',
        patternFa: 'کلوزتست تخصصی مهندسی عمران (متن ۵ جای خالی)',
        patternEn: 'Civil Engineering Technical Cloze Passage',
        difficulty: 2,
        lessonId: p.lessonId,
        english: true,
        englishPartLabel: `Part C: Cloze Test · Blank (${blankNum})`,
        passageId,
        passageTitleEn: `Cloze Passage: ${p.titleEn}`,
        passageTitleFa: `متن کلوز تخصصی: ${p.titleFa}`,
        passageBodyEn: [p.body],
        promptFa: `Choose the best word or phrase to fill blank (${blankNum}) in the passage "${p.titleEn}".`,
        promptEn: `Choose the best word or phrase to fill blank (${blankNum}) in the passage "${p.titleEn}".`,
        ...opts,
        solutionFa: `برای جای خالی (${blankNum}) گزینه **${blank.answer}** صحیح است: ${blank.noteFa}`,
        solutionEn: `Blank (${blankNum}) requires **${blank.answer}**: ${blank.noteEn}`,
        examTipFa: 'در کلوزتست تخصصی، جمله قبل و بعد از جای خالی را همزمان بخوانید تا هم‌نشینی اصطلاحات (collocation) و نقش دستوری دقیقاً مشخص شود.',
        examTipEn: 'Read both surrounding sentences to match technical collocations and grammar.',
      }));
    });
  });

  return { questions: qs, nextSeq: seq };
}
