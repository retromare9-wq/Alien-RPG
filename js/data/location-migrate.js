// Umstellung der Orte vom alten Format (erste Raumliste) auf das neue Schema.

const TOP_MAP = {
  'Forschung & Entwicklung': ['F&E', ''],
  'Technik & Systeme': ['T&S', ''],
  Klimatologie: ['F&E', 'Klimatologie'],
  Geologie: ['F&E', 'Geologie'],
  'Zivile Räume': ['Zivil', ''],
};

// "Technik & Systeme – Luftversorgung (Level -1)" → { area, subarea, level }
export function splitDepartment(dept) {
  const m = String(dept || '').match(/^(.*?)(?:\s*\(Level ([^)]+)\))?$/);
  const [top, sub = ''] = m[1].split(' – ');
  const [area, mappedSub] = TOP_MAP[top] || [top, ''];
  return { area, subarea: sub || mappedSub, level: m[2] ?? '0' };
}

// Alter Eintrag gehört zu Level 0 (wird durch die neue Raumliste ersetzt)?
export const isOldLevel0 = (old) => splitDepartment(old.department).level === '0';

export function convertOld(old) {
  const { area, subarea, level } = splitDepartment(old.department);
  return {
    id: old.id,
    area, subarea,
    name: old.name || '',
    roomId: old.mapCode || '',
    level,
    cluttered: true, // in der alten Liste war „Open“ nur ein fehlender Eintrag; neuer Standard ist Cluttered
    terminal: !!old.terminal,
    shafts: 0,
    doors: 0,
    core: false,
    aesthetics: '',
    smell: old.smell || '',
    look: old.look || '',
    sound: old.sound || '',
    investigate: old.finds || '',
    interaction: old.interaction || '',
    items: '',
    notes: old.notes || '',
  };
}
