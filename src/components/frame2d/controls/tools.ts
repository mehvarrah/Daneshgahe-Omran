export const drawTools = [
  { id: 'add_frame', icon: 'member', fa: 'عضو قاب (خمشی)', en: 'Frame Element' },
  { id: 'add_truss', icon: 'member', fa: 'عضو خرپا (محوری)', en: 'Truss Element' },
  { id: 'add_node', icon: 'node', fa: 'افزودن گره', en: 'Add Node' },
  { id: 'hinge_release', icon: 'hinge', fa: 'مفصل داخلی (M=0)', en: 'Internal Hinge' },
] as const;

export const supportTools = [
  { id: 'sup_pin', icon: 'pin', fa: 'مفصلی (Pin)', en: 'Pin' },
  { id: 'sup_roller_y', icon: 'roller', fa: 'غلتک افقی', en: 'Roller Y' },
  { id: 'sup_roller_x', icon: 'roller', fa: 'غلتک قائم', en: 'Roller X' },
  { id: 'sup_fixed', icon: 'fixed', fa: 'گیردار (Fixed)', en: 'Fixed' },
  { id: 'sup_spring', icon: 'fixed', fa: 'فنر (Spring)', en: 'Spring' },
  { id: 'sup_free', icon: 'node', fa: 'حذف تکیه‌گاه', en: 'Free' },
] as const;

export const loadQuickModes = [
  { id: 'load_p', fa: 'متمرکز P', en: 'Point P' },
  { id: 'load_w', fa: 'گسترده w', en: 'Dist w' },
  { id: 'load_m0', fa: 'ممان M₀', en: 'Moment M₀' },
  { id: 'load_fy', fa: 'گره Fy', en: 'Node Fy' },
  { id: 'load_fx', fa: 'گره Fx', en: 'Node Fx' },
  { id: 'load_mz', fa: 'گره Mz', en: 'Node Mz' },
] as const;
