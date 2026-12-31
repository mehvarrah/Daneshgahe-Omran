import type { SyntheticArshadQuestion, SyntheticDiagramKind, SyntheticDiagramSpec } from './types';

interface DiagramRule {
  readonly kind: SyntheticDiagramKind;
  readonly captionFa: string;
  readonly captionEn: string;
  readonly variant?: string;
}

/**
 * Maps 84 geometric & visual engineering archetypes (= 840 synthetic questions across
 * Solids, Geotech, Fluids, Design, and Math) to crisp CAD-style parametric SVG templates.
 */
const PATTERN_DIAGRAM_MAP: Readonly<Record<string, DiagramRule>> = {
  // ===== SOLIDS & STRUCTURAL ANALYSIS (220 illustrated Qs) =====
  sol_beam_mmax: {
    kind: 'beam_simple',
    captionFa: 'شماتیک تیر دوسرمفصل با بارگذاری ترکیبی',
    captionEn: 'Simply supported beam with combined loading',
    variant: 'combined',
  },
  sol_influence_line_moment: {
    kind: 'beam_simple',
    captionFa: 'خط تأثیر لنگر خمشی (اصل مولر–برسلائو)',
    captionEn: 'Moment influence line (Müller–Breslau principle)',
    variant: 'influence',
  },
  sol_beam_deflection_scale: {
    kind: 'beam_simple',
    captionFa: 'منحنی خیز الاستیک تیر تحت بارگذاری',
    captionEn: 'Elastic deflection curve of beam',
    variant: 'deflection',
  },
  sol_propped_cantilever: {
    kind: 'beam_propped_fixed',
    captionFa: 'تیر یک‌سر گیردار – یک‌سر غلتکی (نامعین درجه ۱)',
    captionEn: 'Propped cantilever beam (1st-degree indeterminate)',
    variant: 'propped',
  },
  sol_fem_slope_deflection: {
    kind: 'beam_propped_fixed',
    captionFa: 'تیر دوسر گیردار و لنگرهای گیرداری انتهایی (FEM)',
    captionEn: 'Fixed-end beam & fixed-end moments (FEM)',
    variant: 'fixed',
  },
  sol_plastic_collapse: {
    kind: 'beam_propped_fixed',
    captionFa: 'مکانیزم مفاصل پلاستیک و بار فروریزش تیر',
    captionEn: 'Plastic hinge collapse mechanism',
    variant: 'plastic',
  },
  sol_hardy_cross_df: {
    kind: 'beam_propped_fixed',
    captionFa: 'گره مشترک تیر پیوسته (ضریب پخش هاردی کراس)',
    captionEn: 'Continuous beam joint (Hardy Cross distribution)',
    variant: 'continuous',
  },
  sol_axial_delta: {
    kind: 'axial_rod',
    captionFa: 'میلهٔ تحت بارگذاری محوری و تغییرطول ΔL',
    captionEn: 'Axially loaded bar and elongation ΔL',
    variant: 'axial',
  },
  sol_thermal_stress: {
    kind: 'axial_rod',
    captionFa: 'میلهٔ مهارشده بین دو تکیه‌گاه صلب تحت تغییر دما ΔT',
    captionEn: 'Restrained bar under temperature change ΔT',
    variant: 'thermal',
  },
  sol_castigliano_delta: {
    kind: 'beam_propped_fixed',
    captionFa: 'تیر طره‌ای تحت بار متمرکز انتهایی P (قضیه کاستیلیانو)',
    captionEn: 'Cantilever beam under tip point load P (Castigliano)',
    variant: 'cantilever',
  },
  sol_flexural_stress: {
    kind: 'section_rect',
    captionFa: 'مقطع مستطیلی و توزیع خطی تنش خمشی σ = My/I',
    captionEn: 'Rectangular cross-section & flexural stress distribution',
    variant: 'flexure',
  },
  sol_transverse_shear: {
    kind: 'section_rect',
    captionFa: 'توزیع سهموی تنش برشی عرضی τ_max = 1.5 V/A',
    captionEn: 'Parabolic transverse shear stress profile',
    variant: 'shear',
  },
  sol_kern_eccentricity: {
    kind: 'section_rect',
    captionFa: 'هستهٔ مرکزی (لوزی کرن) مقطع مستطیلی b × h',
    captionEn: 'Central kern diamond of rectangular section',
    variant: 'kern',
  },
  sol_torsion_scaling: {
    kind: 'torsion_tube',
    captionFa: 'محور استوانه‌ای تحت گشتاور پیچشی T',
    captionEn: 'Circular shaft under torsional moment T',
    variant: 'shaft',
  },
  sol_bredt_torsion: {
    kind: 'torsion_tube',
    captionFa: 'مقطع بستهٔ جدارنازک و شار برشی ثابت قوس (برت)',
    captionEn: 'Closed thin-walled box section (Bredt shear flow)',
    variant: 'box',
  },
  sol_pressure_vessel: {
    kind: 'torsion_tube',
    captionFa: 'مخزن جدارنازک استوانه‌ای تحت فشار داخلی p',
    captionEn: 'Thin-walled cylindrical pressure vessel',
    variant: 'vessel',
  },
  sol_mohr_principal: {
    kind: 'mohr_element',
    captionFa: 'المان تنش صفحه‌ای (σx, σy, τxy) و دایرهٔ مور',
    captionEn: 'Plane stress element & Mohr’s circle',
  },
  sol_euler_buckling: {
    kind: 'euler_column',
    captionFa: 'ستون لاغر تحت بار محوری و کمانش اویلر (KL)',
    captionEn: 'Slender column under axial Euler buckling (KL)',
    variant: 'euler',
  },
  sol_truss_section: {
    kind: 'truss_panel',
    captionFa: 'خرپای صفحه‌ای و خط مقطع روش ریتر',
    captionEn: 'Planar truss & method-of-sections cut line',
    variant: 'section',
  },
  sol_virtual_work_truss: {
    kind: 'truss_panel',
    captionFa: 'خرپای بارگذاری‌شده با بار مجازی واحد (کار مجازی)',
    captionEn: 'Truss under real & unit virtual load',
    variant: 'virtual',
  },
  sol_frame_indeterminacy: {
    kind: 'frame_portal',
    captionFa: 'قاب صفحه‌ای با تکیه‌گاه‌ها و مفاصل داخلی',
    captionEn: 'Planar frame with supports & internal hinges',
    variant: 'indet',
  },
  sol_three_hinged_arch: {
    kind: 'three_hinged_arch',
    captionFa: 'قوس سه‌مفصلی سهموی با دهانه L و خیز h',
    captionEn: 'Three-hinged parabolic arch (span L, rise h)',
  },

  // ===== GEOTECHNICAL ENGINEERING (180 illustrated Qs) =====
  geo_phase_relations: {
    kind: 'soil_phase_box',
    captionFa: 'دیاگرام سه‌فازی خاک (جامد، آب و هوا)',
    captionEn: 'Three-phase soil diagram (Solids, Water, Air)',
    variant: 'phase',
  },
  geo_relative_density: {
    kind: 'soil_phase_box',
    captionFa: 'مقایسه نسبت تخلخل emax، emin و e در خاک دانه‌ای',
    captionEn: 'Granular void ratio bounds (emax, e, emin)',
    variant: 'dr',
  },
  geo_effective_stress: {
    kind: 'soil_profile',
    captionFa: 'پروفیل لایه‌ای خاک و سطح آب زیرزمینی (σ′ = σ − u)',
    captionEn: 'Layered soil profile & water table (σ′ = σ − u)',
    variant: 'static',
  },
  geo_seepage_effective_stress: {
    kind: 'soil_profile',
    captionFa: 'تأثیر جریان نشت قائم (رو به بالا / پایین) بر تنش مؤثر',
    captionEn: 'Vertical seepage effect on effective stress',
    variant: 'seepage',
  },
  geo_stratified_permeability: {
    kind: 'soil_profile',
    captionFa: 'خاک لایه‌بندی‌شده با جریان افقی (kh) و قائم (kv)',
    captionEn: 'Stratified soil layers (kh parallel, kv normal)',
    variant: 'perm',
  },
  geo_consolidation_settlement: {
    kind: 'soil_profile',
    captionFa: 'لایه رس تحکیم‌پذیر با افزایش تنش Δσ و نشست Sc',
    captionEn: 'Compressible clay stratum under surcharge Δσ',
    variant: 'consol',
  },
  geo_consolidation_time_rate: {
    kind: 'soil_profile',
    captionFa: 'مسیر زهکشی یک‌طرفه در برابر دوطرفه (Hdr)',
    captionEn: 'Single vs double drainage path (Hdr)',
    variant: 'drainage',
  },
  geo_flownet_piping: {
    kind: 'flownet_dam',
    captionFa: 'شبکه جریان زیر سد بتنی (خطوط جریان Nf و هم‌پتانسیل Nd)',
    captionEn: 'Flow net beneath concrete dam (Nf, Nd, ΔH)',
  },
  geo_mohr_coulomb_failure: {
    kind: 'mohr_coulomb_env',
    captionFa: 'پوش گسیختگی موهر–کولمب (τ = c′ + σ′ tan φ′) و دایره تنش',
    captionEn: 'Mohr–Coulomb failure envelope & stress circle',
  },
  geo_rankine_tension_crack: {
    kind: 'retaining_wall',
    captionFa: 'دیوار حائل با خاکریز چسبنده و عمق ترک کششی zc',
    captionEn: 'Retaining wall with cohesive backfill & tension crack zc',
    variant: 'crack',
  },
  geo_lateral_surcharge_force: {
    kind: 'retaining_wall',
    captionFa: 'فشار جانبی رانکین دیوار حائل با سربار یکنواخت q',
    captionEn: 'Rankine lateral earth pressure with surcharge q',
    variant: 'surcharge',
  },
  geo_retaining_stability: {
    kind: 'retaining_wall',
    captionFa: 'کنترل پایداری لغزشی و واژگونی دیوار حائل وزنی',
    captionEn: 'Sliding & overturning stability of gravity wall',
    variant: 'stability',
  },
  geo_infinite_slope: {
    kind: 'slope_infinite',
    captionFa: 'شیروانی بی‌نهایت با زاویه β و سطح لغزش موازی شیب',
    captionEn: 'Infinite slope stability (angle β, seepage parallel)',
  },
  geo_terzaghi_bearing: {
    kind: 'footing_bearing',
    captionFa: 'پی سطحی با عرض B، عمق Df و گوه گسیختگی ترزاقی',
    captionEn: 'Shallow footing (width B, depth Df) Terzaghi zones',
    variant: 'terzaghi',
  },
  geo_bearing_water_table: {
    kind: 'footing_bearing',
    captionFa: 'اثر بالا آمدن سطح آب زیرزمینی بر ظرفیت باربری پی',
    captionEn: 'Water table effect on footing bearing capacity',
    variant: 'water',
  },
  geo_eccentric_footing: {
    kind: 'footing_bearing',
    captionFa: 'پی تحت بار خروج از مرکز e و عرض مؤثر مایرهوف B′',
    captionEn: 'Eccentrically loaded footing & Meyerhof effective width B′',
    variant: 'eccentric',
  },
  geo_stress_2to1: {
    kind: 'footing_bearing',
    captionFa: 'پخش تنش قائم در عمق z به روش تقریبی ۲ به ۱',
    captionEn: '2:1 vertical stress distribution beneath footing',
    variant: 'spread21',
  },
  geo_pile_clay_alpha: {
    kind: 'pile_foundation',
    captionFa: 'تک‌شمع در رس: مقاومت نوک Qp و اصطکاک جداره Qs',
    captionEn: 'Single pile in clay (tip Qp + shaft friction Qs)',
    variant: 'single',
  },
  geo_pile_group_efficiency: {
    kind: 'pile_foundation',
    captionFa: 'گروه شمع با آرایش m × n و فاصله مرکزبه‌مرکز s',
    captionEn: 'm × n pile group layout with spacing s',
    variant: 'group',
  },

  // ===== FLUID MECHANICS & HYDRAULICS (200 illustrated Qs) =====
  flu_manometer: {
    kind: 'manometer_u',
    captionFa: 'مانومتر Uشکل تفاضلی با دو سیال غیرقابل‌اختلاط',
    captionEn: 'Differential U-tube manometer',
  },
  flu_hydrostatic_plane: {
    kind: 'hydrostatic_gate',
    captionFa: 'دریچه مستغرق و موقعیت مرکز فشار yp نسبت به مرکز سطح yc',
    captionEn: 'Submerged plane gate: centroid yc & center of pressure yp',
    variant: 'plane',
  },
  flu_curved_gate: {
    kind: 'hydrostatic_gate',
    captionFa: 'دریچه استوانه‌ای ربع‌دایره و مؤلفه‌های نیروی هیدرواستاتیک FH, FV',
    captionEn: 'Quarter-cylinder curved gate (FH & FV)',
    variant: 'curved',
  },
  flu_buoyancy_metacenter: {
    kind: 'hydrostatic_gate',
    captionFa: 'جسم شناور و نقاط G، B و متاسنتر M (GM = BM − BG)',
    captionEn: 'Floating body stability: G, B, and metacenter M',
    variant: 'buoyancy',
  },
  flu_rigid_body_acceleration: {
    kind: 'hydrostatic_gate',
    captionFa: 'مخزن شتاب‌دار افقی و شیب سطح آزاد tan θ = ax / g',
    captionEn: 'Horizontally accelerating tank (tan θ = ax / g)',
    variant: 'accel',
  },
  flu_bernoulli_venturi: {
    kind: 'venturi_pipe',
    captionFa: 'لوله ونتوری و کاهش فشار در گلوگاه (معادله برنولی)',
    captionEn: 'Venturi throat contraction & Bernoulli pressure drop',
    variant: 'venturi',
  },
  flu_darcy_weisbach: {
    kind: 'venturi_pipe',
    captionFa: 'جریان تحت فشار در لوله و خط شیب هیدرولیکی HGL',
    captionEn: 'Pressurized pipe friction head loss (Darcy–Weisbach)',
    variant: 'pipe',
  },
  flu_parallel_pipes: {
    kind: 'venturi_pipe',
    captionFa: 'دو شاخه لوله موازی با افت هد برابر (hf1 = hf2)',
    captionEn: 'Parallel pipe branches with equal head loss',
    variant: 'parallel',
  },
  flu_laminar_poiseuille: {
    kind: 'venturi_pipe',
    captionFa: 'پروفیل سهموی سرعت در جریان آرام هاگن–پوآزوی',
    captionEn: 'Parabolic laminar Poiseuille velocity profile',
    variant: 'laminar',
  },
  flu_water_hammer: {
    kind: 'venturi_pipe',
    captionFa: 'موج فشار ضربه قوچ هنگام بستن ناگهانی شیر در انتهای لوله',
    captionEn: 'Water hammer pressure wave from rapid valve closure',
    variant: 'hammer',
  },
  flu_momentum_jet: {
    kind: 'jet_vane',
    captionFa: 'برخورد جت آب به پره منحنی ثابت (قانون اندازه حرکت)',
    captionEn: 'Water jet impinging on fixed curved vane',
    variant: 'jet',
  },
  flu_viscosity_shear: {
    kind: 'jet_vane',
    captionFa: 'پروفیل خطی سرعت بین دو صفحه موازی (لزجت نیوتن)',
    captionEn: 'Couette shear flow between parallel plates',
    variant: 'couette',
  },
  flu_boundary_layer: {
    kind: 'jet_vane',
    captionFa: 'رشد ضخامت لایه مرزی δ(x) روی صفحه تخت',
    captionEn: 'Laminar boundary layer growth δ(x) on flat plate',
    variant: 'blayer',
  },
  flu_hydraulic_jump: {
    kind: 'hydraulic_jump',
    captionFa: 'پرش هیدرولیکی از عمق فوق‌بحرانی y1 به زیربحرانی y2',
    captionEn: 'Hydraulic jump (y1 → y2 & energy loss ΔE)',
    variant: 'jump',
  },
  flu_channel_hump_choking: {
    kind: 'hydraulic_jump',
    captionFa: 'عبور جریان از پله کف کانال (Δz) و شرط آستانه خفگی',
    captionEn: 'Channel bed hump (Δz) & choking threshold',
    variant: 'hump',
  },
  flu_gvf_profiles: {
    kind: 'hydraulic_jump',
    captionFa: 'مقایسه خطوط عمق نرمال yn و عمق بحرانی yc (پروفیل‌های GVF)',
    captionEn: 'GVF water surface zones relative to yn and yc',
    variant: 'gvf',
  },
  flu_weirs: {
    kind: 'hydraulic_jump',
    captionFa: 'سرریز لبه‌تیز با بار آبی H روی تاج سرریز',
    captionEn: 'Sharp-crested weir with upstream head H',
    variant: 'weir',
  },
  flu_best_hydraulic_section: {
    kind: 'open_channel',
    captionFa: 'مقطع بهینه هیدرولیکی کانال باز (حداقل محیط خیس‌شده P)',
    captionEn: 'Best hydraulic open-channel cross-section',
    variant: 'best',
  },
  flu_manning_uniform: {
    kind: 'open_channel',
    captionFa: 'مقطع عرضی جریان یکنواخت در کانال روباز (مانینگ)',
    captionEn: 'Open-channel uniform flow cross-section (Manning)',
    variant: 'manning',
  },
  flu_specific_energy_critical: {
    kind: 'open_channel',
    captionFa: 'منحنی انرژی مخصوص E–y و نقطه حداقل انرژی بحرانی yc',
    captionEn: 'Specific energy E–y curve & critical depth yc',
    variant: 'energy',
  },

  // ===== DESIGN: RC, STEEL, SEISMIC & HIGHWAY (220 illustrated Qs) =====
  des_rc_singly_flexure: {
    kind: 'rc_section',
    captionFa: 'مقطع تیر بتنی تک‌آرماتور و بلوک تنش مستطیلی ویتنی',
    captionEn: 'Singly reinforced concrete section & Whitney stress block',
    variant: 'singly',
  },
  des_rc_doubly_compression_steel: {
    kind: 'rc_section',
    captionFa: 'مقطع تیر دوآرماتور و نمودار کرنش خطی (ε′s در تراز d′)',
    captionEn: 'Doubly reinforced section & linear strain profile',
    variant: 'doubly',
  },
  des_rc_tbeam_width: {
    kind: 'rc_section',
    captionFa: 'مقطع تیر Tشکل و عرض مؤثر بال be',
    captionEn: 'T-beam cross-section & effective flange width be',
    variant: 'tbeam',
  },
  des_rc_shear_stirrups: {
    kind: 'rc_section',
    captionFa: 'برش در تیر بتنی و چیدمان خاموت‌ها با گام s',
    captionEn: 'RC beam shear stirrups with spacing s',
    variant: 'stirrup',
  },
  des_rc_threshold_torsion: {
    kind: 'rc_section',
    captionFa: 'مقطع بتنی تحت پیچش (مساحت محصور Acp و محیط Pcp)',
    captionEn: 'RC section under torsion (Acp, Pcp)',
    variant: 'torsion',
  },
  des_rc_short_column: {
    kind: 'rc_section',
    captionFa: 'مقطع ستون کوتاه بتنی با آرماتور طولی Ast و خاموت تنگ',
    captionEn: 'Short tied RC column cross-section',
    variant: 'column',
  },
  des_rc_column_slenderness: {
    kind: 'euler_column',
    captionFa: 'لاغری ستون بتنی در قاب مهاردار (k lu / r)',
    captionEn: 'RC column slenderness in braced frame (k lu / r)',
    variant: 'rc_col',
  },
  des_rc_footing_punching: {
    kind: 'footing_bearing',
    captionFa: 'محیط بحرانی برش پانچ (b0) در فاصله d/2 از بر ستون',
    captionEn: 'Punching shear critical perimeter b0 at d/2 from column face',
    variant: 'punching',
  },
  des_steel_column_fcr: {
    kind: 'euler_column',
    captionFa: 'ستون فولادی فشرده و منحنی کمانش مبحث دهم (KL/r)',
    captionEn: 'Steel column buckling curve (KL/r vs Fcr)',
    variant: 'steel_col',
  },
  des_steel_staggered_net_area: {
    kind: 'steel_connection',
    captionFa: 'ورق کششی فولادی با سوراخ‌های زیگزاگی (مسیر شکست s²/4g)',
    captionEn: 'Staggered bolt holes tension failure path (s²/4g)',
    variant: 'stagger',
  },
  des_steel_block_shear: {
    kind: 'steel_connection',
    captionFa: 'ناحیه گسیختگی برش بلوکی (صفحه برشی Agv و کششی Ant)',
    captionEn: 'Block shear rupture planes (Agv & Ant)',
    variant: 'block',
  },
  des_steel_bolt_shear: {
    kind: 'steel_connection',
    captionFa: 'اتصال پیچی برشی در ورق فولادی (تک‌برش / دوبرش)',
    captionEn: 'Bolted lap/butt shear connection',
    variant: 'bolts',
  },
  des_steel_eccentric_bolts: {
    kind: 'steel_connection',
    captionFa: 'گروه پیچ تحت بار برون‌مرکز در صفحه (مرکز ثقل و بازوی e)',
    captionEn: 'Eccentrically loaded bolt group in plane',
    variant: 'eccentric',
  },
  des_steel_fillet_weld: {
    kind: 'steel_connection',
    captionFa: 'اتصال جوش گوشه با بعد ساق w و ضخامت گلوگاه 0.707w',
    captionEn: 'Fillet weld leg size w & effective throat 0.707w',
    variant: 'weld',
  },
  des_steel_web_shear: {
    kind: 'steel_connection',
    captionFa: 'مقطع Iشکل تیرآهن نوردشده و مساحت جان Aw = d·tw',
    captionEn: 'Rolled I-section web shear area Aw = d·tw',
    variant: 'isection',
  },
  des_seismic_2800_base_shear: {
    kind: 'frame_portal',
    captionFa: 'ساختمان تحت نیروی برش پایه لرزه‌ای استاندارد ۲۸۰۰ (V = CW)',
    captionEn: 'Building under Standard 2800 seismic base shear',
    variant: 'seismic',
  },
  des_hw_horizontal_curve: {
    kind: 'highway_curve',
    captionFa: 'قوس افقی راه با شعاع R و بربلندی عرضی e',
    captionEn: 'Horizontal highway curve (radius R, superelevation e)',
    variant: 'horiz',
  },
  des_hw_spiral_length: {
    kind: 'highway_curve',
    captionFa: 'قوس اتصال کلوتوئید بین مسیر مستقیم و قوس دایره‌ای R',
    captionEn: 'Clothoid transition spiral into circular curve R',
    variant: 'spiral',
  },
  des_hw_crest_vertical_curve: {
    kind: 'highway_curve',
    captionFa: 'قوس قائم محدب سهموی (g1 به g2) و خط دید توقف S',
    captionEn: 'Crest parabolic vertical curve & sight distance S',
    variant: 'crest',
  },
  des_hw_vertical_turning_point: {
    kind: 'highway_curve',
    captionFa: 'پروفیل طولی قوس قائم و مختصات نقطه اوج / قعر (x_m)',
    captionEn: 'Vertical curve high/low turning point geometry',
    variant: 'turning',
  },
  des_hw_ssd: {
    kind: 'highway_curve',
    captionFa: 'مسافت دید توقف (SSD): مسافت واکنش + مسافت ترمز در شیب G',
    captionEn: 'Stopping sight distance (perception + braking)',
    variant: 'ssd',
  },
  des_hw_earthwork_prismoidal: {
    kind: 'highway_curve',
    captionFa: 'قطعه خاک‌برداری بین مقاطع A1، Am و A2 به طول L',
    captionEn: 'Prismoidal earthwork volume (A1, Am, A2 over L)',
    variant: 'prismoid',
  },
  des_hw_aashto_sn: {
    kind: 'highway_curve',
    captionFa: 'لایه‌های روسازی انعطاف‌پذیر آشتو (رویه، اساس و زیراساس)',
    captionEn: 'AASHTO flexible pavement layers (D1, D2, D3)',
    variant: 'pavement',
  },

  // ===== ENGINEERING MATHEMATICS (50 illustrated Qs) =====
  math_polar_double_int: {
    kind: 'math_geometry',
    captionFa: 'ناحیه انتگرال‌گیری قطبی در صفحه xy (dA = r dr dθ)',
    captionEn: 'Polar integration region in xy-plane (dA = r dr dθ)',
    variant: 'polar',
  },
  math_greens_theorem: {
    kind: 'math_geometry',
    captionFa: 'منحنی بسته پادساعتگرد C و ناحیه محصور D (قضیه گرین)',
    captionEn: 'Counterclockwise closed curve C & region D (Green’s theorem)',
    variant: 'green',
  },
  math_divergence_flux: {
    kind: 'math_geometry',
    captionFa: 'شار برداری خروجی از سطح بسته S (قضیه دیورژانس گاوس)',
    captionEn: 'Outward vector flux across closed surface S (Gauss)',
    variant: 'flux',
  },
  math_fourier_dirichlet: {
    kind: 'math_geometry',
    captionFa: 'نقطه ناپیوستگی پرشی و همگرایی سری فوریه به میانگین چپ و راست',
    captionEn: 'Jump discontinuity & Dirichlet midpoint convergence',
    variant: 'fourier',
  },
  math_directional_deriv: {
    kind: 'math_geometry',
    captionFa: 'بردار گرادیان ∇f و تصویر آن در راستای بردار یکه u',
    captionEn: 'Gradient vector ∇f projected onto unit direction u',
    variant: 'grad',
  },
};

/**
 * Extracts up to 4 clean mathematical assignments (e.g. `L = 6 m`, `P = 40 kN`, `σx = 80 MPa`)
 * directly from a synthetic question's prompt so the CAD diagram displays live exact values.
 */
function extractLiveCallouts(promptEn: string, promptFa: string): string[] {
  const source = promptEn || promptFa;
  const callouts: string[] = [];
  const seen = new Set<string>();

  const mathMatches = source.matchAll(/\$([^$]{2,42})\$/g);
  for (const m of mathMatches) {
    const raw = m[1]
      .replace(/\\,/g, ' ')
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\mathrm\{([^}]+)\}/g, '$1')
      .replace(/\\times/g, '×')
      .replace(/\\sigma/g, 'σ')
      .replace(/\\tau/g, 'τ')
      .replace(/\\phi/g, 'φ')
      .replace(/\\varphi/g, 'φ')
      .replace(/\\gamma/g, 'γ')
      .replace(/\\Delta/g, 'Δ')
      .replace(/\\theta/g, 'θ')
      .replace(/\\beta/g, 'β')
      .replace(/\\alpha/g, 'α')
      .replace(/\\nu/g, 'ν')
      .replace(/\\mu/g, 'μ')
      .replace(/\\rho/g, 'ρ')
      .replace(/\\epsilon/g, 'ε')
      .replace(/\\pi/g, 'π')
      .replace(/\^\s*\\circ/g, '°')
      .replace(/\\circ/g, '°')
      .replace(/\\%/g, '%')
      .replace(/\\Phi/g, 'Φ')
      .replace(/\\le/g, '≤')
      .replace(/\\ge/g, '≥')
      .replace(/[{}]/g, '')
      .replace(/_/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!raw || raw.length > 26 || raw.includes('\\') || raw.includes('?')) continue;
    // Prefer concrete given assignments/dimensions like "L = 6 m" or "300 × 500 mm"
    if (!/[=×%]/.test(raw) || !/\d/.test(raw)) continue;

    if (!seen.has(raw)) {
      seen.add(raw);
      callouts.push(raw);
      if (callouts.length >= 4) break;
    }
  }

  return callouts;
}

/**
 * Resolves a typed parametric CAD diagram spec for any visual synthetic question.
 * Returns undefined for purely algebraic/conceptual questions that do not need a figure.
 */
export function resolveSyntheticDiagramSpec(
  q: Pick<SyntheticArshadQuestion, 'patternId' | 'promptFa' | 'promptEn' | 'subjectId'>
): SyntheticDiagramSpec | undefined {
  if (q.subjectId === 'english') return undefined;
  const rule = PATTERN_DIAGRAM_MAP[q.patternId];
  if (!rule) return undefined;

  return {
    kind: rule.kind,
    captionFa: rule.captionFa,
    captionEn: rule.captionEn,
    variant: rule.variant,
    callouts: extractLiveCallouts(q.promptEn, q.promptFa),
  };
}
