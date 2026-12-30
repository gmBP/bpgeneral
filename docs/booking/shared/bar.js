// แถบสลับระบบด้านบนสุดของหน้าจองห้องและขอใช้รถ
{
  const staffPage = location.pathname.endsWith('staff.html');
  const systems = staffPage ? (Shared.staff() || {}).systems || [] : ['room', 'car']; // เจ้าหน้าที่เห็นเฉพาะระบบที่มีสิทธิ์
  const page = staffPage ? 'staff.html' : 'index.html';
  const names = staffPage ? { room: 'งานห้อง', car: 'งานรถ' } : { room: 'จองห้อง', car: 'ขอใช้รถ' };
  document.getElementById('sysbar').innerHTML = `<div><a href="../${page}">หน้าแรก</a>${systems.map((s) => `<a href="../${s}/${page}"${s === Shared.SYSTEM ? ' aria-current="page"' : ''}>${names[s]}</a>`).join('')}${staffPage ? '' : '<a href="../index.html#mine">คำขอของฉัน</a>'}</div>`;
}
