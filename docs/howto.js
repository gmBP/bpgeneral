// ประกาศวิธีใช้ เด้งเมื่อเข้าเว็บ ถ้าแก้ข้อความสำคัญ ให้เปลี่ยนเลขใน HOWTO_KEY ทุกคนจะเห็นอีกครั้ง
const HOWTO_KEY = 'howto-2';
const howto = $('howto'), hide = $('howtoHide');
const hidden = () => { try { return localStorage.getItem(HOWTO_KEY) === '1'; } catch (e) { return false; } };
const openHowto = () => { hide.checked = hidden(); howto.showModal(); $('howtoClose').focus(); };
$('howtoOpen').addEventListener('click', openHowto);
$('howtoClose').addEventListener('click', () => howto.close());
hide.addEventListener('change', () => {
  try { if (hide.checked) localStorage.setItem(HOWTO_KEY, '1'); else localStorage.removeItem(HOWTO_KEY); } catch (e) { /* เครื่องไม่ให้จำ ก็แสดงอีกครั้งหน้า */ }
});
if (!hidden()) openHowto();
