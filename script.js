// ============================
// 🔍 ระบบค้นหาขั้นสูง (รองรับภาษาไทย)
// ============================
const searchInput = document.getElementById("searchInput");
const cards = document.querySelectorAll(".card");
const main = document.querySelector(".main");

// สร้างข้อความ "ไม่พบสินค้า"
const notFoundMsg = document.createElement("p");
notFoundMsg.textContent = "ไม่พบสินค้า 😢 กรุณาลองคำอื่น เช่น Miku, Sakura, หรือ เมด";
notFoundMsg.style.textAlign = "center";
notFoundMsg.style.fontWeight = "bold";
notFoundMsg.style.fontSize = "1.1em";
notFoundMsg.style.color = "#b32d5d";
notFoundMsg.style.display = "none";
main.parentNode.insertBefore(notFoundMsg, main.nextSibling);

// ตัดวรรณยุกต์
function normalizeThai(text) {
  return text.normalize("NFD").replace(/[\u0E31-\u0E4E]/g, "");
}

// ค้นหาแบบเรียลไทม์
searchInput.addEventListener("input", () => {
  const query = normalizeThai(searchInput.value.toLowerCase().trim());
  let found = 0;

  cards.forEach(card => {
    const name = normalizeThai(card.dataset.name.toLowerCase());
    const detail = normalizeThai(card.dataset.detail.toLowerCase());
    const price = normalizeThai(card.dataset.price.toLowerCase());

    if (name.includes(query) || detail.includes(query) || price.includes(query)) {
      card.style.display = "block";
      card.style.opacity = "1";
      found++;
    } else {
      card.style.opacity = "0";
      setTimeout(() => (card.style.display = "none"), 200);
    }
  });

  notFoundMsg.style.display = found === 0 && query !== "" ? "block" : "none";
});


// ============================
// 🛍️ Modal + ระบบตะกร้าจอง (รวม)
// ============================
let cart = [];
let selectedProduct = null;

const modal = document.getElementById("productModal");

// เปิด Modal จากการ์ด
cards.forEach(card => {
  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    selectedProduct = {
      name: card.dataset.name || card.querySelector("h3").innerText,
      detail: card.dataset.detail || "",
      price: card.dataset.price || "",
      img: card.dataset.img || card.querySelector("img").src
    };

    document.getElementById("modalImg").src = selectedProduct.img;
    document.getElementById("modalName").innerText = selectedProduct.name;
    document.getElementById("modalDetail").innerText = selectedProduct.detail;
    document.getElementById("modalPrice").innerText = selectedProduct.price;

    modal.style.display = "flex";
  });
});

// ปิด Modal
function closeModal() {
  modal.style.display = "none";
  selectedProduct = null;
}
window.closeModal = closeModal;


// ============================
// 🛒 เพิ่มสินค้าเข้า “ตะกร้าจอง”
// ============================
function addToCart() {
  if (!selectedProduct) return;

  cart.push({ ...selectedProduct });
  updateCartUI();
  closeModal();
  alert(`✅ จอง "${selectedProduct.name}" เรียบร้อยแล้ว!`);
}


// ============================
// 🧾 อัปเดตตะกร้า
// ============================
function updateCartUI() {
  const cartCount = document.getElementById("cartCount");
  const cartList = document.getElementById("cartList");
  const cartTotal = document.getElementById("cartTotal");

  cartCount.textContent = cart.length;
  cartList.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    cartList.innerHTML = "<li>ยังไม่มีสินค้าในตะกร้า 🛒</li>";
  } else {
    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${item.name}</strong><br>
        <span>${item.price}</span>
        <button onclick="removeItem(${index})">ลบ</button>
      `;
      cartList.appendChild(li);

      const priceNum = parseInt(item.price.replace(/[^0-9]/g, ""), 10);
      if (!isNaN(priceNum)) total += priceNum;
    });
  }

  cartTotal.textContent = `ยอดรวม: ${total.toLocaleString()} บาท`;
}


// ============================
// 🛒 เปิด / ปิดตะกร้า
// ============================
function openCart() {
  document.getElementById("cartModal").style.display = "flex";
  updateCartUI();
}

function closeCart() {
  document.getElementById("cartModal").style.display = "none";
}

document.getElementById("cart-icon").addEventListener("click", openCart);


// ============================
// ❌ ลบสินค้า
// ============================
function removeItem(index) {
  cart.splice(index, 1);
  updateCartUI();
}


// ============================
// ✅ ดำเนินการจอง (Checkout)
// ============================
function checkout() {
  if (cart.length === 0) {
    alert("ตะกร้าจองยังว่างอยู่ค่ะ 🥺");
    return;
  }

  let message = "📦 สรุปรายการจอง:\n\n";
  cart.forEach((item, i) => {
    message += `${i + 1}. ${item.name} (${item.price})\n`;
  });

  message += "\n✅ กรุณาติดต่อร้านเพื่อโอนมัดจำและยืนยันการจองค่ะ 💕";

  alert(message);

  cart = [];
  updateCartUI();
  closeCart();
}

