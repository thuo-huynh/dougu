const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const int = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

export function loremWords(n: number, startClassic = true): string {
  const w = Array.from({ length: n }, (_, i) => (startClassic && i < 5 ? WORDS[i] : pick(WORDS)));
  return w.join(' ');
}
export function loremSentence(): string {
  const s = loremWords(int(6, 14), false);
  return s[0].toUpperCase() + s.slice(1) + '.';
}
export function loremParagraphs(n: number, startClassic = true): string {
  return Array.from({ length: n }, (_, i) => {
    const p = Array.from({ length: int(3, 6) }, loremSentence).join(' ');
    return i === 0 && startClassic ? 'Lorem ipsum dolor sit amet, ' + p[0].toLowerCase() + p.slice(1) : p;
  }).join('\n\n');
}

const LOCALES = {
  en: {
    first: ['James', 'Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Lucas', 'Mia', 'Ethan', 'Sophia', 'Mason', 'Isla', 'Leo', 'Grace', 'Henry', 'Chloe'],
    last: ['Smith', 'Johnson', 'Brown', 'Taylor', 'Miller', 'Wilson', 'Moore', 'Clark', 'Walker', 'Hall', 'Young', 'King'],
    streets: ['Maple Ave', 'Oak St', 'Pine Rd', 'Cedar Ln', 'Elm St', 'Lakeview Dr', 'Hillcrest Rd', 'Sunset Blvd'],
    cities: ['Springfield', 'Riverton', 'Fairview', 'Greenville', 'Madison', 'Franklin', 'Clinton', 'Georgetown'],
    phone: () => `+1 ${int(201, 989)}-${int(200, 999)}-${String(int(0, 9999)).padStart(4, '0')}`,
    address: (s: string, c: string) => `${int(1, 9999)} ${s}, ${c}`,
    nameOrder: (f: string, l: string) => `${f} ${l}`,
  },
  vi: {
    first: ['An', 'Bình', 'Chi', 'Dũng', 'Giang', 'Hà', 'Hải', 'Hương', 'Khoa', 'Lan', 'Linh', 'Minh', 'Nam', 'Ngọc', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Tuấn', 'Vy'],
    middle: ['Văn', 'Thị', 'Minh', 'Ngọc', 'Hoàng', 'Thanh', 'Gia', 'Quốc', 'Bảo', 'Thu'],
    last: ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô'],
    streets: ['Lê Lợi', 'Nguyễn Huệ', 'Trần Hưng Đạo', 'Hai Bà Trưng', 'Lý Thường Kiệt', 'Điện Biên Phủ', 'Pasteur', 'Võ Văn Tần'],
    cities: ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Nha Trang', 'Huế', 'Đà Lạt'],
    phone: () => `0${pick(['90', '91', '93', '94', '96', '97', '98', '86', '88', '70', '77', '79'])}${String(int(0, 9999999)).padStart(7, '0')}`,
    address: (s: string, c: string) => `${int(1, 499)} ${s}, ${c}`,
    nameOrder: (f: string, l: string) => `${l} ${pick(LOCALES.vi.middle)} ${f}`,
  },
};

export type FakeLocale = keyof typeof LOCALES;
export const FAKE_FIELDS = ['id', 'name', 'email', 'phone', 'address', 'company', 'birthday', 'createdAt', 'active'] as const;
export type FakeField = (typeof FAKE_FIELDS)[number];

const ascii = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z]/g, '');

export function fakePerson(locale: FakeLocale, fields: readonly FakeField[]): Record<string, unknown> {
  const L = LOCALES[locale];
  const first = pick(L.first);
  const last = pick(L.last);
  const all: Record<FakeField, () => unknown> = {
    id: () => crypto.randomUUID(),
    name: () => L.nameOrder(first, last),
    email: () => `${ascii(first)}.${ascii(last)}${int(1, 99)}@${pick(['example.com', 'example.org', 'mail.test'])}`,
    phone: L.phone,
    address: () => L.address(pick(L.streets), pick(L.cities)),
    company: () => `${pick(L.last)} ${pick(['Labs', 'Group', 'Studio', 'Tech', 'Solutions', 'Co.'])}`,
    birthday: () => new Date(int(1965, 2005), int(0, 11), int(1, 28)).toISOString().slice(0, 10),
    createdAt: () => new Date(Date.now() - int(0, 3 * 365) * 86400000 - int(0, 86399) * 1000).toISOString(),
    active: () => Math.random() > 0.25,
  };
  return Object.fromEntries(fields.map((f) => [f, all[f]()]));
}
