// Inputs of the leachate water balance and where each one comes from.

// Density and soak-through share depend on how the waste is handled.
// Density: PCD municipal solid waste report 2559 (0.3 for open dumping; 0.5-0.8 compacted).
// Share: Podlasek, Environ. Sci. Pollut. Res., doi:10.1007/s11356-022-23092-8
// (50-60% for poorly compacted waste; up to 25% for well compacted landfills).
export const COVERS = {
  open: { label: 'เทกอง บดอัดน้อย', infiltration: 0.55, density: '0.3' },
  compacted: { label: 'บดอัดและกลบทับ', infiltration: 0.25, density: '0.6' },
};

export const SOURCES = {
  rainMm: 'กรมอุตุนิยมวิทยา ค่าเฉลี่ย พ.ศ. 2534–2563 สถานีกบินทร์บุรี 1,561 มม. (สถานีปราจีนบุรี 1,765 มม.)',
  density: 'กรมควบคุมมลพิษ รายงานปี 2559: เทกอง 0.3 · บดอัด 0.5–0.8 ตัน/ลบ.ม. (เป็นค่าของขยะชุมชน)',
  infiltration: 'Podlasek, Environmental Science and Pollution Research (ศึกษาในโปแลนด์): บดอัดน้อย 50–60% · บดอัดดี ไม่เกิน 25%',
  depthM: 'สมมติฐานของโครงการ ยังไม่มีแหล่งอ้างอิง ควรใช้ค่าที่วัดจากหน้างาน',
};

export const START = {
  kind: 'municipal', tonnes: '1000', cover: 'open', rainMm: '1561', depthM: '2', density: COVERS.open.density,
  windFrom: '45', windSpeed: '2',
};

export const withCover = (form, cover) => ({ ...form, cover, density: COVERS[cover].density });
