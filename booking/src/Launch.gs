// ล้างคำขอทดลองก่อนเปิดใช้จริง รันจากหน้าแก้ไข Apps Script เท่านั้น หน้าเว็บเรียกไม่ได้

const LAUNCH_DATE = '2027-01-04'; // ตั้งแต่วันนี้ clearTrial ไม่ทำงาน กันล้างคำขอจริงโดยไม่ตั้งใจ ถ้าเลื่อนวันเปิดใช้ให้แก้ที่นี่

/**
 * ลบคำขอทั้งหมดของทั้งสองระบบ เลขที่จึงเริ่มที่ 001 ใหม่
 * ข้อมูลหลัก (ห้อง อุปกรณ์ รถ คนขับ ผู้อนุมัติ เจ้าหน้าที่ รายการซ่อม ตั้งค่า) และประวัติการแก้ข้อมูลหลักอยู่ครบ
 * สำรองชีตทั้งสองเป็นไฟล์ใหม่ใน Google Drive ก่อนเสมอ ถ้าสำรองไม่สำเร็จจะไม่ลบอะไร
 */
function clearTrial() {
  const now = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  if (now >= LAUNCH_DATE) throw new Error('ถึงวันเปิดใช้จริงแล้ว จึงไม่ล้างคำขอ ถ้าเลื่อนวันเปิดใช้ ให้แก้ LAUNCH_DATE ก่อน');
  withLock_(() => {
    const props = PropertiesService.getScriptProperties();
    const ids = ['ROOM_SHEET_ID', 'CAR_SHEET_ID'].map((key) => props.getProperty(key));
    if (!ids.every(Boolean)) throw new Error('ยังไม่ได้ตั้งค่าระบบ ให้รันฟังก์ชัน setup ก่อน');
    ids.forEach((id) => {
      const file = DriveApp.getFileById(id);
      console.log('สำรองไว้ที่ ' + file.makeCopy('สำรองก่อนล้าง ' + now + ' ' + file.getName()).getUrl());
    });
    console.log('ลบคำขอห้อง ' + Room.clearTrial() + ' รายการ และคำขอรถ ' + Car.clearTrial() + ' รายการ');
  });
}

/** เหลือไว้เฉพาะแถวที่ keep ตอบว่าใช่ คืนจำนวนแถวที่ลบ */
function keepRows_(sheet, width, keep) {
  const count = sheet.getLastRow() - 1;
  if (count < 1) return 0;
  const rows = sheet.getRange(2, 1, count, width).getDisplayValues();
  const kept = rows.filter(keep);
  // เขียนแถวที่เก็บก่อนแล้วจึงล้างส่วนที่เหลือ ถ้าหยุดกลางทาง แถวที่ต้องเก็บจะไม่หาย
  if (kept.length) sheet.getRange(2, 1, kept.length, width).setNumberFormat('@').setValues(kept);
  if (kept.length < count) sheet.getRange(kept.length + 2, 1, count - kept.length, width).clearContent();
  return count - kept.length;
}
