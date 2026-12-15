// SIDAPER versi AI Studio. Kode aplikasi sama dengan SIDAPER_v1.10.html;
// bedanya hanya cara memuat isi (src/isi.json), huruf (src/fonts), dan pustaka PDF (npm).
import "./style.css";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import ISI_DATA from "./isi.json";
window.jspdf = { jsPDF };
window.autoTable = autoTable;

// Pasang service worker agar aplikasi bisa dipasang di layar HP dan dibuka tanpa sinyal.
// Tidak dipasang di dalam pratinjau AI Studio (bingkai) atau saat dibuka dari file lokal.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && window.self === window.top && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

"use strict";
// Salinan sumber file ini, dipakai saat penyusun menyimpan versi baru.
const ISI_ASLI = ISI_DATA;

// ---------- penyimpanan di perangkat ----------
const PFX = "sakusup:";
const simpan = {
  ambil(k, d){ try{ const v = localStorage.getItem(PFX+k); return v===null? d : JSON.parse(v); }catch(e){ return d; } },
  taruh(k, v){ try{ localStorage.setItem(PFX+k, JSON.stringify(v)); return true; }catch(e){ return false; } },
  hapus(k){ try{ localStorage.removeItem(PFX+k); }catch(e){} }
};
let ISI = simpan.ambil("draf-isi", null) || ISI_ASLI;
const adaDraf = () => !!simpan.ambil("draf-isi", null);
function simpanDraf(){ simpan.taruh("draf-isi", ISI); }

// ---------- alat bantu ----------
const $ = s => document.querySelector(s);
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const tgl = t => { try{ return new Date(t).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}); }catch(e){ return ""; } };
const halaman = id => ISI.halaman.find(h => h.id === id);
const IKON = {
  beranda:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  fokus:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  catatan:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  cari:'<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
  lainnya:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  janji:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  strategi:'<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
  pengamatan:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  persiapan:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h4"/>',
  model:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/>',
  inti:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  sekolah:'<path d="M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5"/>',
  jalur:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
  bantuan:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  ciri:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.6"/><circle cx="20" cy="12" r="1.6"/><circle cx="12" cy="20" r="1.6"/><circle cx="4" cy="12" r="1.6"/>',
  aman:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  bukti:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  hambat:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  telaah:'<path d="M12 4v16M7 20h10M5 8h14"/><path d="M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>',
  periksa:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/>',
  lembar:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
  hapus:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>',
  jam:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="16" cy="16" r="3"/><path d="M16 15v1.2l.8.6"/>',
  wa:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.6l1-1.2 2 .9c-.2 1-1 1.7-2 1.7-3.5 0-6.5-3-6.5-6.5 0-1 .7-1.8 1.7-2l.9 2z"/>',
  salin:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  bagi:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  unduh:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  buka:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  kartu:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h6M7 14h10"/>',
  satu:'<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
  guru:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pelaksana:'<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20a7 7 0 0 1 14 0M15.5 20a5 5 0 0 1 6.5-4.5"/>'
};
const ik = n => '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">'+(IKON[n]||IKON.model)+'</svg>';
const IKON_LANGKAH = {"g-1":"bantuan","g-2":"pengamatan","g-3":"ciri","g-4":"satu","g-5":"periksa","p-1":"bantuan","p-2":"pengamatan","p-2b":"persiapan","p-3":"ciri","p-4":"periksa"};
const IKON_HAL = {"g-janji":"janji","kartu-guru":"kartu","p-model":"model","p-inti":"inti","p-persiapan-sekolah":"sekolah","p-jalur":"jalur","p-jalur-bantuan":"bantuan","p-ciri":"ciri","p-aman":"aman","p-bukti":"bukti","p-hambat":"hambat","p-telaah":"telaah","p-periksa":"periksa","u-satu":"satu"};
function kelompokWarna(h){
  if(!h) return "k-navy";
  if(h.id === "g-janji" || h.kelompok === "guru") return "k-emas";
  if(/langkah$/.test(h.kelompok)) return "k-hijau";
  if(h.kelompok === "pelaksana-skenario") return "k-teal";
  if(h.id === "p-hambat" || h.id === "p-telaah") return "k-karat";
  if(h.kelompok === "semua") return "k-ungu";
  return "k-navy";
}
const WARNA_FOKUS = ["k-navy","k-hijau","k-emas","k-teal","k-karat","k-ungu","k-navy","k-hijau"];
const warnaFokus = no => WARNA_FOKUS[(+no - 1) % WARNA_FOKUS.length] || "k-navy";
const peran = () => simpan.ambil("peran", null);
const NAMA_KEL = {"guru":"Guru","guru-langkah":"Guru · langkah siklus","pelaksana":"Supervisor","pelaksana-langkah":"Supervisor · langkah siklus","pelaksana-skenario":"Supervisor · skenario sekolah","semua":"Semua pengguna"};

function unduh(nama, isi, tipe){
  const blob = new Blob([isi], {type: tipe || "application/octet-stream"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = nama;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function pesan(teks){
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = '<div class="kotak"><p style="margin-top:0">'+teks+'</p><button class="tombol">Tutup</button></div>';
  m.querySelector("button").onclick = () => m.remove();
  m.onclick = e => { if(e.target === m) m.remove(); };
  document.body.appendChild(m);
}

// ---------- tautan dalam isi ----------
function hrefDari(id){
  if(id === "fokus" || id === "strategi") return "#/fokus";
  if(id === "catatan") return "#/catatan";
  if(id === "persiapan") return "#/persiapan";
  if(id === "pengamatan") return "#/pengamatan";
  if(id === "lembar") return "#/lembar";
  if(/^lembar-/.test(id)) return "#/lembar/" + id.slice(7);
  if(/^fokus-\d$/.test(id)) return "#/fokus/" + id.slice(6);
  return "#/h/" + encodeURIComponent(id);
}
function sebaris(t){
  let s = esc(t);
  s = s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (m, id, teks) => '<a href="'+hrefDari(id.trim())+'">'+teks+'</a>');
  return tautOtomatis(s);
}

// ---------- pengubah markah menjadi tampilan ----------
function tampilkanIsi(teks, kunciCek){
  const baris = String(teks||"").split("\n");
  const cek = kunciCek ? simpan.ambil("cek:"+kunciCek, []) : [];
  let html = "", daftar = null, nCek = 0;
  const tutup = () => { if(daftar){ html += "</"+daftar+">"; daftar = null; } };
  for(const b0 of baris){
    const b = b0.trimEnd();
    if(!b.trim()){ tutup(); continue; }
    let m;
    if(b.startsWith("## ")){ tutup(); html += "<h3>"+sebaris(b.slice(3))+"</h3>"; }
    else if(b.startsWith("- ")){ if(daftar!=="ul"){ tutup(); html += "<ul>"; daftar="ul"; } html += "<li>"+sebaris(b.slice(2))+"</li>"; }
    else if((m = b.match(/^(\d+)\.\s+(.*)$/))){ if(daftar!=="ol"){ tutup(); html += '<ol start="'+m[1]+'">'; daftar="ol"; } html += "<li>"+sebaris(m[2])+"</li>"; }
    else if(b.startsWith("> ")){ tutup(); html += '<div class="kotak contoh"><span class="label">Contoh kalimat</span>'+sebaris(b.slice(2))+"</div>"; }
    else if(b.startsWith("! ")){ tutup(); html += '<div class="kotak penting"><span class="label">Perhatian</span>'+sebaris(b.slice(2))+"</div>"; }
    else if(b.startsWith("~ ")){ tutup(); html += '<div class="kotak rujuk"><span class="label">Ingin tahu lebih lanjut?</span>'+sebaris(b.slice(2))+"</div>"; }
    else if(b.startsWith("[ ] ") || b.startsWith("[x] ")){
      tutup(); const i = nCek++; const ya = kunciCek ? cek.includes(i) : b.startsWith("[x]");
      html += '<label class="cek'+(ya?" ya":"")+'"><input type="checkbox" data-cek="'+i+'"'+(ya?" checked":"")+(kunciCek?"":" disabled")+'><span>'+sebaris(b.slice(4))+"</span></label>";
    }
    else { tutup(); html += "<p>"+sebaris(b)+"</p>"; }
  }
  tutup();
  if(nCek && kunciCek) html += '<div class="baris"><button class="tombol dua kecil" data-kosong="1">Kosongkan centang</button></div>';
  return html;
}
function pasangCek(wadah, kunci){
  wadah.querySelectorAll("input[data-cek]").forEach(inp => {
    inp.onchange = () => {
      let arr = simpan.ambil("cek:"+kunci, []);
      const i = +inp.dataset.cek;
      arr = arr.filter(x => x !== i); if(inp.checked) arr.push(i);
      simpan.taruh("cek:"+kunci, arr);
      inp.closest("label").classList.toggle("ya", inp.checked);
    };
  });
  const k = wadah.querySelector("[data-kosong]");
  if(k) k.onclick = () => { simpan.taruh("cek:"+kunci, []); wadah.querySelectorAll("input[data-cek]").forEach(i => { i.checked = false; i.closest("label").classList.remove("ya"); }); };
}

// ---------- kerangka layar ----------
const LOGO = '<svg class="logo-svg" viewBox="0 0 64 46" aria-hidden="true"><path d="M32 42 C24 36 12 35 2 37 V14 C12 12 24 13 32 20 C40 13 52 12 62 14 V37 C52 35 40 36 32 42Z" fill="#fff"/><path d="M32 20 V42" stroke="#1F3A6E" stroke-width="2"/><path d="M8 19 C15 18 23 19 29 23 M8 25 C15 24 23 25 29 29 M35 23 C41 19 49 18 56 19 M35 29 C41 25 49 24 56 25" stroke="#C9D6EA" stroke-width="1.6" fill="none"/><path d="M31 18 C29 10 21 5 12 7 C14 15 22 19 31 18Z" fill="#8FD17C"/><path d="M33 17 C35 7 43 1 53 2 C51 12 43 17 33 17Z" fill="#3FA04A"/></svg>';
const ADEGAN = '<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="adegan"><defs><linearGradient id="lgt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FB6F2"/><stop offset="1" stop-color="#CDE9FB"/></linearGradient></defs><rect width="400" height="250" fill="url(#lgt)"/><g fill="#fff" opacity=".9"><ellipse cx="90" cy="46" rx="30" ry="10"/><ellipse cx="112" cy="40" rx="20" ry="11"/><ellipse cx="300" cy="34" rx="26" ry="9"/><ellipse cx="320" cy="29" rx="16" ry="9"/></g><path d="M0 150 L40 128 L80 120 L120 96 L150 72 L170 60 L190 66 L215 54 L240 70 L268 88 L300 100 L340 112 L400 120 V250 H0 Z" fill="#3E7D4B"/><path d="M170 60 L182 74 L196 68 L215 54 L222 70 L210 76 L190 78 Z" fill="#7A5B53" opacity=".55"/><path d="M0 162 L50 148 L110 146 L170 132 L230 138 L290 128 L350 136 L400 132 V250 H0 Z" fill="#2E7D32"/><rect x="0" y="158" width="400" height="60" fill="#2E8FC2"/><path d="M0 158 H400 V166 H0 Z" fill="#9AD3F0" opacity=".5"/><g fill="#8A5A2B"><rect x="282" y="140" width="44" height="12"/><path d="M278 141 L304 128 L330 141 Z" fill="#5F6B73"/><rect x="286" y="152" width="2" height="12"/><rect x="300" y="152" width="2" height="12"/><rect x="314" y="152" width="2" height="12"/><rect x="322" y="152" width="2" height="12"/></g><g fill="#8A5A2B"><rect x="336" y="144" width="34" height="10"/><path d="M332 145 L353 134 L374 145 Z" fill="#5F6B73"/><rect x="340" y="154" width="2" height="10"/><rect x="352" y="154" width="2" height="10"/><rect x="364" y="154" width="2" height="10"/></g><path d="M30 178 q10 -4 20 0 t20 0 M240 186 q10 -4 20 0 t20 0 M120 196 q8 -3 16 0 t16 0" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M0 214 Q100 202 200 208 T400 204 V250 H0 Z" fill="#3B8A45"/><ellipse cx="210" cy="226" rx="120" ry="19" fill="#D9B97A"/><path d="M110 222 H310 M100 230 H320" stroke="#BF9A55" stroke-width="2" stroke-dasharray="8 5"/><path d="M192 178 q-6 -9 0 -17 q6 -8 0 -15 M210 174 q-6 -9 0 -17 q6 -8 0 -15 M228 178 q-6 -9 0 -17 q6 -8 0 -15" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M166 198 Q170 234 210 236 Q250 234 254 198 Z" fill="#9A4A1C"/><path d="M172 214 L180 206 L188 214 L196 206 L204 214 L212 206 L220 214 L228 206 L236 214 L244 206 L250 212" stroke="#F4C75A" stroke-width="2.4" fill="none"/><ellipse cx="210" cy="198" rx="44" ry="9" fill="#B85C2A"/><ellipse cx="210" cy="198" rx="38" ry="6.5" fill="#F6F1E4"/><path d="M120 230 q-10 -18 4 -30 q4 14 -4 30 Z M132 232 q2 -20 18 -24 q-4 16 -18 24 Z" fill="#43A047"/><circle cx="128" cy="214" r="5" fill="#F4C75A"/></svg>';
const DI_PENAMPIL = /; wv\)/.test(navigator.userAgent) || /FBAN|FBAV|Instagram|Line\/|WhatsApp/i.test(navigator.userAgent);
function menuPeran(p){
  return p === "guru"
    ? [["#/guru","beranda","beranda","Beranda"],["#/fokus","fokus","fokus","Fokus"],["#/catatan","catatan","catatan","Catatan"],["#/h/kartu-guru","hak","janji","Hak saya"],["#/tentang","tentang","lainnya","Lainnya"]]
    : [["#/supervisor","beranda","beranda","Beranda"],["#/pengamatan","catatan","pengamatan","Pengamatan"],["#/fokus","fokus","fokus","Fokus"],["#/lembar","lembar","lembar","Lembar"],["#/tentang","tentang","lainnya","Lainnya"]];
}
function layar(judul, isiHtml, opsi){
  opsi = opsi || {};
  const p = peran();
  const navAktif = opsi.nav || "";
  const beranda = navAktif === "beranda" && !opsi.kembali;
  document.title = (opsi.judulTab || judul) + " · " + ISI.meta.judul;
  const chip = p ? '<a class="chip-peran" href="#/" title="Kembali ke sampul untuk berganti peran">'+ik(p==="guru"?"guru":"pelaksana")+'<span>'+(p==="guru"?"Guru":"Supervisor")+'</span><svg class="ik" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg></a>' : "";
  const atas = beranda
    ? '<div class="top beranda-top"><div class="top-adegan">'+ADEGAN+'</div><a class="logo" href="#/">'+LOGO+'<span>'+esc(ISI.meta.judul)+'</span></a><a class="ikon-atas" href="#/cari" aria-label="Cari">'+ik("cari")+'</a>'+chip+'</div>'
    : '<div class="top">' + (opsi.kembali ? '<button class="kembali" aria-label="Kembali" onclick="history.length>1?history.back():location.hash=\'#/\'">‹</button>' : '<a class="logo kecil" href="#/">'+LOGO+'</a>') +
      "<h1>"+esc(judul)+"</h1>" + '<a class="ikon-atas" href="#/cari" aria-label="Cari">'+ik("cari")+'</a>' + chip + "</div>";
  const menu = p ? menuPeran(p) : [];
  $("#app").innerHTML = (opsi.polos ? "" : atas) +
    (DI_PENAMPIL && !opsi.polos ? '<div class="draf">Aplikasi sedang dibuka di penampil bawaan. Agar catatan dan PDF tersimpan, ketuk ⋮ lalu pilih <b>Buka di Chrome</b>.</div>' : "") +
    (adaDraf() ? '<div class="draf">Isi suntingan belum disimpan sebagai file. <a href="#/sunting">Buka penyunting</a></div>' : "") +
    '<main class="'+(opsi.polos?"polos":"")+'">' + isiHtml + "</main>" +
    (p && !opsi.polos ? '<nav class="nav"><a class="merek" href="#/">'+LOGO+'<b>'+esc(ISI.meta.judul)+'</b><span>'+esc(ISI.meta.tagline||"")+'</span></a>' +
      menu.map(m => '<a href="'+m[0]+'" class="'+(navAktif===m[1]?"aktif":"")+'"><span class="nav-ik">'+ik(m[2])+'</span>'+m[3]+'</a>').join("") +
      '<a class="kaki" href="#/">'+ik("beranda")+'Sampul · ganti peran</a></nav>' : "");
  document.body.classList.toggle("ber-nav", !!(p && !opsi.polos));
  document.body.classList.toggle("peran-guru", p === "guru");
  window.scrollTo(0, 0);
}

// ---------- beranda ----------
const ILUSTRASI = '<svg viewBox="0 0 400 250" aria-hidden="true" class="ilus"><circle cx="306" cy="58" r="36" fill="#F4C75A" opacity=".16"/><circle cx="306" cy="58" r="23" fill="#F4C75A"/><path d="M0 160 L28 142 L52 148 L84 110 L104 122 L132 84 L156 104 L178 76 L198 90 L222 58 L246 86 L268 74 L292 96 L318 88 L344 112 L372 104 L400 120 V250 H0 Z" fill="#2B5A8F"/><path d="M132 84 L142 93 L150 89 M222 58 L232 71 L240 66 M178 76 L186 84" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0 174 L36 156 L70 164 L104 140 L138 158 L170 142 L206 154 L240 136 L276 152 L310 142 L350 160 L400 150 V250 H0 Z" fill="#2E7D32"/><path d="M0 186 L50 178 L110 184 L170 175 L230 182 L300 173 L360 181 L400 177 V250 H0 Z" fill="#23612A"/><rect x="0" y="186" width="400" height="34" fill="#0F6E7A"/><path d="M0 214 Q100 204 200 210 T400 208 V250 H0 Z" fill="#2F6B3A"/><path d="M14 202 q10 -4 20 0 t20 0 M322 200 q10 -4 20 0 t20 0 M150 198 q10 -4 20 0 t20 0 M250 196 q8 -3 16 0 t16 0" stroke="rgba(255,255,255,.35)" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="226" rx="128" ry="20" fill="#E9D8B4"/><path d="M90 222 H310 M80 230 H320" stroke="#D4BD8F" stroke-width="2" stroke-dasharray="10 6"/><g><circle cx="118" cy="192" r="11" fill="#F4C75A"/><path d="M101 228 Q101 205 118 205 Q135 205 135 228 Z" fill="#F4C75A"/></g><g><circle cx="282" cy="192" r="11" fill="#8FDCB6"/><path d="M265 228 Q265 205 282 205 Q299 205 299 228 Z" fill="#8FDCB6"/></g><path d="M182 176 q-6 -9 0 -17 q6 -8 0 -15 M200 172 q-6 -9 0 -17 q6 -8 0 -15 M218 176 q-6 -9 0 -17 q6 -8 0 -15" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M158 196 Q162 230 200 232 Q238 230 242 196 Z" fill="#B3541E"/><ellipse cx="200" cy="196" rx="42" ry="9" fill="#C9673A"/><ellipse cx="200" cy="196" rx="36" ry="6" fill="#F3EEDF"/><path d="M182 195 q18 -4 36 0" stroke="#DCD3BC" stroke-width="1.5" fill="none"/><path d="M166 210 q34 7 68 0" stroke="#8F3F14" stroke-width="1.5" fill="none" opacity=".6"/></svg>';
function sampul(dariMenu){
  const M = ISI.meta;
  const gambar = M.gambarSampul ? '<img src="'+M.gambarSampul+'" alt="'+esc(M.gambarAlt||"")+'">' : ILUSTRASI;
  const tombol = dariMenu
    ? '<div class="cepat"><button onclick="history.back()">Kembali</button></div>'
    : '<div class="cepat"><a href="#/guru" class="'+(peran()==="guru"?"terakhir":"")+'">'+ik("guru")+'Guru</a><a href="#/supervisor" class="'+(peran()==="pelaksana"?"terakhir":"")+'">'+ik("pelaksana")+'Supervisor</a></div>';
  const html = '<div class="sampul2"><div class="s-gambar">' + gambar + '</div><div class="s-teks">' +
    '<div class="s-logo">'+LOGO+'</div><h1>'+esc(M.judul)+'</h1><svg class="sapuan" viewBox="0 0 240 14" aria-hidden="true"><path d="M4 10 C70 1 170 1 236 8" stroke="#F4C75A" stroke-width="4" fill="none" stroke-linecap="round"/></svg>' +
    (M.inti ? '<p class="s-inti">'+esc(M.inti)+'</p>' : '<p class="tag">'+esc(M.tagline||"")+'</p>') + tombol + '<div class="garis"></div>' +
    '<p class="jdl">'+esc(M.subjudul)+'</p><p class="pen">'+esc(M.penulis)+'</p><p class="lem">'+esc(M.lembaga||"")+'</p>' +
    '<div class="ver">Versi '+esc(M.versi)+' • '+esc(M.tanggal)+'</div></div></div>';
  layar(M.judul, html, {polos:true});
}
function berandaPilihPeran(){ sampul(false); }
function widgetLangkah(kel, kunci){
  const daftar = ISI.halaman.filter(h => h.kelompok === kel);
  if(!daftar.length) return "";
  let pilih = simpan.ambil(kunci, daftar[0].id);
  if(!daftar.some(h => h.id === pilih)) pilih = daftar[0].id;
  const h = halaman(pilih);
  return '<div class="judul-bag ikon">'+ik("jalur")+'Saya sekarang di langkah</div><div class="langkah">' +
    daftar.map((d, i) => '<button data-langkah="'+esc(d.id)+'" class="'+(d.id===pilih?"aktif":"")+'"><span class="n">'+(i+1)+'</span>'+esc(d.judul.replace(/^Langkah \d+ · /,""))+'</button>').join("") +
    '</div><div class="kartu isi k-hijau" id="kartu-langkah"><div class="kepala-kartu"><span class="gelembung">'+ik(IKON_LANGKAH[h.id]||"bantuan")+'</span><div><span class="pil-waktu">'+ik("jam")+esc(h.ringkas||"Langkah sekarang")+'</span><h2>'+esc(h.judul)+'</h2></div></div>'+tampilkanIsi(h.isi, h.id) +
    (function(){ const i = daftar.findIndex(d => d.id === pilih); return '<div class="nav-hal" style="margin-top:14px">' + (i > 0 ? '<button class="tombol dua" data-langkah="'+esc(daftar[i-1].id)+'"><span class="arah">‹</span><span><small>Langkah sebelumnya</small>'+esc(daftar[i-1].judul.replace(/^Langkah \d+ · /,""))+'</span></button>' : '<span></span>') +
      (i < daftar.length-1 ? '<button class="tombol hijau" data-langkah="'+esc(daftar[i+1].id)+'"><span><small>Langkah berikutnya</small>'+esc(daftar[i+1].judul.replace(/^Langkah \d+ · /,""))+'</span><span class="arah">›</span></button>' : '<span></span>') + '</div>'; })() + '</div>';
}
function pasangLangkah(kunci){
  document.querySelectorAll("[data-langkah]").forEach(b => b.onclick = () => { const atasKartu = b.closest("#kartu-langkah"); simpan.taruh(kunci, b.dataset.langkah); beranda(); if(atasKartu){ const k = $("#kartu-langkah"); if(k) k.scrollIntoView({block:"start"}); } });
  const k = $("#kartu-langkah"); if(k){ const id = document.querySelector(".langkah .aktif").dataset.langkah; pasangCek(k, id); }
}
function ubinX(href, kelas, ikon, judul, ket){
  return '<a href="'+href+'" class="'+kelas+'"><span class="bulat">'+ik(ikon)+'</span><span><b>'+esc(judul)+'</b><span class="ket">'+esc(ket||"")+'</span></span></a>';
}
function ubin(h){ return ubinX("#/h/"+encodeURIComponent(h.id), kelompokWarna(h), IKON_HAL[h.id] || "model", h.judul, h.ringkas); }
function bannerInti(){
  const t = ISI.meta.inti || "";
  return t ? '<div class="banner"><div class="banner-teks"><span class="pil">'+ik("fokus")+'Inti model</span><p><span class="kutip">“</span>'+esc(t)+'<span class="kutip">”</span></p></div><div class="banner-gambar">'+ADEGAN+'</div></div>' : "";
}
function beranda(){
  const p = peran();
  if(!p) return berandaPilihPeran();
  let html = "";
  if(p === "guru"){
    html += bannerInti();
    html += widgetLangkah("guru-langkah", "langkah-guru");
    html += '<div class="judul-bag">Pegangan saya</div><div class="ubin">';
    ISI.halaman.filter(h => h.kelompok === "guru").forEach(h => html += ubin(h));
    html += ubinX("#/fokus", "k-ungu", "fokus", "Delapan fokus", "Pertanyaan kunci dan cara membaca bukti");
    html += ubinX("#/fokus?t=s", "k-teal", "strategi", "Kartu strategi", "Tiga cara untuk setiap fokus");
    html += ubinX("#/catatan", "k-hijau", "catatan", "Catatan saya", "Lembar 4, tersimpan di HP ini");
    html += ubinX("#/lembar", "k-emas", "lembar", "Lembar kerja", "Lihat bentuk lembar yang dipakai");
    ISI.halaman.filter(h => h.kelompok === "semua").forEach(h => html += ubin(h));
    html += "</div>";
  } else {
    html += bannerInti();
    html += widgetLangkah("pelaksana-langkah", "langkah-pelaksana");
    html += '<div class="judul-bag">Pegangan supervisor</div><div class="ubin">';
    ISI.halaman.filter(h => h.kelompok === "pelaksana" || h.kelompok === "semua").forEach(h => html += ubin(h));
    html += ubinX("#/fokus", "k-ungu", "fokus", "Fokus dan rubrik", "Delapan fokus, rubrik, alat, dan kartu strategi");
    html += ubinX("#/pengamatan", "k-teal", "pengamatan", "Catatan pengamatan", "Lembar 2A–2F, simpan PDF untuk guru");
    html += ubinX("#/persiapan", "k-hijau", "persiapan", "Persiapan dialog saya", "Lembar 5C, catatan pribadi");
    html += ubinX("#/lembar", "k-emas", "lembar", "Lembar kerja", "Lembar 1–9 Buku 4, langsung dibuka");
    html += '</div><div class="judul-bag">Skenario sekolah</div><div class="daftar k-teal">';
    ISI.halaman.filter(h => h.kelompok === "pelaksana-skenario").forEach((h, i) => html += '<a href="#/h/'+encodeURIComponent(h.id)+'"><span class="no">'+(i+1)+'</span><div><b>'+esc(h.judul)+'</b><span>'+esc(h.ringkas||"")+'</span></div></a>');
    html += "</div>";
  }
  layar(ISI.meta.judul, html, {nav:"beranda"});
  pasangLangkah(p === "guru" ? "langkah-guru" : "langkah-pelaksana");
}

// ---------- halaman isi ----------
function tampilHalaman(id){
  const h = halaman(id);
  window.HAL_AKTIF = id;
  if(!h){ layar("Tidak ditemukan", '<div class="kartu">Halaman ini tidak ada. <a href="#/">Kembali ke beranda</a></div>', {kembali:true}); return; }
  const sau = ISI.halaman.filter(x => x.kelompok === h.kelompok), i = sau.findIndex(x => x.id === h.id);
  const sebelum = sau[i-1], sesudah = sau[i+1];
  const rumah = /^pelaksana/.test(h.kelompok) ? ["#/supervisor","Beranda supervisor"] : (/^guru/.test(h.kelompok) ? ["#/guru","Beranda guru"] : [peran()==="guru"?"#/guru":"#/supervisor","Beranda"]);
  let navHal = '<div class="nav-hal">' + (sebelum ? '<a class="tombol dua" href="#/h/'+encodeURIComponent(sebelum.id)+'"><span class="arah">‹</span><span><small>Sebelumnya</small>'+esc(sebelum.judul.replace(/^Langkah \d+ · /,""))+'</span></a>' : '<span></span>') +
    (sesudah ? '<a class="tombol" href="#/h/'+encodeURIComponent(sesudah.id)+'"><span><small>Selanjutnya</small>'+esc(sesudah.judul.replace(/^Langkah \d+ · /,""))+'</span><span class="arah">›</span></a>' : '<span></span>') + '</div>';
  navHal += '<div class="baris" style="justify-content:center"><a class="tombol dua kecil" href="'+rumah[0]+'">'+ik("beranda")+esc(rumah[1])+'</a></div>';
  const remah = '<div class="remah"><a href="'+rumah[0]+'">'+esc(rumah[1].replace("Beranda ","").replace(/^./, c => c.toUpperCase()))+'</a> › '+esc(({"pelaksana":"Pegangan","pelaksana-langkah":"Langkah siklus","pelaksana-skenario":"Skenario sekolah","guru":"Pegangan","guru-langkah":"Langkah siklus","semua":"Pegangan"})[h.kelompok]||"")+(sau.length>1?' • '+(i+1)+' dari '+sau.length:"")+'</div>';
  layar(h.judul, remah + '<div class="kartu isi berwarna '+kelompokWarna(h)+'">'+(h.ringkas?'<span class="label">'+esc(h.ringkas)+'</span>':"")+'<h2>'+esc(h.judul)+'</h2>'+tampilkanIsi(h.isi, h.id)+'</div>' + navHal, {kembali:true});
  pasangCek($("main .kartu"), h.id);
  if(h.id === "kartu-guru"){ const a = document.querySelector('.nav a[href="#/h/kartu-guru"]'); if(a) a.classList.add("aktif"); }
}

// ---------- fokus dan strategi ----------
function daftarFokus(tabS){
  let html = '<p class="kecil" style="margin-top:0">Guru memilih satu fokus untuk satu siklus. Rubrik dipakai untuk membaca bukti, bukan untuk memberi skor.</p><div class="daftar">';
  ISI.fokus.forEach(f => html += '<a href="#/fokus/'+f.no+(tabS?"?t=s":"")+'" class="'+warnaFokus(f.no)+'"><span class="no">'+f.no+'</span><div><b>'+esc(f.nama)+'</b><span>'+esc(f.tanya)+'</span></div></a>');
  html += "</div>";
  layar(tabS ? "Kartu strategi" : "Delapan fokus", html, {nav:"fokus", kembali: tabS});
}
function detailFokus(no, tab){
  const f = ISI.fokus.find(x => String(x.no) === String(no));
  if(!f) return daftarFokus();
  const p = peran();
  const sTab = tab === "s";
  let html = '<div class="'+warnaFokus(f.no)+'"><div class="kartu berwarna"><span class="label">Fokus '+f.no+'</span><h2>'+esc(f.nama)+'</h2><div class="tanya">'+esc(f.tanya)+'</div></div>';
  html += '<div class="tab"><button data-tab="r" class="'+(sTab?"":"aktif")+'">Membaca bukti</button><button data-tab="s" class="'+(sTab?"aktif":"")+'">Kartu strategi</button></div>';
  if(!sTab){
    html += '<div class="dua-kolom"><div class="kartu rubrik"><div class="r1"><b>Belum tampak</b>'+esc(f.belum)+'</div><div class="r2"><b>Tampak sebagian</b>'+esc(f.sebagian)+'</div><div class="r3"><b>Tampak konsisten</b>'+esc(f.konsisten)+'</div>' +
      '<p class="kecil" style="margin:10px 0 0">Bila kesempatan pengamatan atau bukti belum mencukupi, lengkapi bukti sebelum menentukan tingkat kemunculan.</p></div>';
    html += '<div class="kartu"><b style="color:var(--navy)">Yang diamati</b><p style="margin:4px 0 8px">'+esc(f.amati)+'</p><b style="color:var(--navy)">Alat pencatat bukti</b><p style="margin:4px 0 0">'+tautOtomatis(esc(f.alat))+'</p></div></div>';
  } else {
    html += '<p class="kecil" style="margin-top:0">Pada jalur Didampingi, supervisor menawarkan dua atau tiga cara setelah mendengarkan guru. Guru memilih satu langkah.</p>';
    (f.strategi||[]).forEach((s, i) => html += '<div class="strat"><b>'+(i+1)+'. '+esc(s.judul)+'</b>'+esc(s.isi)+'</div>');
  }
  html += '<div class="baris">';
  if(p === "guru") html += '<button class="tombol hijau" id="jadikan">Jadikan fokus di catatan saya</button>';
  if(f.no > 1) html += '<a class="tombol dua" href="#/fokus/'+(f.no-1)+(sTab?"?t=s":"")+'">‹ Fokus '+(f.no-1)+'</a>';
  if(f.no < ISI.fokus.length) html += '<a class="tombol dua" href="#/fokus/'+(f.no+1)+(sTab?"?t=s":"")+'">Fokus '+(f.no+1)+' ›</a>';
  html += "</div><p class=\"kecil\">Rujukan: Buku 4 Lembar 1 • Buku 5 Kartu Fokus "+f.no+"</p></div>";
  layar("Fokus " + f.no, html, {nav:"fokus", kembali:true});
  document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { history.replaceState(null, "", "#/fokus/"+f.no+(b.dataset.tab==="s"?"?t=s":"")); detailFokus(f.no, b.dataset.tab); });
  const j = $("#jadikan");
  if(j) j.onclick = () => {
    const daf = simpan.ambil("lembar4", []);
    const iF = ISI.lembar4.isian.findIndex(x => /fokus/i.test(x));
    const teks = f.no + ". " + f.nama;
    let e = daf[0];
    if(!e || (e.nilai[iF] && e.nilai[iF].trim())){ e = {id:uid(), dibuat:Date.now(), diubah:Date.now(), label:ISI.lembar4.isian.slice(), nilai:{}}; daf.unshift(e); }
    e.nilai[iF] = teks; e.diubah = Date.now();
    simpan.taruh("lembar4", daf);
    location.hash = "#/catatan/" + e.id;
  };
}

// ---------- catatan (Lembar 4 dan 5C) ----------
const JENIS = {
  catatan: {kunci:"lembar4", sumber:() => ISI.lembar4, rute:"#/catatan", kosong:"Belum ada catatan. Mulai satu catatan untuk setiap siklus."},
  persiapan: {kunci:"lembar5c", sumber:() => ISI.lembar5c, rute:"#/persiapan", kosong:"Belum ada persiapan dialog."}
};
function judulCatatan(e){
  const v = Object.keys(e.nilai || {}).sort((a, b) => a - b).map(k => (e.nilai[k] || "").trim()).find(x => x);
  return v || "Catatan kosong";
}
// hapus dari daftar, dengan konfirmasi dan kesempatan mengurungkan
function pasangHapus(kunci, gambarUlang){
  document.querySelectorAll("[data-hapus]").forEach(b => b.onclick = ev => {
    ev.preventDefault(); ev.stopPropagation();
    const daf = simpan.ambil(kunci, []), i = daf.findIndex(x => x.id === b.dataset.hapus);
    if(i < 0) return;
    if(!confirm("Hapus catatan ini dari perangkat?")) return;
    const [dibuang] = daf.splice(i, 1); simpan.taruh(kunci, daf); gambarUlang();
    pesanUrung("Catatan dihapus.", () => { const d = simpan.ambil(kunci, []); d.splice(Math.min(i, d.length), 0, dibuang); simpan.taruh(kunci, d); gambarUlang(); });
  });
}
function pesanUrung(teks, urung){
  let el = document.getElementById("toast"); if(!el){ el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.innerHTML = esc(teks) + ' <button type="button" id="tUrung">Urungkan</button>'; el.className = "tampil bisa";
  el.querySelector("#tUrung").onclick = () => { clearTimeout(el._t); el.className = ""; urung(); };
  clearTimeout(el._t); el._t = setTimeout(() => el.className = "", 7000);
}
function daftarCatatan(jenis){
  const J = JENIS[jenis], S = J.sumber(), daf = simpan.ambil(J.kunci, []);
  let html = '<div class="kartu"><h2>'+esc(S.judul)+'</h2><p class="kecil" style="margin:4px 0 0">'+esc(S.pengantar)+'</p></div>';
  html += '<div class="peringatan">Catatan hanya tersimpan di perangkat ini dan tidak dikirim ke mana pun. Jika data browser dihapus atau HP diganti, catatan ikut hilang. Buat cadangan secara berkala.</div>';
  html += '<div class="baris"><button class="tombol hijau" id="baru">+ Catatan baru</button></div>';
  if(!daf.length) html += '<p class="kecil">'+J.kosong+'</p>';
  html += '<div class="daftar">';
  daf.forEach((e, i) => {
    const pertama = judulCatatan(e);
    html += '<div class="butir-daftar"><a href="'+J.rute+'/'+e.id+'"><span class="no">'+(daf.length-i)+'</span><div><b>'+esc(pertama.slice(0,60))+'</b><span>Diubah '+tgl(e.diubah)+'</span></div></a>' +
      '<button class="hapus-ikon" data-hapus="'+e.id+'" aria-label="Hapus catatan ini" title="Hapus catatan ini">'+ik("hapus")+'<span>Hapus</span></button></div>';
  });
  html += '</div><div class="judul-bag">Cadangan</div><div class="baris"><button class="tombol dua kecil" id="cadang">Cadangan (untuk dipulihkan ke aplikasi)</button><label class="tombol dua kecil">Pulihkan cadangan<input type="file" accept=".json,application/json" id="pulih" hidden></label></div>';
  layar(jenis === "catatan" ? "Catatan saya" : "Persiapan dialog saya", html, {nav:"catatan", kembali: jenis !== "catatan"});
  pasangHapus(J.kunci, () => daftarCatatan(jenis));
  $("#baru").onclick = () => {
    const e = {id:uid(), dibuat:Date.now(), diubah:Date.now(), label:S.isian.slice(), nilai:{}};
    daf.unshift(e); simpan.taruh(J.kunci, daf); location.hash = J.rute + "/" + e.id;
  };
  $("#cadang").onclick = () => unduh("cadangan_"+ISI.meta.judul.replace(/\W+/g,"_")+"_"+J.kunci+"_"+new Date().toISOString().slice(0,10)+".json", JSON.stringify({jenis:J.kunci, catatan:daf}, null, 1), "application/json");
  $("#pulih").onchange = ev => {
    const f = ev.target.files[0]; if(!f) return;
    const r = new FileReader();
    r.onload = () => { try{
      const d = JSON.parse(r.result);
      if(d.jenis !== J.kunci || !Array.isArray(d.catatan)) throw 0;
      const ada = new Set(daf.map(x => x.id)); let n = 0;
      d.catatan.forEach(x => { if(!ada.has(x.id)){ daf.push(x); n++; } });
      simpan.taruh(J.kunci, daf); daftarCatatan(jenis); pesan(n + " catatan dipulihkan. Catatan yang sudah ada tidak ditimpa.");
    }catch(e){ pesan("File ini bukan cadangan "+esc(S.judul)+"."); } };
    r.readAsText(f);
  };
}
function ubahCatatan(jenis, id){
  const J = JENIS[jenis], S = J.sumber();
  const daf = simpan.ambil(J.kunci, []);
  const e = daf.find(x => x.id === id);
  if(!e) return daftarCatatan(jenis);
  const label = (e.label && e.label.length) ? e.label : S.isian;
  let html = '<p class="kecil" style="margin-top:0">'+esc(S.pengantar)+'</p>';
  label.forEach((l, i) => {
    html += '<label class="isian" for="f'+i+'">'+esc(l)+'</label>';
    if(jenis === "catatan" && /fokus/i.test(l)) html += '<div style="margin:-2px 0 6px"><a href="#/fokus" class="kecil">Pilih dari delapan fokus</a></div>';
    if(S.contoh && S.contoh[l]) html += '<div class="contoh-isi"><b>Contoh</b> '+esc(S.contoh[l])+'</div>';
    html += '<textarea id="f'+i+'" data-i="'+i+'" rows="'+(i===0?2:3)+'">'+esc(e.nilai[i]||"")+'</textarea>';
  });
  html += '<div class="simpan-info" id="info"></div><div class="baris">';
  if(jenis === "catatan") html += '<button class="tombol hijau" id="bagi">Bagikan bagian yang saya pilih</button>';
  if(jenis === "catatan") html += '<button class="tombol dua" id="pdf">Simpan PDF</button>';
  if(jenis === "persiapan") html += '<button class="tombol hijau" id="selesai">Dialog selesai, hapus persiapan ini</button>';
  html += '<button class="tombol merah" id="hapus">Hapus catatan ini</button></div>';
  html += '<div class="baris"><a class="tombol dua kecil" href="'+J.rute+'">‹ Kembali ke daftar</a></div>';
  layar(jenis === "catatan" ? "Catatan siklus" : "Persiapan dialog", html, {nav:"catatan", kembali:true});
  const sl = $("#selesai");
  if(sl) sl.onclick = () => { if(confirm("Dialog sudah selesai? Persiapan ini akan dihapus dari perangkat. Tindakan ini tidak dapat dibatalkan.")){ simpan.taruh(J.kunci, daf.filter(x => x.id !== id)); location.hash = J.rute; } };
  let t;
  document.querySelectorAll("textarea[data-i]").forEach(ta => ta.oninput = () => {
    e.nilai[ta.dataset.i] = ta.value; e.diubah = Date.now(); e.label = label;
    clearTimeout(t); t = setTimeout(() => { const ok = simpan.taruh(J.kunci, daf); $("#info").textContent = ok ? "Tersimpan di perangkat ini" : "Gagal menyimpan. Memori browser mungkin penuh."; }, 400);
  });
  $("#hapus").onclick = () => { if(confirm("Hapus catatan ini dari perangkat? Tindakan ini tidak dapat dibatalkan.")){ simpan.taruh(J.kunci, daf.filter(x => x.id !== id)); location.hash = J.rute; } };
  const tp = $("#pdf");
  if(tp) tp.onclick = () => pdfLembar4(e, label);
  const b = $("#bagi");
  if(b) b.onclick = () => {
    const isiAda = label.map((l, i) => [l, (e.nilai[i]||"").trim(), i]).filter(x => x[1]);
    if(!isiAda.length) return pesan("Catatan masih kosong.");
    const m = document.createElement("div"); m.className = "modal";
    m.innerHTML = '<div class="kotak"><h2 style="margin-top:0;color:var(--navy);font-size:19px">Pilih bagian yang ingin dibagikan</h2><p class="kecil">Bapa/Ibu yang menentukan. Bagian yang tidak dicentang tidak ikut terkirim.</p>' +
      isiAda.map(x => '<label class="isi" style="display:block"><span class="cek" style="display:flex;gap:10px;border:1px solid var(--garis);border-radius:10px;padding:10px;margin-bottom:6px"><input type="checkbox" data-b="'+x[2]+'" style="width:22px;height:22px"><span><b>'+esc(x[0])+'</b><br><span class="kecil">'+esc(x[1].slice(0,90))+(x[1].length>90?"…":"")+'</span></span></span></label>').join("") +
      '<div class="baris"><button class="tombol hijau" id="kirim">Lanjut</button><button class="tombol dua" id="batal">Batal</button></div></div>';
    document.body.appendChild(m);
    m.querySelector("#batal").onclick = () => m.remove();
    m.querySelector("#kirim").onclick = () => {
      const dipilih = [...m.querySelectorAll("input[data-b]:checked")].map(x => +x.dataset.b);
      if(!dipilih.length) return;
      const teks = "Catatan formatif (dibagikan oleh guru)\n\n" + dipilih.map(i => label[i] + ":\n" + e.nilai[i].trim()).join("\n\n");
      m.remove();
      pilihanBagiTeks(teks);
    };
  };
}

// ---------- pencarian ----------
function cari(q0){
  const q = (q0||"").trim();
  let html = '<div class="cari">'+ik("cari")+'<input type="text" id="q" placeholder="Cari, misalnya: penundaan, rekaman, kelas rangkap" value="'+esc(q)+'"></div><div id="hasil"></div>';
  layar("Cari", html, {nav:"cari"});
  const inp = $("#q");
  const jalankan = () => {
    const s = inp.value.trim().toLowerCase(); const out = $("#hasil");
    if(s.length < 2){ out.innerHTML = '<p class="kecil">Ketik sedikitnya dua huruf.</p>'; return; }
    const tanda = t => esc(t).replace(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), m => "<mark>"+m+"</mark>");
    const hasil = [];
    const p = peran();
    ISI.halaman.forEach(h => {
      if(p === "guru" && /^pelaksana/.test(h.kelompok)) return;
      const polos = (h.judul+"\n"+h.isi).replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1").replace(/\*\*/g, "").replace(/^(## |- |> |! |~ |\[ \] )/gm, "");
      const i = polos.toLowerCase().indexOf(s);
      if(i >= 0) hasil.push({href:"#/h/"+encodeURIComponent(h.id), judul:h.judul, cuplik:polos.slice(Math.max(0,i-50), i+90).replace(/\n/g, " ")});
    });
    ISI.fokus.forEach(f => {
      const polos = [f.nama, f.tanya, f.belum, f.sebagian, f.konsisten, f.amati].concat((f.strategi||[]).map(x => x.judul+". "+x.isi)).join(" • ");
      const i = polos.toLowerCase().indexOf(s);
      if(i >= 0) hasil.push({href:"#/fokus/"+f.no, judul:"Fokus "+f.no+" · "+f.nama, cuplik:polos.slice(Math.max(0,i-50), i+90)});
    });
    out.innerHTML = hasil.length ? '<div class="daftar">' + hasil.map(h => '<a href="'+h.href+'"><div><b>'+esc(h.judul)+'</b><span>…'+tanda(h.cuplik)+'…</span></div></a>').join("") + "</div>" : '<p class="kecil">Tidak ditemukan. Coba kata lain.</p>';
  };
  inp.oninput = jalankan; jalankan(); inp.focus();
}

// ---------- model dalam satu gambar ----------
function halModel(){
  const M = ISI.model, p = peran() === "guru" ? "guru" : "supervisor";
  if(!M) return tentang();
  const hl = id => id ? "#/h/" + encodeURIComponent(id) : "#/model";
  const W = ["#1F3A6E","#2E7D32","#B7791F","#0F766E"];
  // cincin empat langkah
  const pos = [[170,46],[294,170],[170,294],[46,170]];
  let svg = '<svg class="cincin" viewBox="0 0 340 340" role="img" aria-label="Empat langkah siklus yang diulang">' +
    '<defs><marker id="mpanah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#C98A00"/></marker></defs>' +
    '<circle cx="170" cy="170" r="124" fill="none" stroke="#F4C75A" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>';
  [[60,0],[150,90],[240,180],[330,270]].forEach(([a1]) => {
    const r = 124, t0 = (a1 - 90 + 22) * Math.PI/180, t1 = (a1 - 90 + 68) * Math.PI/180;
    svg += '<path d="M'+(170+r*Math.cos(t0)).toFixed(1)+' '+(170+r*Math.sin(t0)).toFixed(1)+' A'+r+' '+r+' 0 0 1 '+(170+r*Math.cos(t1)).toFixed(1)+' '+(170+r*Math.sin(t1)).toFixed(1)+'" fill="none" stroke="#C98A00" stroke-width="3" marker-end="url(#mpanah)"/>';
  });
  svg += '<circle cx="170" cy="170" r="70" fill="#FFF1CC"/><circle cx="170" cy="170" r="70" fill="none" stroke="#E0A51E" stroke-width="2"/>' +
    '<path d="M152 140 C156 126 168 120 180 120 C178 134 166 140 152 140Z M170 144 C176 134 186 130 194 130 C192 140 182 146 170 144Z" fill="#2E7D32"/><path d="M144 210 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8 l9 -8" fill="none" stroke="#C98A00" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<text x="170" y="166" text-anchor="middle" class="ct">'+esc(M.pusat.split(",")[0]||"")+'</text><text x="170" y="184" text-anchor="middle" class="ct">'+esc((M.pusat.split(",")[1]||"").trim())+'</text>';
  M.langkah.forEach((L, i) => {
    const [x, y] = pos[i], href = hl(L[p === "guru" ? "guru" : "supervisor"]);
    svg += '<a href="'+href+'" class="simpul"><circle cx="'+x+'" cy="'+y+'" r="38" fill="'+W[i]+'"/><circle cx="'+x+'" cy="'+y+'" r="38" fill="none" stroke="#fff" stroke-width="3"/>' +
      '<text x="'+x+'" y="'+(y-8)+'" text-anchor="middle" class="cn">'+(i+1)+'</text>';
    const kata = L.judul.split(" ");
    const b1 = kata.length > 1 ? kata.slice(0, Math.ceil(kata.length/2)).join(" ") : L.judul, b2 = kata.length > 1 ? kata.slice(Math.ceil(kata.length/2)).join(" ") : "";
    svg += '<text x="'+x+'" y="'+(y+9)+'" text-anchor="middle" class="cl">'+esc(b1)+'</text>' + (b2 ? '<text x="'+x+'" y="'+(y+21)+'" text-anchor="middle" class="cl">'+esc(b2)+'</text>' : "") + '</a>';
  });
  svg += '</svg>';
  let html = '<div class="model-hero"><span class="pil">'+ik("model")+' Prototipe model</span><h2>'+esc(ISI.meta.subjudul)+'</h2><p>'+esc(M.pengantar)+'</p>' +
    (ISI.meta.inti ? '<blockquote><span class="kutip">“</span>'+esc(ISI.meta.inti)+'<span class="kutip">”</span></blockquote>' : "") + '<div class="corak"></div></div>';
  html += '<div class="judul-bag ikon">'+ik("jalur")+'Alur satu siklus</div>';
  html += '<div class="alur">' +
    '<a class="alur-kotak awal" href="'+hl(M.sebelum.tautan)+'"><span class="no">'+ik("sekolah")+'</span><b>'+esc(M.sebelum.judul)+'</b><span>'+esc(M.sebelum.isi)+'</span></a>' +
    '<div class="alur-panah" aria-hidden="true"></div>' +
    '<div class="alur-cincin">'+svg+'<div class="cincin-ket">'+M.langkah.map((L,i) => '<a href="'+hl(L[p === "guru" ? "guru" : "supervisor"])+'"><i style="background:'+W[i]+'">'+(i+1)+'</i><span><b>'+esc(L.judul)+'.</b> '+esc(L.isi)+'</span></a>').join("")+'</div></div>' +
    '<div class="alur-panah" aria-hidden="true"></div>' +
    '<a class="alur-kotak akhir" href="'+hl(M.penutup.tautan)+'"><span class="no">'+ik("periksa")+'</span><b>'+esc(M.penutup.judul)+'</b><span>'+esc(M.penutup.isi)+'</span></a>' +
    '</div><div class="alur-ulang">'+ik("jalur")+'<span>'+esc(M.ulang)+'</span></div>';
  html += '<div class="judul-bag ikon">'+ik("inti")+'Tiga prinsip model</div><div class="pilar">';
  const KP = ["k-navy","k-hijau","k-emas"], IP = ["bantuan","sekolah","pelaksana"];
  M.pilar.forEach((P, i) => {
    html += '<div class="pilar-kartu '+KP[i%3]+'"><div class="pk-kepala"><span class="gelembung">'+ik(IP[i%3])+'</span><div><b>'+esc(P.nama)+'</b><small>'+esc(P.sub)+'</small></div></div><p>'+esc(P.isi)+'</p>';
    if(P.butir) html += '<div class="pk-chip">'+P.butir.map(b => '<span>'+esc(b)+'</span>').join("")+'</div>';
    if(P.peran) html += '<ul class="pk-peran">'+P.peran.map(r => '<li><b>'+esc(r[0])+'</b> '+esc(r[1])+'</li>').join("")+'</ul>';
    if(P.tautan && p === "supervisor") html += '<a class="pk-tautan" href="'+hl(P.tautan)+'">Baca rinciannya ›</a>';
    html += '</div>';
  });
  html += '</div><div class="judul-bag ikon">'+ik("ciri")+'Lima komponen inti yang tetap dijaga</div><ol class="inti-daftar">'+M.inti.map(x => '<li>'+esc(x)+'</li>').join("")+'</ol>';
  if(M.janji) html += '<div class="kotak penting"><span class="label">Janji supervisi</span>'+esc(M.janji)+'</div>';
  html += '<div class="baris"><a class="tombol dua kecil" href="#/tentang">‹ Kembali ke Lainnya</a></div>';
  layar(M.judul, html, {nav:"tentang", kembali:true});
}

// ---------- lainnya ----------
function tentang(){
  const p = peran();
  let html = ISI.model ? '<a class="kartu-model" href="#/model"><span class="km-ik">'+ik("model")+'</span><span><b>'+esc(ISI.model.judul)+'</b><small>Prototipe alur siklus, tiga prinsip, dan pembagian peran</small></span><span class="km-panah">›</span></a>' : "";
  html += '<div class="kartu"><h2>'+esc(ISI.meta.judul)+'</h2><p class="kecil" style="margin:4px 0">'+esc(ISI.meta.subjudul)+'</p><p style="margin:8px 0 4px">'+esc(ISI.meta.catatan)+'</p><p class="kecil" style="margin:0">'+esc(ISI.meta.penulis)+'<br>Versi '+esc(ISI.meta.versi)+' • '+esc(ISI.meta.tanggal)+'</p></div>';
  if(ISI.meta.istilah) html += '<div class="kotak rujuk"><span class="label">Istilah</span>'+esc(ISI.meta.istilah)+'</div>';
  html += '<div class="baris"><a class="tombol dua" href="#/lembar">Semua lembar kerja</a><a class="tombol dua" href="#/sampul">Lihat sampul</a><a class="tombol dua" href="'+(p==="guru"?"#/catatan":"#/pengamatan")+'">'+(p==="guru"?"Catatan saya":"Catatan pengamatan")+'</a></div>';
  html += '<div class="judul-bag">Catatan di HP ini</div><div class="kartu"><p class="kecil" style="margin-top:0">Catatan hanya tersimpan di perangkat ini. Bila HP dipakai bergantian, hapus catatan setelah selesai dipakai.</p><div class="baris">' +
    (p === "guru" ? '<button class="tombol merah kecil" data-hapus-semua="lembar4">Hapus semua catatan saya</button>' : '<button class="tombol merah kecil" data-hapus-semua="pengamatan">Hapus semua catatan pengamatan</button><button class="tombol merah kecil" data-hapus-semua="lembar5c">Hapus semua persiapan dialog</button>') + '</div></div>';
  html += '<div class="judul-bag">Semua halaman</div><div class="daftar">';
  ISI.halaman.filter(h => p !== "guru" || !/^pelaksana/.test(h.kelompok)).forEach(h => html += '<a href="#/h/'+encodeURIComponent(h.id)+'"><div><b>'+esc(h.judul)+'</b><span>'+esc(NAMA_KEL[h.kelompok]||h.kelompok)+'</span></div></a>');
  html += '</div><details><summary>Cara memakai tanpa internet</summary><ul class="kecil"><li>Simpan file ini di HP atau laptop, lalu buka dengan browser (Chrome atau yang lain). Tidak perlu sinyal.</li><li>Gunakan file yang sama setiap kali. Catatan tersimpan di browser yang dipakai untuk membuka file ini.</li><li>Bagikan file ke guru lain melalui WhatsApp, Bluetooth, atau flashdisk.</li><li>Buat cadangan catatan secara berkala dari menu Catatan.</li></ul></details>';
  html += '<details><summary>Untuk penyusun</summary><p class="kecil">Mode penyunting dipakai untuk mengubah isi aplikasi, lalu menyimpannya sebagai file versi baru untuk dibagikan.</p><a class="tombol dua kecil" href="#/sunting">Buka mode penyunting</a></details>';
  layar("Lainnya", html, {nav:"tentang"});
  document.querySelectorAll("[data-hapus-semua]").forEach(b => b.onclick = () => {
    const k = b.dataset.hapusSemua, n = simpan.ambil(k, []).length;
    if(!n) return pesan("Tidak ada catatan yang tersimpan.");
    if(confirm("Hapus " + n + " catatan dari perangkat ini? Tindakan ini tidak dapat dibatalkan.")){ simpan.taruh(k, []); pesan(n + " catatan sudah dihapus dari perangkat ini."); }
  });
}

// =================== MODE PENYUNTING ===================
const PETUNJUK_MARKAH = '<details><summary>Cara menulis isi halaman</summary><div class="kecil"><p>Setiap baris diubah menjadi bentuk berikut:</p><ul>' +
  '<li><code>## Subjudul</code></li><li><code>- butir</code> daftar</li><li><code>1. langkah</code> daftar bernomor</li><li><code>&gt; kalimat contoh</code> kotak kutipan</li>' +
  '<li><code>! catatan penting</code> kotak kuning</li><li><code>[ ] butir periksa</code> kotak centang</li><li><code>~ Buku 2 Bab 1</code> rujukan di bawah</li>' +
  '<li><code>**tebal**</code></li><li><code>[[p-ciri|Lima ciri]]</code> tautan ke halaman lain. Kata khusus: <code>fokus</code>, <code>strategi</code>, <code>catatan</code>, <code>persiapan</code>, <code>fokus-3</code>.</li>' +
  '<li>Baris biasa menjadi paragraf. Baris kosong memisahkan daftar.</li></ul></div></details>';

function sunting(){
  let html = '<div class="peringatan">Perubahan di sini hanya tersimpan sebagai draf di perangkat ini. Guru baru menerima perubahan setelah Bapa/Ibu menekan <b>Simpan sebagai file aplikasi baru</b> dan membagikan file itu.</div>';
  html += '<div class="baris"><button class="tombol hijau" id="eksporHtml">Cara menyimpan perubahan</button></div>';
  html += '<div class="baris"><button class="tombol dua kecil" id="eksporJson">Ekspor isi (.json)</button><label class="tombol dua kecil">Impor isi (.json)<input type="file" id="imporJson" accept=".json,application/json" hidden></label>' + (adaDraf() ? '<button class="tombol merah kecil" id="buang">Buang draf, kembali ke isi file</button>' : "") + '</div>';
  html += '<div class="judul-bag">Identitas dan lembar isian</div><div class="daftar"><a href="#/sunting/meta"><div><b>Identitas aplikasi</b><span>Judul, versi, tanggal, penulis</span></div></a><a href="#/sunting/lembar/lembar4"><div><b>'+esc(ISI.lembar4.judul)+'</b><span>Isian catatan guru</span></div></a><a href="#/sunting/lembar/lembar5c"><div><b>'+esc(ISI.lembar5c.judul)+'</b><span>Isian persiapan supervisor</span></div></a></div>';
  Object.keys(NAMA_KEL).forEach(k => {
    const daf = ISI.halaman.filter(h => h.kelompok === k);
    html += '<div class="judul-bag">'+esc(NAMA_KEL[k])+'</div>';
    daf.forEach(h => html += '<div class="kartu" style="padding:10px 12px;margin-bottom:7px;display:flex;gap:8px;align-items:center"><div style="flex:1"><b style="color:var(--navy)">'+esc(h.judul)+'</b><span class="lencana">'+esc(h.id)+'</span></div><div class="edbar"><button class="tombol dua" data-naik="'+esc(h.id)+'" title="Naikkan">↑</button><button class="tombol dua" data-turun="'+esc(h.id)+'" title="Turunkan">↓</button><a class="tombol" href="#/sunting/h/'+encodeURIComponent(h.id)+'">Ubah</a></div></div>');
    html += '<div class="baris"><button class="tombol dua kecil" data-tambah="'+k+'">+ Halaman baru di sini</button></div>';
  });
  html += '<div class="judul-bag">Delapan fokus dan kartu strategi</div><div class="daftar">';
  ISI.fokus.forEach(f => html += '<a href="#/sunting/fokus/'+f.no+'"><span class="no">'+f.no+'</span><div><b>'+esc(f.nama)+'</b><span>'+(f.strategi||[]).length+' strategi</span></div></a>');
  html += "</div>";
  layar("Mode penyunting", html, {kembali:true});
  $("#eksporHtml").onclick = eksporHtml;
  $("#eksporJson").onclick = () => unduh("isi_"+ISI.meta.judul.replace(/\W+/g,"_")+"_v"+ISI.meta.versi+".json", JSON.stringify(ISI, null, 1), "application/json");
  $("#imporJson").onchange = ev => {
    const f = ev.target.files[0]; if(!f) return;
    const r = new FileReader();
    r.onload = () => { try{ const d = JSON.parse(r.result); if(!d.meta || !Array.isArray(d.halaman) || !Array.isArray(d.fokus)) throw 0; ISI = d; simpanDraf(); sunting(); pesan("Isi diimpor sebagai draf."); }catch(e){ pesan("File ini bukan isi aplikasi yang sah."); } };
    r.readAsText(f);
  };
  const bu = $("#buang"); if(bu) bu.onclick = () => { if(confirm("Buang semua suntingan yang belum disimpan sebagai file?")){ simpan.hapus("draf-isi"); ISI = ISI_ASLI; sunting(); } };
  const geser = (id, d) => { const a = ISI.halaman, i = a.findIndex(h => h.id === id); let j = i + d;
    while(j >= 0 && j < a.length && a[j].kelompok !== a[i].kelompok) j += d;
    if(j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; simpanDraf(); sunting(); };
  document.querySelectorAll("[data-naik]").forEach(b => b.onclick = () => geser(b.dataset.naik, -1));
  document.querySelectorAll("[data-turun]").forEach(b => b.onclick = () => geser(b.dataset.turun, 1));
  document.querySelectorAll("[data-tambah]").forEach(b => b.onclick = () => {
    const id = "h-" + uid().slice(-5);
    const kel = b.dataset.tambah; let posisi = -1;
    ISI.halaman.forEach((h, i) => { if(h.kelompok === kel) posisi = i; });
    ISI.halaman.splice(posisi + 1 || ISI.halaman.length, 0, {id, kelompok:kel, judul:"Halaman baru", ringkas:"", isi:"Tulis isi di sini."});
    simpanDraf(); location.hash = "#/sunting/h/" + id;
  });
}
function suntingHalaman(id){
  const h = halaman(id); if(!h) return sunting();
  let html = '<label class="isian">Judul</label><input type="text" id="sJudul" value="'+esc(h.judul)+'">';
  html += '<label class="isian">Keterangan singkat (tampil di ubin beranda)</label><input type="text" id="sRingkas" value="'+esc(h.ringkas||"")+'">';
  html += '<label class="isian">Tempat tampil</label><select id="sKel">' + Object.keys(NAMA_KEL).map(k => '<option value="'+k+'"'+(k===h.kelompok?" selected":"")+'>'+esc(NAMA_KEL[k])+'</option>').join("") + '</select>';
  html += '<label class="isian">Isi</label>' + PETUNJUK_MARKAH + '<textarea class="kode" id="sIsi">'+esc(h.isi)+'</textarea>';
  html += '<div class="baris"><button class="tombol hijau" id="sSimpan">Simpan perubahan</button><a class="tombol dua" href="#/sunting">Batal</a><button class="tombol merah" id="sHapus">Hapus halaman</button></div>';
  html += '<p class="kecil">Kode halaman: <code>'+esc(h.id)+'</code> (dipakai untuk tautan)</p><div class="judul-bag">Pratinjau</div><div class="kartu isi" id="pra"></div>';
  layar("Ubah halaman", html, {kembali:true});
  const pra = () => $("#pra").innerHTML = "<h2>"+esc($("#sJudul").value)+"</h2>" + tampilkanIsi($("#sIsi").value, null);
  ["#sJudul", "#sIsi"].forEach(s => $(s).oninput = pra); pra();
  $("#sSimpan").onclick = () => { h.judul = $("#sJudul").value.trim() || "Tanpa judul"; h.ringkas = $("#sRingkas").value.trim(); h.kelompok = $("#sKel").value; h.isi = $("#sIsi").value; simpanDraf(); location.hash = "#/sunting"; };
  $("#sHapus").onclick = () => { if(confirm("Hapus halaman \""+h.judul+"\"?")){ ISI.halaman = ISI.halaman.filter(x => x.id !== id); simpanDraf(); location.hash = "#/sunting"; } };
}
function suntingFokus(no){
  const f = ISI.fokus.find(x => String(x.no) === String(no)); if(!f) return sunting();
  const medan = [["nama","Nama fokus"],["tanya","Pertanyaan kunci"],["belum","Belum tampak"],["sebagian","Tampak sebagian"],["konsisten","Tampak konsisten"],["amati","Yang diamati"],["alat","Alat pencatat bukti"]];
  let html = medan.map(m => '<label class="isian">'+m[1]+'</label><textarea data-m="'+m[0]+'" rows="2">'+esc(f[m[0]])+'</textarea>').join("");
  html += '<div class="judul-bag">Kartu strategi</div><div id="daftarS"></div><div class="baris"><button class="tombol dua kecil" id="tambahS">+ Strategi</button></div>';
  html += '<div class="baris"><button class="tombol hijau" id="fSimpan">Simpan perubahan</button><a class="tombol dua" href="#/sunting">Batal</a></div>';
  layar("Ubah fokus " + f.no, html, {kembali:true});
  let S = JSON.parse(JSON.stringify(f.strategi || []));
  const gambarS = () => {
    $("#daftarS").innerHTML = S.map((s, i) => '<div class="kartu" style="padding:12px"><label class="isian" style="margin-top:0">Strategi '+(i+1)+' · judul</label><input type="text" data-sj="'+i+'" value="'+esc(s.judul)+'"><label class="isian">Isi</label><textarea data-si="'+i+'" rows="3">'+esc(s.isi)+'</textarea><div class="baris"><button class="tombol merah kecil" data-sh="'+i+'">Hapus strategi ini</button></div></div>').join("");
    document.querySelectorAll("[data-sj]").forEach(x => x.oninput = () => S[x.dataset.sj].judul = x.value);
    document.querySelectorAll("[data-si]").forEach(x => x.oninput = () => S[x.dataset.si].isi = x.value);
    document.querySelectorAll("[data-sh]").forEach(x => x.onclick = () => { S.splice(+x.dataset.sh, 1); gambarS(); });
  };
  gambarS();
  $("#tambahS").onclick = () => { S.push({judul:"", isi:""}); gambarS(); };
  $("#fSimpan").onclick = () => { document.querySelectorAll("[data-m]").forEach(t => f[t.dataset.m] = t.value.trim()); f.strategi = S.filter(s => s.judul.trim() || s.isi.trim()); simpanDraf(); location.hash = "#/sunting"; };
}
function suntingLembar(k){
  const L = ISI[k]; if(!L) return sunting();
  let html = '<label class="isian">Judul</label><input type="text" id="lJ" value="'+esc(L.judul)+'"><label class="isian">Pengantar</label><textarea id="lP" rows="3">'+esc(L.pengantar)+'</textarea>';
  html += '<label class="isian">Isian (satu per baris)</label><textarea id="lI" rows="10">'+esc(L.isian.join("\n"))+'</textarea>';
  html += '<p class="kecil">Catatan lama yang sudah ditulis pengguna tetap memakai susunan isian lamanya.</p><div class="baris"><button class="tombol hijau" id="lS">Simpan perubahan</button><a class="tombol dua" href="#/sunting">Batal</a></div>';
  layar("Ubah lembar isian", html, {kembali:true});
  $("#lS").onclick = () => { L.judul = $("#lJ").value.trim(); L.pengantar = $("#lP").value.trim(); L.isian = $("#lI").value.split("\n").map(x => x.trim()).filter(Boolean); simpanDraf(); location.hash = "#/sunting"; };
}
function suntingMeta(){
  const M = ISI.meta;
  const medan = [["judul","Judul aplikasi"],["akronim","Kepanjangan akronim"],["inti","Kalimat inti di beranda"],["tagline","Slogan singkat di sampul"],["istilah","Penjelasan istilah supervisor"],["gambarAlt","Keterangan gambar sampul (untuk pembaca layar)"],["subjudul","Judul riset di sampul"],["lembaga","Lembaga"],["versi","Versi (misalnya 1.1)"],["tanggal","Tanggal atau bulan"],["penulis","Penulis"],["catatan","Keterangan"]];
  let html = medan.map(m => '<label class="isian">'+m[1]+'</label><textarea data-m="'+m[0]+'" rows="2">'+esc(M[m[0]])+'</textarea>').join("");
  html += '<div class="baris"><button class="tombol hijau" id="mS">Simpan perubahan</button><a class="tombol dua" href="#/sunting">Batal</a></div>';
  html += '<label class="isian">Gambar sampul</label><div class="baris" style="align-items:center">' + (M.gambarSampul ? '<img src="'+M.gambarSampul+'" alt="" style="width:120px;border-radius:10px">' : '<span class="kecil">Memakai gambar bawaan</span>') +
    '<label class="tombol dua kecil">Ganti gambar<input type="file" id="gbr" accept="image/*" hidden></label>' + (M.gambarSampul ? '<button class="tombol merah kecil" id="gbrHapus">Pakai gambar bawaan</button>' : '') + '</div><p class="kecil">Gambar diperkecil otomatis menjadi lebar 760 piksel agar file tetap ringan.</p>';
  layar("Identitas aplikasi", html, {kembali:true});
  $("#gbr").onchange = ev => {
    const f = ev.target.files[0]; if(!f) return;
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const w = Math.min(760, im.width), h = Math.round(im.height * w / im.width), c = document.createElement("canvas");
      c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
      let url = c.toDataURL("image/webp", 0.8); if(!/^data:image\/webp/.test(url)) url = c.toDataURL("image/jpeg", 0.82);
      M.gambarSampul = url; simpanDraf(); suntingMeta();
    }; im.src = r.result; };
    r.readAsDataURL(f);
  };
  const gh = $("#gbrHapus"); if(gh) gh.onclick = () => { delete M.gambarSampul; simpanDraf(); suntingMeta(); };
  $("#mS").onclick = () => { document.querySelectorAll("[data-m]").forEach(t => M[t.dataset.m] = t.value.trim()); simpanDraf(); location.hash = "#/sunting"; };
}
function eksporHtml(){
  pesan("Di versi AI Studio, isi aplikasi tersimpan di file <b>src/isi.json</b>. Gunakan <b>Ekspor isi (.json)</b>, lalu tempelkan isinya ke file itu lewat tab Code.");
}

// ---------- PDF (dibuat di perangkat, tanpa internet) ----------
const CP1252 = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
function pdfTeks(s){
  return String(s == null ? "" : s).replace(/[^\n\r\t\x20-\x7E\xA0-\xFF]/g, c => CP1252.includes(c) ? c : ({"✓":"v","→":"->","≥":">=","≤":"<="}[c] || "?"));
}
function tabelPDF(doc, o){
  if(typeof window.autoTable === "function") window.autoTable(doc, o); else doc.autoTable(o);
  return doc.lastAutoTable.finalY;
}
function buatPDF(o){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:"mm", format:"a4"});
  const W = 210, H = 297, M = 18, L = W - 2*M, BAWAH = H - 24;
  const NAVY = [31,58,110], ABU = [94,103,115], HIJAU = [46,125,50], TINTA = [34,39,46];
  let y = M;
  const cek = h => { if(y + h > BAWAH){ doc.addPage(); y = M; } };
  doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(...HIJAU);
  doc.text(pdfTeks(ISI.meta.judul.toUpperCase()), M, y);
  doc.setFont("helvetica","normal"); doc.setTextColor(...ABU);
  doc.text(pdfTeks(o.label || ""), W - M, y, {align:"right"});
  y += 3; doc.setDrawColor(201,138,0); doc.setLineWidth(0.8); doc.line(M, y, W - M, y); y += 9;
  doc.setFont("helvetica","bold"); doc.setFontSize(16); doc.setTextColor(...NAVY);
  doc.splitTextToSize(pdfTeks(o.judul), L).forEach(l => { doc.text(l, M, y); y += 7; });
  if(o.sub){
    doc.setFont("helvetica","normal"); doc.setFontSize(10.5); doc.setTextColor(...ABU);
    doc.splitTextToSize(pdfTeks(o.sub), L).forEach(l => { doc.text(l, M, y); y += 5; });
  }
  y += 3;
  const gayaTabel = {font:"helvetica", fontSize:10, cellPadding:2.2, textColor:TINTA, lineColor:[201,210,220], lineWidth:0.2, valign:"top"};
  if(o.kv && o.kv.length){
    y = tabelPDF(doc, {startY:y, margin:{left:M, right:M, bottom:26}, theme:"grid", styles:gayaTabel,
      body:o.kv.map(([k, v]) => [pdfTeks(k), pdfTeks(v || "")]),
      columnStyles:{0:{fontStyle:"bold", cellWidth:54, fillColor:[244,246,249]}}}) + 7;
  }
  (o.bagian || []).forEach(([j, t]) => {
    cek(14);
    doc.setFont("helvetica","bold"); doc.setFontSize(11.5); doc.setTextColor(...NAVY);
    doc.splitTextToSize(pdfTeks(j), L).forEach(l => { cek(6); doc.text(l, M, y); y += 5.6; });
    y += 0.8; doc.setFont("helvetica","normal"); doc.setFontSize(10.5); doc.setTextColor(...TINTA);
    String(t || "").split("\n").forEach(par => {
      const baris = doc.splitTextToSize(pdfTeks(par), L);
      (baris.length ? baris : [""]).forEach(l => { cek(5.4); doc.text(l, M, y); y += 5.2; });
    });
    y += 4;
  });
  if(o.tabel){
    cek(20);
    y = tabelPDF(doc, Object.assign({startY:y, margin:{left:M, right:M, bottom:26}, theme:"grid", styles:Object.assign({}, gayaTabel, {fontSize:9.5}),
      headStyles:{fillColor:NAVY, textColor:255, fontStyle:"bold"},
      head:o.tabel.head, body:o.tabel.body}, o.tabel.opsi || {})) + 7;
  }
  (o.bagianAkhir || []).forEach(([j, t]) => {
    cek(14);
    doc.setFont("helvetica","bold"); doc.setFontSize(11.5); doc.setTextColor(...NAVY); doc.text(pdfTeks(j), M, y); y += 6;
    doc.setFont("helvetica","normal"); doc.setFontSize(10.5); doc.setTextColor(...TINTA);
    String(t || "").split("\n").forEach(par => doc.splitTextToSize(pdfTeks(par), L).forEach(l => { cek(5.4); doc.text(l, M, y); y += 5.2; }));
    y += 4;
  });
  const n = doc.getNumberOfPages();
  const kaki = doc.splitTextToSize(pdfTeks(o.catatanKaki || ""), L - 30);
  const dibuat = "Dibuat dengan " + ISI.meta.judul + " v" + ISI.meta.versi + " pada " + new Date().toLocaleDateString("id-ID", {day:"numeric", month:"long", year:"numeric"});
  for(let i = 1; i <= n; i++){
    doc.setPage(i);
    doc.setDrawColor(201,210,220); doc.setLineWidth(0.2); doc.line(M, H - 21, W - M, H - 21);
    doc.setFont("helvetica","italic"); doc.setFontSize(8); doc.setTextColor(...ABU);
    kaki.slice(0, 3).forEach((l, k) => doc.text(l, M, H - 17 + k*3.5));
    doc.setFont("helvetica","normal");
    doc.text(pdfTeks(dibuat), M, H - 6);
    doc.text("Halaman " + i + " dari " + n, W - M, H - 17, {align:"right"});
  }
  return doc.output("blob");
}
function namaFile(s){ return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40); }
function tawarkanPDF(blob, nama, setelah){
  let file = null;
  try{ file = new File([blob], nama, {type:"application/pdf"}); }catch(e){}
  let bisaBagi = false;
  try{ bisaBagi = !!(file && navigator.canShare && navigator.canShare({files:[file]})); }catch(e){}
  const url = URL.createObjectURL(blob);
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = '<div class="kotak"><h2 style="margin-top:0;color:var(--navy);font-size:20px">PDF siap</h2><p class="kecil" style="word-break:break-all;margin-top:0">'+esc(nama)+'</p>' +
    '<div class="pilihan-bagi">' +
    (bisaBagi ? '<button id="pBagi" class="pb hijau">'+ik("bagi")+'<span><b>Bagikan</b><small>WhatsApp, Telegram, email, Drive, dan lainnya</small></span></button>' : '') +
    '<button id="pUnduh" class="pb">'+ik("unduh")+'<span><b>Unduh PDF</b><small>Tersimpan di folder Unduhan (Download)</small></span></button>' +
    '<a id="pBuka" class="pb" href="'+url+'" target="_blank" rel="noopener">'+ik("buka")+'<span><b>Buka PDF</b><small>Lalu simpan atau bagikan dari penampil PDF</small></span></a>' +
    '</div>' + (bisaBagi ? '' : '<p class="kecil">Untuk mengirim lewat WhatsApp: unduh PDF, lalu lampirkan file dari folder Unduhan di WhatsApp.</p>') +
    (DI_PENAMPIL ? '<div class="peringatan">Penampil bawaan sering memblokir unduhan. Buka aplikasi ini di Chrome agar PDF tersimpan.</div>' : '') +
    '<div class="baris"><button class="tombol dua" id="pTutup">Selesai</button></div></div>';
  document.body.appendChild(m);
  let sudah = false;
  const tandai = () => { sudah = true; };
  m.querySelector("#pTutup").onclick = () => { m.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); if(sudah && setelah) setelah(); };
  m.querySelector("#pUnduh").onclick = () => { unduh(nama, blob, "application/pdf"); tandai(); pesanKecil("PDF diunduh. Periksa folder Unduhan (Download)."); };
  m.querySelector("#pBuka").onclick = tandai;
  const pb = m.querySelector("#pBagi");
  if(pb) pb.onclick = async () => { try{ await navigator.share({files:[file], title:nama}); tandai(); pesanKecil("PDF dibagikan."); }catch(err){ if(!(err && err.name === "AbortError")) pesanKecil("Tidak dapat membagikan dari sini. Gunakan Unduh PDF."); } };
}
function pesanKecil(t){
  let el = $("#toast"); if(!el){ el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = t; el.className = "tampil"; clearTimeout(el._t); el._t = setTimeout(() => el.className = "", 3200);
}
function pilihanBagiTeks(teks){
  let bisaBagi = false;
  try{ bisaBagi = !!(navigator.share && (!navigator.canShare || navigator.canShare({text:teks}))); }catch(e){}
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = '<div class="kotak"><h2 style="margin-top:0;color:var(--navy);font-size:20px">Bagikan lewat</h2><div class="pilihan-bagi">' +
    '<a class="pb wa" href="https://wa.me/?text='+encodeURIComponent(teks)+'" target="_blank" rel="noopener">'+ik("wa")+'<span><b>WhatsApp</b><small>Membuka WhatsApp atau WhatsApp Web (perlu sinyal)</small></span></a>' +
    (bisaBagi ? '<button class="pb" id="tBagi">'+ik("bagi")+'<span><b>Aplikasi lain</b><small>Telegram, email, SMS, dan lainnya</small></span></button>' : '') +
    '<button class="pb" id="tSalin">'+ik("salin")+'<span><b>Salin teks</b><small>Lalu tempel di aplikasi mana saja</small></span></button>' +
    '</div><div class="baris"><button class="tombol dua" id="tTutup">Tutup</button></div></div>';
  document.body.appendChild(m);
  m.querySelector("#tTutup").onclick = () => m.remove();
  m.querySelector(".pb.wa").onclick = () => setTimeout(() => m.remove(), 300);
  const tb = m.querySelector("#tBagi");
  if(tb) tb.onclick = async () => { try{ await navigator.share({text:teks}); m.remove(); }catch(err){ if(!(err && err.name === "AbortError")) pesanKecil("Tidak dapat membagikan dari sini. Gunakan Salin teks."); } };
  m.querySelector("#tSalin").onclick = async () => {
    let ok = false;
    try{ await navigator.clipboard.writeText(teks); ok = true; }catch(e){}
    if(!ok){ const ta = document.createElement("textarea"); ta.value = teks; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try{ ok = document.execCommand("copy"); }catch(e){} ta.remove(); }
    pesanKecil(ok ? "Teks disalin. Tempelkan di pesan untuk supervisor." : "Tidak dapat menyalin otomatis.");
    if(ok) m.remove();
  };
}
function pilihBagian(judul, keterangan, daftar, lanjut){
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = '<div class="kotak"><h2 style="margin-top:0;color:var(--navy);font-size:19px">'+esc(judul)+'</h2><p class="kecil">'+esc(keterangan)+'</p>' +
    daftar.map(x => '<label style="display:flex;gap:10px;border:1px solid var(--garis);border-radius:10px;padding:10px;margin-bottom:6px;cursor:pointer"><input type="checkbox" data-b="'+x[2]+'" checked style="width:22px;height:22px;flex:none"><span><b>'+esc(x[0])+'</b><br><span class="kecil">'+esc(x[1].slice(0,90))+(x[1].length>90?"…":"")+'</span></span></label>').join("") +
    '<div class="baris"><button class="tombol hijau" id="lanjut">Buat PDF</button><button class="tombol dua" id="batal">Batal</button></div></div>';
  document.body.appendChild(m);
  m.querySelector("#batal").onclick = () => m.remove();
  m.querySelector("#lanjut").onclick = () => {
    const dipilih = [...m.querySelectorAll("input[data-b]:checked")].map(x => +x.dataset.b);
    if(!dipilih.length) return;
    m.remove(); lanjut(dipilih);
  };
}
function pdfLembar4(e, label){
  const ada = label.map((l, i) => [l, (e.nilai[i] || "").trim(), i]).filter(x => x[1]);
  if(!ada.length) return pesan("Catatan masih kosong.");
  pilihBagian("Bagian yang dimasukkan ke PDF", "Bapa/Ibu yang menentukan. Bagian yang tidak dicentang tidak masuk ke PDF.", ada, dipilih => {
    try{
      const blob = buatPDF({label:"Lembar 4", judul:ISI.lembar4.judul.replace(/\s*\(Lembar 4\)/, ""),
        sub:dipilih.includes(0) ? "" : ((e.nilai[0] || "").trim() || ("Dibuat " + tgl(e.dibuat))),
        bagian:dipilih.map(i => [label[i], e.nilai[i].trim()]), catatanKaki:ISI.lembar4.catatanPdf || ""});
      tawarkanPDF(blob, "Catatan_Formatif_" + (namaFile(e.nilai[0]) || new Date().toISOString().slice(0,10)) + ".pdf");
    }catch(err){ pesan("PDF gagal dibuat di perangkat ini. Gunakan menu cetak browser sebagai gantinya."); }
  });
}

// ---------- catatan pengamatan (Lembar 2A–2F) ----------
const formatPeng = kode => (ISI.pengamatan.format || []).find(f => f.kode === kode);
function daftarPengamatan(){
  const S = ISI.pengamatan, daf = simpan.ambil("pengamatan", []);
  let html = '<div class="kartu"><h2>'+esc(S.judul)+'</h2><p class="kecil" style="margin:4px 0 0">'+esc(S.pengantar)+'</p></div>';
  html += '<div class="peringatan">'+esc(S.catatanSerah)+' Catatan hanya tersimpan di perangkat ini.</div>';
  html += '<div class="judul-bag">Catatan baru</div><div class="daftar k-teal">';
  S.format.forEach(f => html += '<a href="#" data-baru="'+esc(f.kode)+'"><span class="no" style="width:44px">'+esc(f.kode)+'</span><div><b>'+esc(f.judul)+'</b><span>'+esc(f.petunjuk.split(". ")[0].replace(/\.$/,""))+'.</span></div></a>');
  html += '</div>';
  if(daf.length){
    html += '<div class="judul-bag">Catatan tersimpan</div><div class="daftar k-hijau">';
    daf.forEach(e => { const f = formatPeng(e.kode) || {judul:""}; html += '<div class="butir-daftar"><a href="#/pengamatan/'+e.id+'"><span class="no" style="width:44px">'+esc(e.kode)+'</span><div><b>'+esc(((e.identitas||{})[0] || "Tanpa nama guru").slice(0,60))+'</b><span>'+esc(f.judul)+' • diubah '+tgl(e.diubah)+'</span></div></a><button class="hapus-ikon" data-hapus="'+e.id+'" aria-label="Hapus catatan ini" title="Hapus catatan ini">'+ik("hapus")+'<span>Hapus</span></button></div>'; });
    html += '</div>';
  }
  html += '<div class="judul-bag">Catatan pribadi</div><div class="daftar"><a href="#/persiapan"><div><b>Persiapan dialog saya</b><span>Lembar 5C, tidak diserahkan kepada siapa pun</span></div></a></div>';
  layar("Catatan pengamatan", html, {nav:"catatan"});
  pasangHapus("pengamatan", daftarPengamatan);
  document.querySelectorAll("[data-baru]").forEach(a => a.onclick = ev => { ev.preventDefault(); baruPengamatan(a.dataset.baru); });
}
function baruPengamatan(kode){
  const f = formatPeng(kode);
  if(!f) return daftarPengamatan();
  const daf = simpan.ambil("pengamatan", []);
  const e = {id:uid(), kode:f.kode, dibuat:Date.now(), diubah:Date.now(), identitas:{}, tambahan:"",
    baris:(f.awal || []).map(r => (f.kolom || []).map((_, i) => r[i] || "")),
    peta: f.jenis === "peta" ? {baris:5, kolom:6, tanda:{}, kosong:[], riwayat:[]} : null};
  daf.unshift(e); simpan.taruh("pengamatan", daf); location.replace("#/pengamatan/" + e.id);
}
function ubahPengamatan(id){
  const daf = simpan.ambil("pengamatan", []);
  const e = daf.find(x => x.id === id);
  if(!e) return daftarPengamatan();
  const f = formatPeng(e.kode);
  if(!f) return daftarPengamatan();
  let t;
  const simpanNanti = () => { e.diubah = Date.now(); clearTimeout(t); t = setTimeout(() => { const ok = simpan.taruh("pengamatan", daf); const i = $("#info"); if(i) i.textContent = ok ? "Tersimpan di perangkat ini" : "Gagal menyimpan."; }, 350); };
  const opsiFokus = v => '<option value="">Pilih fokus</option>' + ISI.fokus.map(x => { const s = x.no + ". " + x.nama; return '<option'+(s===v?" selected":"")+'>'+esc(s)+'</option>'; }).join("");
  let html = '<div class="kartu berwarna k-teal"><span class="label">Lembar '+esc(f.kode)+'</span><h2>'+esc(f.judul)+'</h2><p class="kecil" style="margin:4px 0 0">'+esc(f.petunjuk)+'</p></div>';
  f.identitas.forEach((l, i) => {
    html += '<label class="isian">'+esc(l)+'</label>';
    const ci = (ISI.pengamatan.contohIdentitas||{})[l];
    if(ci) html += '<div class="contoh-isi"><b>Contoh</b> '+esc(ci)+'</div>';
    html += /fokus/i.test(l) ? '<select data-id="'+i+'">'+opsiFokus(e.identitas[i]||"")+'</select>' : '<input type="text" data-id="'+i+'" value="'+esc(e.identitas[i]||"")+'">';
  });
  if(f.jenis === "peta") html += '<div class="judul-bag">Denah dan tanda</div><div id="petaWadah"></div>';
  else html += '<div class="judul-bag">Catatan</div>' + (f.contoh ? '<div class="contoh-baris"><span class="cb-judul">Contoh pengisian satu baris</span><dl>'+f.kolom.map((k, j) => '<dt>'+esc(k.judul)+'</dt><dd>'+esc(f.contoh[j]||"")+'</dd>').join("")+'</dl></div>' : "") + '<div id="barisWadah"></div><div class="baris"><button class="tombol dua kecil" id="tambahBaris">+ Tambah baris</button></div>';
  html += '<label class="isian">Catatan tambahan atau keterbatasan</label>' + (ISI.pengamatan.contohTambahan ? '<div class="contoh-isi"><b>Contoh</b> '+esc(ISI.pengamatan.contohTambahan)+'</div>' : "") + '<textarea id="tambahan" rows="3">'+esc(e.tambahan||"")+'</textarea>';
  html += '<div class="simpan-info" id="info"></div><div class="baris"><button class="tombol hijau" id="pdf">Simpan PDF untuk diserahkan ke guru</button><button class="tombol merah" id="hapus">Hapus catatan ini</button></div>';
  html += '<div class="baris"><a class="tombol dua kecil" href="#/pengamatan">‹ Kembali ke daftar</a></div>';
  layar("Lembar " + f.kode, html, {nav:"catatan", kembali:true});
  document.querySelectorAll("[data-id]").forEach(x => x[x.tagName === "SELECT" ? "onchange" : "oninput"] = () => { e.identitas[x.dataset.id] = x.value; simpanNanti(); });
  $("#tambahan").oninput = () => { e.tambahan = $("#tambahan").value; simpanNanti(); };

  const gambarBaris = () => {
    const w = $("#barisWadah"); if(!w) return;
    w.innerHTML = e.baris.map((r, i) => '<div class="baris-kartu"><div class="kepala"><span>Baris '+(i+1)+'</span><button class="tombol merah kecil" data-hb="'+i+'">Hapus</button></div>' +
      f.kolom.map((k, j) => '<label>'+esc(k.judul)+'</label>' + (k.pilihan
        ? '<select data-r="'+i+'" data-c="'+j+'"><option value=""></option>'+k.pilihan.map(p => '<option'+(r[j]===p?" selected":"")+'>'+esc(p)+'</option>').join("")+'</select>'
        : '<textarea data-r="'+i+'" data-c="'+j+'" rows="'+(j===0 && /menit|waktu/i.test(k.judul)?1:2)+'">'+esc(r[j]||"")+'</textarea>')).join("") + '</div>').join("");
    w.querySelectorAll("[data-r]").forEach(x => x[x.tagName === "SELECT" ? "onchange" : "oninput"] = () => { e.baris[x.dataset.r][x.dataset.c] = x.value; simpanNanti(); });
    w.querySelectorAll("[data-hb]").forEach(x => x.onclick = () => { if(confirm("Hapus baris ini?")){ e.baris.splice(+x.dataset.hb, 1); simpanNanti(); gambarBaris(); } });
  };
  const tb = $("#tambahBaris");
  if(tb) tb.onclick = () => { e.baris.push(f.kolom.map(() => "")); simpanNanti(); gambarBaris(); };
  gambarBaris();

  let mode = "I";
  const gambarPeta = () => {
    const w = $("#petaWadah"); if(!w) return;
    const P = e.peta, n = P.baris * P.kolom;
    let terisi = 0, ikut = 0, jI = 0, jT = 0;
    for(let k = 1; k <= n; k++){ if(P.kosong.includes(k)) continue; terisi++; const s = P.tanda[k] || ""; if(s) ikut++; jI += (s.match(/I/g)||[]).length; jT += (s.match(/\?/g)||[]).length; }
    let h = '<div class="baris" style="align-items:center"><span class="kecil">Baris</span><select id="pB" style="width:auto">'+[...Array(10)].map((_,i)=>'<option'+(i+1===P.baris?" selected":"")+'>'+(i+1)+'</option>').join("")+'</select><span class="kecil">Kolom</span><select id="pK" style="width:auto">'+[...Array(10)].map((_,i)=>'<option'+(i+1===P.kolom?" selected":"")+'>'+(i+1)+'</option>').join("")+'</select></div>';
    h += '<div class="mode"><button data-mode="I" class="'+(mode==="I"?"aktif":"")+'">I jawab</button><button data-mode="?" class="'+(mode==="?"?"aktif":"")+'">? tanya</button><button data-mode="K" class="'+(mode==="K"?"aktif":"")+'">Kosong</button><button id="urung">Urungkan</button></div>';
    h += '<div class="papan">Papan tulis</div><div class="peta" style="grid-template-columns:repeat('+P.kolom+',1fr)">';
    for(let k = 1; k <= n; k++){ const ks = P.kosong.includes(k), s = P.tanda[k] || ""; h += '<button data-k="'+k+'" class="'+(ks?"kosong":(s?"ada":""))+'">'+k+'<b>'+(ks?"":esc(s.split("").join(" ")))+'</b></button>'; }
    h += '</div><p class="kecil">Kursi terisi: <b>'+terisi+'</b> • Murid yang menjawab atau bertanya: <b>'+ikut+'</b> • Tanda I: <b>'+jI+'</b> • Tanda ?: <b>'+jT+'</b></p>';
    w.innerHTML = h;
    w.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { mode = b.dataset.mode; gambarPeta(); });
    w.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if(mode === "K"){ const i = P.kosong.indexOf(k); if(i >= 0) P.kosong.splice(i, 1); else { if(P.tanda[k] && !confirm("Kursi ini sudah bertanda. Tandai kosong dan hapus tandanya?")) return; delete P.tanda[k]; P.kosong.push(k); } P.riwayat.push("K" + k); }
      else { if(P.kosong.includes(k)) return; P.tanda[k] = (P.tanda[k] || "") + mode; P.riwayat.push("T" + k); }
      simpanNanti(); gambarPeta();
    });
    $("#urung").onclick = () => {
      const r = P.riwayat.pop(); if(!r) return;
      const k = +r.slice(1);
      if(r[0] === "K"){ const i = P.kosong.indexOf(k); if(i >= 0) P.kosong.splice(i, 1); else P.kosong.push(k); }
      else { P.tanda[k] = (P.tanda[k] || "").slice(0, -1); if(!P.tanda[k]) delete P.tanda[k]; }
      simpanNanti(); gambarPeta();
    };
    const ubahDenah = () => {
      const nb = +$("#pB").value, nk = +$("#pK").value;
      if(Object.keys(P.tanda).length || P.kosong.length){ if(!confirm("Mengubah denah menghapus semua tanda dan kursi kosong. Lanjutkan?")){ gambarPeta(); return; } }
      P.baris = nb; P.kolom = nk; P.tanda = {}; P.kosong = []; P.riwayat = []; simpanNanti(); gambarPeta();
    };
    $("#pB").onchange = ubahDenah; $("#pK").onchange = ubahDenah;
  };
  gambarPeta();

  $("#hapus").onclick = () => { if(confirm("Hapus catatan ini dari perangkat? Tindakan ini tidak dapat dibatalkan.")){ simpan.taruh("pengamatan", daf.filter(x => x.id !== id)); location.hash = "#/pengamatan"; } };
  $("#pdf").onclick = () => {
    try{
      const kv = f.identitas.map((l, i) => [l, e.identitas[i] || ""]);
      let tabel = null, ringkas = "";
      if(f.jenis === "peta"){
        const P = e.peta, body = [];
        let terisi = 0, ikut = 0, jI = 0, jT = 0;
        for(let r = 0; r < P.baris; r++){
          const row = [];
          for(let c = 0; c < P.kolom; c++){
            const k = r*P.kolom + c + 1, s = P.tanda[k] || "";
            if(P.kosong.includes(k)){ row.push("(kosong)"); continue; }
            terisi++; if(s) ikut++; jI += (s.match(/I/g)||[]).length; jT += (s.match(/\?/g)||[]).length;
            row.push(k + "\n" + s.split("").join(" "));
          }
          body.push(row);
        }
        tabel = {head:[[{content:"Papan tulis (depan kelas)", colSpan:P.kolom, styles:{halign:"center"}}]], body,
          opsi:{styles:{fontSize:10, halign:"center", minCellHeight:13, cellPadding:1.5, lineColor:[201,210,220], lineWidth:0.2, textColor:[29,39,51]},
          columnStyles:Object.fromEntries([...Array(P.kolom)].map((_, i) => [i, {cellWidth:174 / P.kolom}]))}};
        ringkas = "Kursi terisi: " + terisi + ". Murid yang menjawab atau bertanya: " + ikut + ". Tanda I (menjawab atau berpendapat): " + jI + ". Tanda ? (bertanya kepada guru): " + jT + ".";
      } else {
        const isi = e.baris.filter(r => r.some(x => String(x||"").trim()));
        tabel = {head:[f.kolom.map(k => pdfTeks(k.judul))], body:isi.map(r => r.map(x => pdfTeks(x||"")))};
      }
      const akhir = [];
      if(ringkas) akhir.push(["Ringkasan", ringkas]);
      if((e.tambahan||"").trim()) akhir.push(["Catatan tambahan atau keterbatasan", e.tambahan.trim()]);
      const blob = buatPDF({label:"Lembar " + f.kode, judul:ISI.pengamatan.judul, sub:"Lembar " + f.kode + " · " + f.judul, kv, tabel, bagianAkhir:akhir, catatanKaki:ISI.pengamatan.catatanSerah});
      const nama = "Catatan_Pengamatan_" + f.kode + "_" + (namaFile(e.identitas[0]) || "guru") + "_" + new Date().toISOString().slice(0,10) + ".pdf";
      tawarkanPDF(blob, nama, () => {
        const m = document.createElement("div"); m.className = "modal";
        m.innerHTML = '<div class="kotak"><h2 style="margin-top:0;color:var(--navy);font-size:19px">Salinan di perangkat Anda</h2><p>Apakah guru setuju Anda menyimpan salinan catatan ini?</p><p class="kecil">Bila tidak, catatan dihapus dari aplikasi ini. Hapus juga file PDF dari folder Unduhan setelah diserahkan kepada guru.</p><div class="baris"><button class="tombol dua" id="sYa">Ya, guru setuju</button><button class="tombol merah" id="sTidak">Tidak, hapus dari perangkat</button></div></div>';
        document.body.appendChild(m);
        m.querySelector("#sYa").onclick = () => m.remove();
        m.querySelector("#sTidak").onclick = () => { m.remove(); simpan.taruh("pengamatan", simpan.ambil("pengamatan", []).filter(x => x.id !== id)); location.hash = "#/pengamatan"; };
      });
    }catch(err){ console.error(err); pesan("PDF gagal dibuat di perangkat ini."); }
  };
}


// ---------- tautan otomatis ke lembar dan Kartu Guru ----------
function tautOtomatis(s){
  const ada = new Set((ISI.lembar || []).map(l => l.kode));
  const KODE = "\\d[A-F]?(?![\\w])";
  const SEP = "(?:\\s*[–-]\\s*|,\\s*(?:dan\\s+|atau\\s+|serta\\s+)?|\\s+(?:dan|atau|serta)\\s+)";
  const re = new RegExp("(Lembar\\s+)(" + KODE + "(?:" + SEP + KODE + ")*)", "g");
  s = s.replace(re, (m, awal, daftar) => awal + daftar.replace(new RegExp(KODE, "g"), k => ada.has(k) ? '<a class="taut" href="#/lembar/'+k+'">'+k+'</a>' : k));
  if(window.HAL_AKTIF !== "kartu-guru") s = s.replace(/Kartu Guru( [12])?(?![^<]*<\/a>)/g, m => '<a class="taut" href="#/h/kartu-guru">'+m+'</a>');
  return s;
}

// ---------- lembar kerja Buku 4 ----------
function selLembar(t){
  return esc(String(t == null ? "" : t)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
}
function blokLembar(b){
  if(b.t === "p") return '<p>' + tautOtomatis(selLembar(b.text)) + '</p>';
  if(b.t === "sub") return '<h3>' + selLembar(b.text) + '</h3>';
  if(b.t === "kv") return '<div class="tabel-wrap"><table class="form kv">' + b.rows.map(r => '<tr><th>' + selLembar(r) + '</th><td></td></tr>').join("") + '</table></div>';
  if(b.t === "grid"){
    const head = (b.head && b.head.length) ? '<tr>' + b.head.map(h => '<th>' + selLembar(h) + '</th>').join("") + '</tr>' : "";
    const rows = (b.rows || []).map(r => '<tr>' + r.map(c => '<td>' + selLembar(c) + '</td>').join("") + '</tr>').join("");
    const kol = Math.max((b.head || []).length, ...(b.rows || [[]]).map(r => r.length));
    return '<div class="tabel-wrap"><table class="form'+(kol >= 4 ? " lebar" : "")+'">' + head + rows + '</table></div>';
  }
  return "";
}
function daftarLembar(){
  const L = ISI.lembar || [];
  const grup = {};
  L.forEach(l => { const n = l.kode[0]; (grup[n] = grup[n] || []).push(l); });
  let html = '<p class="kecil" style="margin-top:0">Bentuk lembar kerja dari Seri Langkah Kerja Buku 4. Ketuk untuk melihat isinya. Cetakan lengkap tetap ada di Buku 4.</p><div class="daftar k-emas">';
  Object.keys(grup).forEach(n => grup[n].forEach(l => html += '<a href="#/lembar/'+l.kode+'"><span class="no" style="width:46px">'+esc(l.kode)+'</span><div><b>'+esc(l.judul)+'</b><span>'+esc(l.keterangan)+'</span></div></a>'));
  html += '</div>';
  layar("Lembar kerja", html, {nav:"lembar"});
}
function tampilLembar(kode){
  const L = ISI.lembar || [];
  const i = L.findIndex(l => l.kode === kode);
  if(i < 0) return daftarLembar();
  const l = L[i], p = peran();
  const bolehIsi = l.tautan && (/^#\/(pengamatan|persiapan)/.test(l.tautan) ? p !== "guru" : (/^#\/catatan/.test(l.tautan) ? p === "guru" : true));
  let html = '<div class="lembar"><div class="kepala-lembar"><span class="kode">Lembar ' + esc(l.kode) + '</span><h2>' + esc(l.judul) + '</h2></div>';
  html += '<div class="kotak penting"><span class="label">Cara memakai</span>' + esc(l.keterangan) + '</div>';
  if(bolehIsi) html += '<div class="baris"><a class="tombol hijau" href="' + l.tautan + '">' + esc(l.tautanTeks) + '</a></div>';
  html += '<div class="isi">' + l.blok.map(blokLembar).join("") + '</div>';
  html += '<div class="kotak rujuk"><span class="label">Ingin tahu lebih lanjut?</span>' + esc(l.rujukan) + '</div></div>';
  html += '<div class="baris">' + (i > 0 ? '<a class="tombol dua" href="#/lembar/'+L[i-1].kode+'">‹ Lembar '+esc(L[i-1].kode)+'</a>' : '') +
    '<a class="tombol dua" href="#/lembar">Semua lembar</a>' + (i < L.length - 1 ? '<a class="tombol dua" href="#/lembar/'+L[i+1].kode+'">Lembar '+esc(L[i+1].kode)+' ›</a>' : '') + '</div>';
  layar("Lembar " + l.kode, html, {nav:"lembar", kembali:true});
}
// ---------- rute ----------
function rute(){
  const h = decodeURIComponent(location.hash.slice(1) || "/");
  const [jalur, kueri] = h.split("?");
  const b = jalur.split("/").filter(Boolean);
  const tab = (kueri||"").includes("t=s") ? "s" : "r";
  if(b[0] === "peran" && b[1]){ location.replace(b[1] === "guru" ? "#/guru" : "#/supervisor"); return; }
  if(b[0] === "guru" || b[0] === "supervisor"){ simpan.taruh("peran", b[0] === "guru" ? "guru" : "pelaksana"); return beranda(); }
  if(b[0] === undefined) return sampul(false);
  if(!peran() && b[0] !== "sunting" && b[0] !== "sampul") return sampul(false);
  switch(b[0]){
    case "h": return tampilHalaman(b.slice(1).join("/"));
    case "fokus": return b[1] ? detailFokus(b[1], tab) : daftarFokus(tab === "s");
    case "catatan": return b[1] ? ubahCatatan("catatan", b[1]) : daftarCatatan("catatan");
    case "persiapan": return b[1] ? ubahCatatan("persiapan", b[1]) : daftarCatatan("persiapan");
    case "pengamatan": if(b[1] === "baru" && b[2]) return baruPengamatan(b[2]); return b[1] ? ubahPengamatan(b[1]) : daftarPengamatan();
    case "sampul": return sampul(true);
    case "lembar": return b[1] ? tampilLembar(b[1]) : daftarLembar();
    case "cari": return cari();
    case "tentang": return tentang();
    case "model": return halModel();
    case "sunting":
      if(b[1] === "h") return suntingHalaman(b.slice(2).join("/"));
      if(b[1] === "fokus") return suntingFokus(b[2]);
      if(b[1] === "lembar") return suntingLembar(b[2]);
      if(b[1] === "meta") return suntingMeta();
      return sunting();
    default: return beranda();
  }
}
window.addEventListener("hashchange", rute);
rute();
