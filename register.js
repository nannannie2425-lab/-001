const form = document.getElementById('registerForm');
const usernameEl = document.getElementById('username');
const emailEl = document.getElementById('email');
const nationalIdEl = document.getElementById('nationalId');
const idImageEl = document.getElementById('idImage');
const previewWrap = document.getElementById('preview');
const previewImg = document.getElementById('previewImg');
const removeImageBtn = document.getElementById('removeImage');
const passwordEl = document.getElementById('password');
const confirmEl = document.getElementById('confirmPassword');
const strengthEl = document.getElementById('strength');
const agreeEl = document.getElementById('agree');

// ---------- Utils ----------
function setError(input, message){
  input.classList.add('error');
  showHelper(input, message, 'error');
}
function clearError(input){
  input.classList.remove('error');
  showHelper(input, '', 'clear');
}
function showHelper(input, message, type){
  // ใส่/อัปเดต helper ถัดจาก input
  let helper = input.nextElementSibling;
  const isFile = input.type === 'file';
  if(isFile){
    // helper ของ file จะอยู่เป็น <small> ใน .id-upload อยู่แล้ว ไม่ซ้ำซ้อน
    return;
  }
  if(!helper || !helper.classList.contains('helper')){
    helper = document.createElement('div');
    helper.className = 'helper';
    input.insertAdjacentElement('afterend', helper);
  }
  if(type === 'clear'){
    helper.textContent = '';
    helper.classList.remove('error','success');
  } else {
    helper.textContent = message;
    helper.classList.toggle('error', type === 'error');
    helper.classList.toggle('success', type === 'success');
  }
}
function validateEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function passwordStrength(pw){
  let score = 0;
  if(pw.length >= 8) score++;
  if(/[A-Z]/.test(pw)) score++;
  if(/[a-z]/.test(pw)) score++;
  if(/[0-9]/.test(pw)) score++;
  if(/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0 - 5
}
function describeStrength(score){
  switch(score){
    case 0: case 1: return 'อ่อนมาก';
    case 2: return 'อ่อน';
    case 3: return 'ปานกลาง';
    case 4: return 'ดี';
    case 5: return 'แข็งแรง';
  }
}

// ---------- Live validations ----------
usernameEl.addEventListener('input', () => {
  const v = usernameEl.value.trim();
  if(v.length < 3) setError(usernameEl, 'อย่างน้อย 3 ตัวอักษร');
  else if(v.length > 24) setError(usernameEl, 'ไม่เกิน 24 ตัวอักษร');
  else clearError(usernameEl);
});

emailEl.addEventListener('input', () => {
  const v = emailEl.value.trim();
  if(!validateEmail(v)) setError(emailEl, 'รูปแบบอีเมลไม่ถูกต้อง');
  else clearError(emailEl);
});

nationalIdEl.addEventListener('input', () => {
  nationalIdEl.value = nationalIdEl.value.replace(/\D/g,'').slice(0,13);
  const v = nationalIdEl.value;
  if(!/^\d{13}$/.test(v)) setError(nationalIdEl, 'กรอกตัวเลข 13 หลัก');
  else clearError(nationalIdEl);
});

// พรีวิวรูป + ตรวจไฟล์
idImageEl.addEventListener('change', () => {
  const file = idImageEl.files?.[0];
  if(!file){
    previewWrap.style.display = 'none';
    return;
  }
  const validTypes = ['image/jpeg','image/png','image/webp'];
  if(!validTypes.includes(file.type)){
    setError(idImageEl, 'รองรับเฉพาะ .jpg .png .webp');
    idImageEl.value = '';
    previewWrap.style.display = 'none';
    return;
  }
  if(file.size > 5 * 1024 * 1024){
    setError(idImageEl, 'ไฟล์ใหญ่เกิน 5MB');
    idImageEl.value = '';
    previewWrap.style.display = 'none';
    return;
  }
  clearError(idImageEl);

  const reader = new FileReader();
  reader.onload = e => {
    previewImg.src = e.target.result;
    previewWrap.style.display = 'block';
  };
  reader.readAsDataURL(file);
});

removeImageBtn.addEventListener('click', () => {
  idImageEl.value = '';
  previewImg.src = '';
  previewWrap.style.display = 'none';
});

// ความแข็งแรงของรหัสผ่าน
passwordEl.addEventListener('input', () => {
  const pw = passwordEl.value;
  const score = passwordStrength(pw);
  strengthEl.textContent = `ความแข็งแรงรหัสผ่าน: ${describeStrength(score)}`;
  if(score < 3){
    setError(passwordEl, 'ควรมีอย่างน้อย 8 ตัว + ตัวพิมพ์เล็ก/ใหญ่ + ตัวเลข');
  }else{
    clearError(passwordEl);
  }
});

// ยืนยันรหัสผ่านตรงกัน
function checkConfirm(){
  if(confirmEl.value && confirmEl.value !== passwordEl.value){
    setError(confirmEl, 'รหัสผ่านไม่ตรงกัน');
  }else{
    clearError(confirmEl);
  }
}
confirmEl.addEventListener('input', checkConfirm);
passwordEl.addEventListener('input', checkConfirm);

// ---------- Submit ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();

  // trigger validations
  usernameEl.dispatchEvent(new Event('input'));
  emailEl.dispatchEvent(new Event('input'));
  nationalIdEl.dispatchEvent(new Event('input'));
  passwordEl.dispatchEvent(new Event('input'));
  confirmEl.dispatchEvent(new Event('input'));

  // ต้องมีรูป
  if(!idImageEl.files || idImageEl.files.length === 0){
    setError(idImageEl, 'กรุณาอัปโหลดรูปบัตรประชาชน');
  } else {
    // All validations pass, proceed to save
    clearError(idImageEl);
  }

  // ต้องยอมรับเงื่อนไข
  if(!agreeEl.checked){
    alert('กรุณายอมรับเงื่อนไขการใช้งานก่อนค่ะ');
    return;
  }

  // ถ้ามี error ใด ๆ ให้หยุด
  const hasError = document.querySelector('input.error');
  if(hasError) return;
  // เตรียมข้อมูล
  const username = usernameEl.value.trim();
  const email = emailEl.value.trim();
  const nationalId = nationalIdEl.value.trim();
  const password = passwordEl.value;

  // โหลด users เก่า (array ของวัตถุ)
  const users = JSON.parse(localStorage.getItem('users') || '[]');

  // ตรวจซ้ำอีเมล / หมายเลขบัตร
  if(users.some(u => u.email === email)){
    alert('อีเมลนี้ถูกใช้งานแล้ว');
    return;
  }
  if(users.some(u => u.nationalId === nationalId)){
    alert('หมายเลขบัตรประชาชนนี้ถูกใช้งานแล้ว');
    return;
  }

  // ฟังก์ชันบันทึกและเปลี่ยนหน้า
  const saveAndRedirect = (idImageData) => {
    const newUser = {
      username,
      email,
      nationalId,
      password,
      idImage: idImageData || null,
      createdAt: Date.now()
    };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    alert('สมัครสมาชิกสำเร็จ 🎉\nขอบคุณที่สมัครสมาชิก Clover Cosplay!');
    window.location.href = 'login.html';
  };

  // ถ้ามีไฟล์รูป ให้อ่านเป็น DataURL ก่อนบันทึก
  if(idImageEl.files && idImageEl.files[0]){
    const readerFile = new FileReader();
    readerFile.onload = e => saveAndRedirect(e.target.result);
    readerFile.readAsDataURL(idImageEl.files[0]);
  } else {
    saveAndRedirect(null);
  }
});
