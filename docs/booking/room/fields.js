// ช่องเลือกที่มี "อื่น ๆ" ให้พิมพ์เอง ใช้ในระบบจองห้องและหน้าเข้าใช้งาน

const OTHER = 'อื่น ๆ โปรดระบุ';
const LISTS = {
  ...Shared.LISTS,
  kind: ['ประชุม', 'อบรมหรือสัมมนา', 'การเรียนการสอน', 'สอบหรือติวสอบ', 'กิจกรรมนักเรียน', 'ซ้อมการแสดง', 'รับรองแขกหรือศึกษาดูงาน', 'ประชุมผู้ปกครอง'],
};
/** รายการเลือกที่มี "อื่น ๆ" ให้พิมพ์เอง */
function otherField(name, label, list, value, cls, must = true, extraCls = cls) {
  const known = !value || list.includes(value);
  return field(label, select(name, [['', 'เลือก' + label], ...list, OTHER], known ? value : OTHER, 'data-other' + (must ? ' required' : '')), cls, must)
    + `<label class="field ${extraCls}" ${known ? 'hidden' : ''}><span>ระบุ${label} <i aria-hidden="true">*</i></span><input name="${name}Other" maxlength="60" value="${known ? '' : esc(value)}" ${known ? 'disabled' : 'required'}></label>`;
}
const emailInput = (value, more = '') => input('email', value, 'type="email" autocomplete="email" placeholder="name@bp-school.ac.th" pattern="[^@\\s]+@bp-school\\.ac\\.th" title="อีเมลที่ลงท้ายด้วย @bp-school.ac.th" required ' + more);
const pickField = (name, label, value, cls) => otherField(name, label, LISTS[name], value, cls);
document.addEventListener('change', (e) => {
  if (!e.target.matches || !e.target.matches('[data-other]')) return;
  const extra = e.target.form.elements[e.target.name + 'Other'];
  extra.disabled = extra.parentNode.hidden = e.target.value !== OTHER;
  extra.required = !extra.disabled;
  if (!extra.disabled) extra.focus();
});
function readPicks(f) { Object.keys(f).forEach((k) => { if (f[k] === OTHER) f[k] = (f[k + 'Other'] || '').trim(); }); return f; }
