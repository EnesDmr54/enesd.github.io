// === State ===
let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
let currentUser = null;
let currentCategory = "Popüler";

// === Data ===
const categories = [
  "Hepsi",
  "Popüler", "En İyi Puanlılar", "Komedi", "Drama", "Aksiyon", "Korku & Gerilim", "Romantik", "Türk Sineması"
];

const moviesByCategory = {
  "Popüler": [
    { title:"G.O.R.A", genre:"Komedi/Bilim Kurgu", poster:"https://upload.wikimedia.org/wikipedia/tr/3/3b/Gora.jpg", trailer:"https://www.youtube.com/watch?v=YP9lmhvHsi8" },
    { title:"Vizontele", genre:"Dram/Komedi", poster:"https://upload.wikimedia.org/wikipedia/tr/3/3e/Vizontele.jpg", trailer:"https://www.youtube.com/watch?v=cgFzxjG_LmM" },
    { title:"Babam ve Oğlum", genre:"Dram", poster:"https://upload.wikimedia.org/wikipedia/tr/3/39/Babam_ve_O%C4%9Flum_film.jpg", trailer:"https://www.youtube.com/watch?v=8zy0wWwDG-s" }
  ],
  "En İyi Puanlılar": [],
  "Komedi": [
    { title:"Recep İvedik", genre:"Komedi", poster:"https://upload.wikimedia.org/wikipedia/tr/0/0d/Recep_Ivedik_film.jpg", trailer:"https://www.youtube.com/watch?v=8sY5z2JYebY" },
    { title:"G.O.R.A", genre:"Komedi/Bilim Kurgu", poster:"https://upload.wikimedia.org/wikipedia/tr/3/3b/Gora.jpg", trailer:"https://www.youtube.com/watch?v=YP9lmhvHsi8" }
  ],
  "Drama": [
    { title:"Babam ve Oğlum", genre:"Dram", poster:"https://upload.wikimedia.org/wikipedia/tr/3/39/Babam_ve_O%C4%9Flum_film.jpg", trailer:"https://www.youtube.com/watch?v=8zy0wWwDG-s" },
    { title:"Vizontele", genre:"Dram/Komedi", poster:"https://upload.wikimedia.org/wikipedia/tr/3/3e/Vizontele.jpg", trailer:"https://www.youtube.com/watch?v=cgFzxjG_LmM" }
  ],
  "Aksiyon": [
    { title:"Kurtlar Vadisi Irak", genre:"Aksiyon", poster:"https://upload.wikimedia.org/wikipedia/tr/6/65/Kurtlarvadisiirak.jpg", trailer:"https://www.youtube.com/watch?v=bi1OZP9IN2Y" }
  ],
  "Korku & Gerilim": [
    { title:"Baskın", genre:"Korku", poster:"https://upload.wikimedia.org/wikipedia/en/4/4a/Baskin_2015_poster.jpg", trailer:"https://www.youtube.com/watch?v=1GfH0b07KXY" }
  ],
  "Romantik": [
    { title:"Issız Adam", genre:"Romantik/Dram", poster:"https://upload.wikimedia.org/wikipedia/tr/0/0c/Issiz_Adam_poster.jpg", trailer:"https://www.youtube.com/watch?v=c2Tn4Q7HcSs" }
  ],
  "Türk Sineması": [
    { title:"Hababam Sınıfı", genre:"Komedi/Klasik", poster:"https://upload.wikimedia.org/wikipedia/tr/2/20/Hababam_S%C4%B1n%C4%B1f%C4%B1_%281975%29_film_afi%C5%9Fi.jpg", trailer:"https://www.youtube.com/watch?v=8eXo0I8Yc6A" }
  ]
};

// === Utils ===
const $ = s => document.querySelector(s);
const getCurrentAcc = () => accounts.find(a=>a.username===currentUser);

// === Auth ===
function showSignup(){ $("#loginPage").style.display="none"; $("#signupPage").style.display="grid"; }
function showLogin(){ $("#signupPage").style.display="none"; $("#loginPage").style.display="grid"; }

function signup(){
  const user = $("#newUsername").value.trim();
  const pass = $("#newPassword").value.trim();
  if(!user || !pass) return alert("Boş bırakma kankam!");
  if(accounts.find(a=>a.username===user)) return alert("Bu kullanıcı var!");
  accounts.push({username:user, password:pass, favorites:[], ratings:{}});
  localStorage.setItem("accounts", JSON.stringify(accounts));
  alert("Kayıt başarılı! Giriş yapabilirsin.");
  showLogin();
}

function login(){
  const user = $("#username").value.trim();
  const pass = $("#password").value.trim();
  const acc = accounts.find(a=>a.username===user && a.password===pass);
  if(!acc) return alert("Yanlış bilgi!");
  currentUser = user;
  $("#profileName").innerText = user;
  $("#loginPage").style.display="none";
  $("#signupPage").style.display="none";
  $("#mainPage").style.display="block";

  buildTopRated(); // ⭐ girişte hesapla
  buildCategoryBar();
  loadCategory(currentCategory);
  loadFavorites();
}

// Enter tuşu ile giriş
document.addEventListener("DOMContentLoaded", ()=>{
  const passInput = $("#password");
  if(passInput){
    passInput.addEventListener("keypress", e=>{
      if(e.key==="Enter") login();
    });
  }
});

// === Logout ===
function logout(){
  currentUser = null;
  $("#mainPage").style.display="none";
  $("#loginPage").style.display="grid";
}

// === Categories ===
function buildCategoryBar(){
  const bar = $("#categoryBar");
  bar.innerHTML = "";
  categories.forEach(cat=>{
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.className = cat===currentCategory ? "active" : "";
    btn.onclick = ()=>{
      currentCategory = cat;
      updateCategoryActive();
      loadCategory(cat);
    };
    bar.appendChild(btn);
  });
}
function updateCategoryActive(){
  [...document.querySelectorAll(".category-bar button")].forEach(b=>{
    b.classList.toggle("active", b.textContent===currentCategory);
  });
}

function loadCategory(cat){
  let list = [];
  if(cat === "Hepsi"){
    Object.values(moviesByCategory).forEach(arr => list = list.concat(arr));
  } else {
    list = moviesByCategory[cat] || [];
  }
  $("#sectionTitle").textContent = 
    (cat==="Popüler" ? "🔥 " : cat==="En İyi Puanlılar" ? "⭐ " : cat==="Hepsi" ? "🎬 " : "") + cat;
  renderMovies(list);
  searchMovies();
}

// === Render Movies ===
function renderMovies(list){
  const wrap = $("#movies");
  wrap.innerHTML = "";
  list.forEach(m=>{
    const avg = getAverageRating(m.title);
    const acc = getCurrentAcc();
    const myRating = acc?.ratings?.[m.title] || 0;
    const stars = [1,2,3,4,5].map(i=>
      `<span class="star ${i<=myRating?"active":""}" onclick="setRating('${m.title}',${i})">★</span>`
    ).join("");

    const card = document.createElement("div");
    card.className = "movie-card";
    card.innerHTML = `
      <img src="${m.poster}" alt="${m.title}">
      <div class="info">
        <h3>${m.title}</h3>
        <p>${m.genre}</p>
        <div class="rating">⭐ ${avg.toFixed(1)} / 5</div>
        <div class="stars">${stars}</div>
        <div class="btns">
          <button onclick="addFavorite('${m.title.replace(/'/g, "\\'")}','${m.poster}')">❤️ Favorilere Ekle</button>
          <button onclick="window.open('${m.trailer}','_blank')">🎬 Fragman İzle</button>
        </div>
      </div>`;
    wrap.appendChild(card);
  });
}

// === Search ===
function searchMovies(){
  const q = ($("#searchInput").value || "").toLowerCase();
  const all = currentCategory==="Hepsi"
    ? Object.values(moviesByCategory).flat()
    : (moviesByCategory[currentCategory] || []);
  const filtered = all.filter(m=>m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q));
  renderMovies(filtered);
}

// === Favorites ===
function loadFavorites(){
  const acc = getCurrentAcc();
  $("#favCount").innerText = acc.favorites.length;
}

function addFavorite(title, poster){
  const acc = getCurrentAcc();
  const exists = acc.favorites.some(f=>f.title===title);
  if(!exists){
    acc.favorites.push({title, poster});
    localStorage.setItem("accounts", JSON.stringify(accounts));
    showNotification("Favorilere eklendi!", "success");
  } else {
    showNotification("Zaten favorilerde!", "error");
  }
  loadFavorites();
}

function removeFavorite(title){
  const acc = getCurrentAcc();
  acc.favorites = acc.favorites.filter(f=>f.title !== title);
  localStorage.setItem("accounts", JSON.stringify(accounts));
  showNotification("Favorilerden çıkarıldı!", "error");
  loadFavorites();
  openFavorites(); // listeyi anında güncelle
}

function openFavorites(){
  const modal = $("#favoritesModal");
  modal.style.display="block";
  const acc = getCurrentAcc();
  const wrap = $("#favorites");
  wrap.innerHTML="";
  acc.favorites.forEach(f=>{
    wrap.innerHTML += `
      <div class="movie-card">
        <img src="${f.poster}" alt="${f.title}">
        <div class="info">
          <h3>${f.title}</h3>
          <button onclick="removeFavorite('${f.title}')">❌ Favorilerden Çıkar</button>
        </div>
      </div>`;
  });
}

function closeFavorites(){ $("#favoritesModal").style.display="none"; }

// === Settings ===
function openSettings(){ $("#settingsModal").style.display="block"; }
function closeSettings(){ $("#settingsModal").style.display="none"; }
function changePassword(){
  const oldP = $("#oldPassword").value;
  const new1 = $("#newPassword1").value;
  const new2 = $("#newPassword2").value;
  const acc = getCurrentAcc();
  if(acc.password!==oldP) return alert("Eski şifre yanlış!");
  if(new1!==new2) return alert("Şifreler aynı değil!");
  acc.password=new1;
  localStorage.setItem("accounts", JSON.stringify(accounts));
  alert("Şifre değişti!");
  closeSettings();
}

// === Theme ===
function toggleTheme(){ document.body.classList.toggle("light-mode"); }

// === Notification ===
function showNotification(msg,type){
  const cont = $("#notification-container");
  const n = document.createElement("div");
  n.className = `notification ${type}`;
  n.textContent = msg;
  cont.appendChild(n);
  setTimeout(()=>n.classList.add("show"),50);
  setTimeout(()=>{
    n.classList.remove("show");
    setTimeout(()=>n.remove(),300);
  },2500);
}

// === Ratings ===
function setRating(title, val){
  const acc = getCurrentAcc();
  if(!acc) return;
  if(!acc.ratings) acc.ratings = {};
  acc.ratings[title] = val;
  localStorage.setItem("accounts", JSON.stringify(accounts));
  showNotification(`⭐ "${title}" puanın: ${val}/5`, "success");

  buildTopRated(); // 🔥 güncelle
  searchMovies();

  if($("#favoritesModal").style.display === "block") openFavorites();
}

function getAverageRating(title){
  let total=0, count=0;
  accounts.forEach(acc=>{
    if(acc.ratings && acc.ratings[title]){
      total+=acc.ratings[title];
      count++;
    }
  });
  return count? total/count : 0;
}

function buildTopRated(){
  let allMovies = [];
  Object.values(moviesByCategory).forEach(arr => {
    allMovies = allMovies.concat(arr);
  });

  const ranked = allMovies
    .map(m => ({ ...m, avg: getAverageRating(m.title) }))
    .filter(m => m.avg > 0)
    .sort((a, b) => b.avg - a.avg);

  moviesByCategory["En İyi Puanlılar"] = ranked.slice(0, 10);
}

// === Profile Menu Toggle ===
document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("profileToggle");
  const menu = document.getElementById("profileMenu");

  if (toggleBtn && menu) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      menu.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target) && e.target !== toggleBtn) {
        menu.classList.remove("show");
      }
    });
  }
});
