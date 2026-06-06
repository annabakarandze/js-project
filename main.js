let BASE_URL = `https://restaurantapi.stepacademy.ge`;

//auth
const signupSubmitBtn = document.getElementById("signupSubmit");
if (signupSubmitBtn) {
  signupSubmitBtn.addEventListener("click", () => {
    register();
  });
}

async function register() {
  const signupFirstName = document.getElementById("signupFirstName").value;
  const signupLastName = document.getElementById("signupLastName").value;
  const signupEmail = document.getElementById("signupEmail").value;
  const signupPassword = document.getElementById("signupPassword").value;

  const errorEl = document.getElementById("signupError");

  if (!signupFirstName) {
    errorEl.textContent = "First name is required.";
    errorEl.classList.add("visible");
    return;
  }
  if (!signupLastName) {
    errorEl.textContent = "Last name is required.";
    errorEl.classList.add("visible");
    return;
  }
  if (
    !signupEmail ||
    !signupEmail.includes("@") ||
    !signupEmail.includes(".")
  ) {
    errorEl.textContent = "Please enter a valid email.";
    errorEl.classList.add("visible");
    return;
  }
  if (!signupPassword || signupPassword.length < 8) {
    errorEl.textContent = "Password must be at least 8 characters.";
    errorEl.classList.add("visible");
    return;
  }
  if (!/[A-Z]/.test(signupPassword)) {
    errorEl.textContent =
      "Password must contain at least one uppercase letter.";
    errorEl.classList.add("visible");
    return;
  }
  if (!/[0-9]/.test(signupPassword)) {
    errorEl.textContent = "Password must contain at least one number.";
    errorEl.classList.add("visible");
    return;
  }

  errorEl.classList.remove("visible");

  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },

    body: JSON.stringify({
      firstName: signupFirstName,
      lastName: signupLastName,
      email: signupEmail,
      password: signupPassword,
    }),
  });
  if (!response.ok) {
    console.log("couldn't register the user");
  } else {
    console.log("User registered successfully");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

const loginBtn = document.getElementById("loginSubmit");
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    login();
  });
}

async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  console.log("trying to login with:", email, password);

  const errorEl = document.getElementById("loginError");

  if (!email || !email.includes("@")) {
    errorEl.textContent = "Please enter a valid email.";
    errorEl.classList.add("visible");
    return;
  }
  if (!password) {
    errorEl.textContent = "Password is required.";
    errorEl.classList.add("visible");
    return;
  }

  errorEl.classList.remove("visible");

  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  console.log("server response:", data);

  if (!response.ok) {
    console.log("failed, status:", response.status);
    return;
  }

  if (data.data.accessToken)
    localStorage.setItem("accessToken", data.data.accessToken);
  if (data.data.refreshToken)
    localStorage.setItem("refreshToken", data.data.refreshToken);

  if (data.data.firstName)
    localStorage.setItem("userName", data.data.firstName);

  updateNavbarAuth();
  window.location.href = "menu.html";
  return data;
}

const mobileAuthBtn = document.getElementById("mobileAuthBtn");
const mobileAuthDropdown = document.getElementById("mobileAuthDropdown");
if (mobileAuthBtn && mobileAuthDropdown) {
  mobileAuthBtn.addEventListener("click", () => {
    mobileAuthDropdown.classList.toggle("open");
  });
}

async function accessToken(token) {
  const response = await fetch(
    `${BASE_URL}/api/auth/refresh-access-token/${token}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "REDACTED",
      },
    },
  );
  if (!response.ok) {
    console.log("Couldn't refresh token");
  } else {
    console.log("token refreshed successfully");
  }
  const data = await response.json();
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  console.log(data);
  return data;
}

async function resendEmail(email) {
  const response = await fetch(
    `${BASE_URL}/api/auth/resend-email-verification/${email}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
  );
  if (!response.ok) {
    console.log("couldn't resend to your email");
  } else {
    console.log("email verification resent successfully");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

const forgotLink = document.querySelector(".forgotLink");
if (forgotLink) {
  forgotLink.addEventListener("click", () => {
    const email = document.getElementById("loginEmail").value;
    forgotPassword(email);
  });
}

async function forgotPassword(email) {
  const response = await fetch(
    `${BASE_URL}/api/auth/forgot-password/${email}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
  );
  if (!response.ok) {
    console.log("Failed to send password reset link");
  } else {
    console.log("Password reset link sent successfully to your email");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function resetPassword() {
  const token = "REDACTED";
  const newPassword = document.getElementById("newPassword").value;
  const response = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
    body: JSON.stringify({ token, newPassword }),
  });
  if (!response.ok) {
    console.log("couldn't reset password");
  } else {
    console.log("Password changed successfully");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

//cart
async function addToCartAsync(productId) {
  if (!localStorage.getItem("accessToken")) {
    document.getElementById("loginModal").classList.add("active");
    return;
  }
  const response = await fetch(`${BASE_URL}/api/cart/add-to-cart`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
      Authorization: "Bearer " + localStorage.getItem("accessToken"),
    },
    body: JSON.stringify({ productId, quantity: 1 }),
  });
  const data = await response.json();
  if (!response.ok) {
    console.log("couldn't add to cart");
    return;
  }
  if (data.data?.accessToken)
    localStorage.setItem("accessToken", data.data.accessToken);
  return data;
}

async function removeFromCartAsync(itemId) {
  const response = await fetch(
    `${BASE_URL}/api/cart/remove-from-cart/${itemId}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "REDACTED",
        Authorization: "Bearer " + localStorage.getItem("accessToken"),
      },
    },
  );
  if (!response.ok) {
    console.log("couldn't remove from the cart");
  } else {
    console.log("Product removed successfully");
  }
  const data = await response.json();
  if (data.data?.accessToken)
    localStorage.setItem("accessToken", data.data.accessToken);
  await getCartAsync(); // refresh cart display after removal
  console.log(data);
  return data;
}

async function editQuantity(itemId, quantity) {
  const response = await fetch(`${BASE_URL}/api/cart/edit-quantity`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
      Authorization: "Bearer " + localStorage.getItem("accessToken"),
    },
    body: JSON.stringify({ itemId, quantity }),
  });
  if (!response.ok) {
    console.log("couldn't edit cart");
  } else {
    console.log("Cart edited successfully");
  }
  const data = await response.json();
  if (data.accessToken) localStorage.setItem("accessToken", data.accessToken);
  console.log(data);
  return data;
}

async function checkout() {
  const response = await fetch(`${BASE_URL}/api/cart/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
      Authorization: "Bearer " + localStorage.getItem("accessToken"),
    },
  });
  const data = await response.json();
  if (!response.ok) {
    console.log("couldn't checkout");
    return;
  }
  if (data.data?.accessToken)
    localStorage.setItem("accessToken", data.data.accessToken);
  document.getElementById("thankYouModal").classList.add("active");
  return data;
}

//categories
async function getCategories() {
  const response = await fetch(`${BASE_URL}/api/categories`, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
  });
  if (!response.ok) {
    console.log("couldn't load the categories");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function postCategories() {
  const name = document.getElementById("name").value;
  const response = await fetch(`${BASE_URL}/api/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) {
    console.log("couldn't post category");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function categoriesById(id) {
  const name = document.getElementById("name").value;
  const response = await fetch(`${BASE_URL}/api/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) {
    console.log("couldn't update category");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function deleteCategoriesById(id) {
  const response = await fetch(`${BASE_URL}/api/categories/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    console.log("couldn't delete category");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

//products
function showProducts(data) {
  const grid = document.getElementById("menuGrid");
  if (!grid) return;

  grid.innerHTML = "";

  data.data.products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-card-img-wrap">
        <img class="product-card-img" src="${product.image}" alt="">
      </div>
      <div class="product-card-body">
        <h3 class="product-card-name">${product.name}</h3>
        <p class="product-card-desc">${product.description}</p>
        <p class="product-card-rating"><i class="fa-regular fa-star"></i>${product.rate}</p>
        <p class="product-card-price">$ ${product.price}</p>
        <button class="btn-add-cart" onclick="addToCartAsync(${product.id})">Add to cart</button>
      </div>`;
    grid.appendChild(card);
    card.style.cursor = "pointer";
    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-add-cart")) return;
      window.location.href = `product.html?id=${product.id}`;
    });
  });
}

async function loadProductPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) return;

  const response = await fetch(`${BASE_URL}/api/products/${id}`, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
  });
  const data = await response.json();
  const p = data.data;

  document.getElementById("pdImage").src = p.image;
  document.getElementById("pdName").textContent = p.name;
  document.getElementById("pdPrice").textContent = `$${p.price.toFixed(2)}`;
  document.getElementById("pdDesc").textContent = p.description;
  document.getElementById("pdRatingText").textContent = `(${p.rate} rating)`;

  // stars
  const starsContainer = document.getElementById("pdStars");
  starsContainer.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("i");
    star.className =
      i <= Math.round(p.rate) ? "fa-solid fa-star" : "fa-regular fa-star";
    starsContainer.appendChild(star);
  }

  // vegetarian badge
  const badge = document.getElementById("pdVegetarian");
  if (p.vegeterian) {
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }

  // ingredients
  const ingList = document.getElementById("pdIngredients");
  ingList.innerHTML = "";
  if (p.ingredients) {
    p.ingredients.forEach((ing) => {
      ingList.innerHTML += `
        <div class="ingredient-item">
          <span class="ingredient-dot"></span>
          ${ing}
        </div>`;
    });
  }

  // preparation
  const prep = document.getElementById("pdPreparation");
  if (p.preparationMethod) {
    prep.textContent = p.preparationMethod;
  }

  // add to cart button
  document.getElementById("pdAddToCart").onclick = () => {
    addToCartAsync(p.id);
  };

  // quantity controls
  let quantity = 1;
  const qtyDisplay = document.getElementById("pdQuantity");

  document.getElementById("pdMinus").addEventListener("click", () => {
    if (quantity > 1) {
      quantity--;
      qtyDisplay.textContent = quantity;
    }
  });

  document.getElementById("pdPlus").addEventListener("click", () => {
    quantity++;
    qtyDisplay.textContent = quantity;
  });
}

async function getProducts(take, page) {
  const response = await fetch(
    `${BASE_URL}/api/products?take=${take}&page=${page}`,
    {
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "REDACTED",
      },
    },
  );
  if (!response.ok) {
    console.log("couldn't load products");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function getProductsById(id) {
  const response = await fetch(`${BASE_URL}/api/products/${id}`, {
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    console.log("Incorrect id");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function putProductsById(id) {
  const response = await fetch(`${BASE_URL}/api/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    console.log("Incorrect id");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

async function deleteProductsById(id) {
  const response = await fetch(`${BASE_URL}/api/products/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    console.log("Couldn't delete product, check id");
  }
  const data = await response.json();
  console.log(data);
  return data;
}

//filters/pagination
const productsPreviousButton = document.getElementById("productsPrevious");
const productsPagePreview = document.getElementById("productsPagePreview");
const productsNextButton = document.getElementById("productsNext");

const searchInput = document.getElementById("filterSearch");
const vegeterianInput = document.getElementById("filterVegeterian");
const spicinessInput = document.getElementById("filterSpiciness");
const ratingInput = document.getElementById("filterRating");
const maxPriceInput = document.getElementById("filterMaxPrice");
const spicinessVal = document.getElementById("spicinessVal");
const ratingVal = document.getElementById("ratingVal");
const maxPriceVal = document.getElementById("maxPriceVal");

if (spicinessInput && spicinessVal) {
  spicinessInput.addEventListener("input", () => {
    spicinessVal.textContent =
      spicinessInput.value === "0" ? "not selected" : spicinessInput.value;
  });
}
if (ratingInput && ratingVal) {
  ratingInput.addEventListener("input", () => {
    ratingVal.textContent = ratingInput.value;
  });
}
if (maxPriceInput && maxPriceVal) {
  maxPriceInput.addEventListener("input", () => {
    maxPriceVal.textContent = maxPriceInput.value;
  });
}

let isVegeterianChecked = undefined;
let isFilteredData = false;
let productsPage = 1;
let hasMoreProducts = false;

if (vegeterianInput) {
  vegeterianInput.addEventListener("click", () => {
    isVegeterianChecked = vegeterianInput.checked;
  });
}

if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      isFilteredData = false;
      productsPage = 1;
      getFilteredAsync();
    }
  });
}

function updatePaginationButtons() {
  if (productsNextButton) {
    productsNextButton.style.display = hasMoreProducts ? "block" : "none";
  }
  if (productsPreviousButton) {
    productsPreviousButton.style.display = productsPage > 1 ? "block" : "none";
  }
  if (productsPagePreview) {
    productsPagePreview.textContent = productsPage;
  }
}

if (productsNextButton) {
  productsNextButton.addEventListener("click", async () => {
    if (!hasMoreProducts) return;
    productsPage += 1;
    if (!isFilteredData) {
      const data = await getProducts(8, productsPage);
      hasMoreProducts = data.data.hasMore;
      showProducts(data);
    } else {
      await getFilteredAsync();
    }
    updatePaginationButtons();
  });
}

if (productsPreviousButton) {
  productsPreviousButton.addEventListener("click", async () => {
    if (productsPage <= 1) return;
    productsPage -= 1;
    if (!isFilteredData) {
      const data = await getProducts(8, productsPage);
      hasMoreProducts = data.data.hasMore;
      showProducts(data);
    } else {
      await getFilteredAsync();
    }
    updatePaginationButtons();
  });
}

//categories checkbox
async function loadCategoryCheckboxes() {
  const container = document.getElementById("categoryList");
  if (!container) return;

  const data = await getCategories();
  if (!data || !data.data) return;

  container.innerHTML = "";

  data.data.forEach((cat) => {
    const label = document.createElement("label");
    label.className = "category-checkbox-label";
    label.innerHTML = `
      <input type="checkbox" class="category-checkbox" value="${cat.id}" />
      ${cat.name}
    `;
    label.querySelector("input").addEventListener("change", () => {
      isFilteredData = false;
      productsPage = 1;
      getFilteredAsync();
    });
    container.appendChild(label);
  });
}

function getCheckedCategoryIds() {
  const checkboxes = document.querySelectorAll(".category-checkbox:checked");
  return Array.from(checkboxes).map((cb) => cb.value);
}

//filter
async function getFilteredAsync() {
  try {
    if (!isFilteredData && productsPage > 1) {
      productsPage = 1;
    }

    let url = new URL(
      `${BASE_URL}/api/products/filter?take=8&page=${productsPage}`,
    );

    if (searchInput && searchInput.value !== "") {
      url.searchParams.append("query", searchInput.value);
    }

    const checkedCategories = getCheckedCategoryIds();
    checkedCategories.forEach((id) => {
      url.searchParams.append("categoryId", id);
    });

    if (vegeterianInput && isVegeterianChecked !== undefined) {
      url.searchParams.append("vegeterian", isVegeterianChecked);
    }

    if (spicinessInput && spicinessInput.value !== "0") {
      url.searchParams.append("spiciness", spicinessInput.value);
    }
    if (ratingInput && ratingInput.value !== "0") {
      url.searchParams.append("rate", ratingInput.value);
    }
    if (maxPriceInput && maxPriceInput.value !== "500") {
      url.searchParams.append("maxPrice", maxPriceInput.value);
    }

    let response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "REDACTED",
      },
    });

    let data = await response.json();
    hasMoreProducts = data.data.hasMore;
    isFilteredData = true;

    showProducts(data);
    updatePaginationButtons();
  } catch (error) {
    console.log(error);
  }
}
const mobileFilterBtn = document.getElementById("mobileFilterBtn");
const filtersSidebar = document.getElementById("filtersSidebar");

if (mobileFilterBtn && filtersSidebar) {
  mobileFilterBtn.addEventListener("click", () => {
    filtersSidebar.classList.toggle("filters-open");
  });
}
if (ratingInput) {
  ratingInput.addEventListener("change", () => {
    isFilteredData = false;
    productsPage = 1;
    getFilteredAsync();
  });
}
if (maxPriceInput) {
  maxPriceInput.addEventListener("change", () => {
    isFilteredData = false;
    productsPage = 1;
    getFilteredAsync();
  });
}
if (spicinessInput) {
  spicinessInput.addEventListener("change", () => {
    isFilteredData = false;
    productsPage = 1;
    getFilteredAsync();
  });
}
if (vegeterianInput) {
  vegeterianInput.addEventListener("change", () => {
    isFilteredData = false;
    productsPage = 1;
    getFilteredAsync();
  });
}

//cart
const cartContainer = document.getElementById("cart");

async function getCartAsync() {
  const token = localStorage.getItem("accessToken");
  const notLoggedIn = document.getElementById("cartNotLoggedIn");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartItemsList = document.getElementById("cartItemsList");
  const orderSummary = document.getElementById("orderSummary");
  const cartCountText = document.getElementById("cartCountText");

  // not on cart page — do nothing
  if (!cartItemsList) return;

  // not logged in
  if (!token) {
    if (notLoggedIn) notLoggedIn.style.display = "block";
    if (cartCountText) cartCountText.style.display = "none";
    return;
  }

  try {
    const response = await fetch(`${BASE_URL}/api/cart`, {
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "REDACTED",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    const items = data.data.items;

    if (items.length === 0) {
      if (cartEmpty) cartEmpty.style.display = "block";
      if (cartCountText) cartCountText.style.display = "none";
      if (cartItemsList) cartItemsList.innerHTML = "";
      if (orderSummary) orderSummary.style.display = "none";
      return;
    }

    if (orderSummary) orderSummary.style.display = "block";
    if (cartCountText)
      cartCountText.textContent = `${items.length} item${items.length > 1 ? "s" : ""} in your cart`;

    let subtotal = 0;
    cartItemsList.innerHTML = "";

    for (let item of items) {
      const p = item.product;
      const lineTotal = p.price * item.quantity;
      subtotal += lineTotal;

      cartItemsList.innerHTML += cartItemsList.innerHTML += `
  <div class="cart-item">
    <img class="cart-item-img" src="${p.image}" alt="${p.name}" />
    <div class="cart-item-info">
      <p class="cart-item-name">${p.name}</p>
      <p class="cart-item-desc">${p.description}</p>
    </div>
    <div class="cart-item-right">
      <button class="cart-item-delete" onclick="removeFromCartAsync(${item.id})">
        <i class="fa-solid fa-trash"></i>
      </button>
      <div class="cart-item-qty">
        <button onclick="changeQty(${item.id}, ${item.quantity - 1})">−</button>
        <span>${item.quantity}</span>
        <button onclick="changeQty(${item.id}, ${item.quantity + 1})">+</button>
      </div>
      <p class="cart-item-each">$${p.price} × ${item.quantity}</p>
      <p class="cart-item-total">$${lineTotal.toFixed(2)}</p>
    </div>
  </div>`;
    }

    const delivery = 2.99;
    document.getElementById("summarySubtotal").textContent =
      `$${subtotal.toFixed(2)}`;
    document.getElementById("summaryTotal").textContent =
      `$${(subtotal + delivery).toFixed(2)}`;
  } catch (error) {
    console.log(error);
  }
}

async function changeQty(itemId, newQty) {
  if (newQty < 1) {
    await removeFromCartAsync(itemId);
    return;
  }
  await editQuantity(itemId, newQty);
  await getCartAsync();
}

//healhcheck
async function healthCheck() {
  const response = await fetch(`${BASE_URL}/health`, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
  });
  if (!response.ok) {
    console.log("the server is down, try again later");
    return false;
  } else {
    console.log("server works fine");
    return true;
  }
}

//user
async function getUser() {
  const response = await fetch(`${BASE_URL}/api/users/me`, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
  const data = await response.json();
  console.log(data);
  return data;
}

async function changePassword() {
  const response = await fetch(`${BASE_URL}/api/users/change-password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "REDACTED",
    },
    body: JSON.stringify({}),
  });
  const data = await response.json();
  console.log(data);
  return data;
}

//load
window.addEventListener("load", async () => {
  await healthCheck();
  updateNavbarAuth();

  const productsContainer =
    document.querySelector(".cards-grid") ||
    document.getElementById("menuGrid");
  if (productsContainer && document.getElementById("menuGrid")) {
    const data = await getProducts(8, productsPage);
    hasMoreProducts = data.data.hasMore;
    showProducts(data);
    await loadCategoryCheckboxes();
    updatePaginationButtons();
  }

  if (document.getElementById("cartItemsList")) {
    await getCartAsync();
  }
  if (document.getElementById("pdName")) {
    await loadProductPage();
  }

  const signOutBtn = document.getElementById("signOutBtn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("userAvatar");
      localStorage.removeItem("userName");
      window.location.href = "index.html";
    });
  }
});

//profile picture
const avatarInput = document.getElementById("signupAvatar");
if (avatarInput) {
  avatarInput.addEventListener("change", () => {
    const file = avatarInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = document.getElementById("avatarPreview");
      const placeholder = document.getElementById("avatarPlaceholder");
      preview.src = e.target.result;
      preview.style.display = "block";
      placeholder.style.display = "none";
      // save to localStorage so navbar can read it after login
      localStorage.setItem("userAvatar", e.target.result);
    };
    reader.readAsDataURL(file);
  });
}

function updateNavbarAuth() {
  const token = localStorage.getItem("accessToken");
  const avatar = localStorage.getItem("userAvatar");
  const userName = localStorage.getItem("userName");

  const loginBtn = document.querySelector(".btn-login");
  const signupBtn = document.querySelector(".btn-signup");
  const mobileAuth = document.getElementById("mobileAuth");
  const userAvatar = document.getElementById("userAvatar");
  const avatarGreeting = document.getElementById("avatarGreeting");
  const avatarImg = document.getElementById("avatarImg");

  if (token) {
    if (loginBtn) loginBtn.style.display = "none";
    if (signupBtn) signupBtn.style.display = "none";
    if (mobileAuth) mobileAuth.style.display = "none";
    if (userAvatar) userAvatar.style.display = "flex";
    if (avatarGreeting)
      avatarGreeting.textContent = userName ? `Hello, ${userName}` : "Hello!";
    if (avatarImg) {
      if (avatar) {
        avatarImg.src = avatar;
        avatarImg.style.display = "block";
      }
    }
  } else {
    if (loginBtn) loginBtn.style.display = "";
    if (signupBtn) signupBtn.style.display = "";
    if (mobileAuth) mobileAuth.style.display = "";
    if (userAvatar) userAvatar.style.display = "none";
  }
  const avatarIcon = document.getElementById("avatarIcon");
  if (avatar) {
    if (avatarImg) {
      avatarImg.src = avatar;
      avatarImg.style.display = "block";
    }
    if (avatarIcon) avatarIcon.style.display = "none";
  } else {
    if (avatarImg) avatarImg.style.display = "none";
    if (avatarIcon) avatarIcon.style.display = "block";
  }
}

const userAvatarEl = document.getElementById("userAvatar");
const avatarDropdown = document.getElementById("avatarDropdown");

if (userAvatarEl && avatarDropdown) {
  userAvatarEl.addEventListener("click", (e) => {
    avatarDropdown.classList.toggle("open");
    e.stopPropagation();
  });

  // close when clicking anywhere else
  document.addEventListener("click", () => {
    avatarDropdown.classList.remove("open");
  });
}
